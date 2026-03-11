from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Environment variables
JWT_SECRET = os.environ.get('JWT_SECRET', 'eduverse_secret_key')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    mode: str = "kids"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    mode: str = "kids"
    is_premium: bool = False
    free_videos_watched: int = 0
    free_downloads: int = 0
    created_at: datetime

class Course(BaseModel):
    model_config = ConfigDict(extra="ignore")
    course_id: str
    title: str
    description: str
    category: str
    mode: str
    thumbnail: str
    video_url: str
    duration: str
    instructor: str
    is_premium: bool = False
    created_at: datetime

class Resource(BaseModel):
    model_config = ConfigDict(extra="ignore")
    resource_id: str
    title: str
    description: str
    category: str
    mode: str
    file_url: str
    file_type: str
    thumbnail: str
    is_premium: bool = False
    download_count: int = 0
    created_at: datetime

class ChatMessage(BaseModel):
    message: str
    mode: str = "kids"

class ChatResponse(BaseModel):
    response: str
    session_id: str

class PaymentRequest(BaseModel):
    package_id: str
    origin_url: str

class PaymentStatusResponse(BaseModel):
    status: str
    payment_status: str
    is_premium: bool

class UserProgress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    progress_id: str
    user_id: str
    course_id: str
    watched_percentage: float = 0
    completed: bool = False
    last_watched: datetime

# ==================== AUTH HELPERS ====================

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def verify_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload.get("user_id")
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

async def get_current_user(request: Request) -> Optional[Dict]:
    # Check cookie first
    session_token = request.cookies.get("session_token")
    if session_token:
        session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
        if session:
            expires_at = session.get("expires_at")
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at > datetime.now(timezone.utc):
                user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
                return user
    
    # Check Authorization header
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        user_id = verify_token(token)
        if user_id:
            user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
            return user
    return None

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate, response: Response):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    hashed_password = bcrypt.hashpw(user_data.password.encode(), bcrypt.gensalt()).decode()
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password": hashed_password,
        "mode": user_data.mode,
        "is_premium": False,
        "free_videos_watched": 0,
        "free_downloads": 0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id)
    session_token = f"session_{uuid.uuid4().hex}"
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    return {
        "token": token,
        "user": {
            "user_id": user_id,
            "email": user_data.email,
            "name": user_data.name,
            "mode": user_data.mode,
            "is_premium": False
        }
    }

@api_router.post("/auth/login")
async def login(user_data: UserLogin, response: Response):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.checkpw(user_data.password.encode(), user["password"].encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["user_id"])
    session_token = f"session_{uuid.uuid4().hex}"
    await db.user_sessions.insert_one({
        "user_id": user["user_id"],
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    return {
        "token": token,
        "user": {
            "user_id": user["user_id"],
            "email": user["email"],
            "name": user["name"],
            "mode": user.get("mode", "kids"),
            "is_premium": user.get("is_premium", False),
            "free_videos_watched": user.get("free_videos_watched", 0),
            "free_downloads": user.get("free_downloads", 0)
        }
    }

@api_router.get("/auth/session")
async def get_session(request: Request, response: Response):
    """Process session_id from Google OAuth and return user data"""
    session_id = request.headers.get("X-Session-ID")
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    # Get user data from Emergent Auth
    async with httpx.AsyncClient() as client:
        try:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            auth_data = auth_response.json()
        except Exception as e:
            logger.error(f"Auth error: {e}")
            raise HTTPException(status_code=401, detail="Authentication failed")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": auth_data["email"]}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user info if changed
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": auth_data["name"], "picture": auth_data.get("picture")}}
        )
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_doc = {
            "user_id": user_id,
            "email": auth_data["email"],
            "name": auth_data["name"],
            "picture": auth_data.get("picture"),
            "mode": "kids",
            "is_premium": False,
            "free_videos_watched": 0,
            "free_downloads": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user_doc)
    
    # Store session
    session_token = auth_data.get("session_token", f"session_{uuid.uuid4().hex}")
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password": 0})
    return user

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Remove password from response
    user_response = {k: v for k, v in user.items() if k != "password"}
    return user_response

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.put("/auth/mode")
async def update_mode(request: Request, mode_data: dict):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    mode = mode_data.get("mode")
    if mode not in ["kids", "adults", "professionals"]:
        raise HTTPException(status_code=400, detail="Invalid mode")
    
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"mode": mode}})
    return {"message": "Mode updated", "mode": mode}

# ==================== AI CHAT ROUTES ====================

@api_router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(chat_data: ChatMessage, request: Request):
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    
    user = await get_current_user(request)
    session_id = user["user_id"] if user else f"guest_{uuid.uuid4().hex[:8]}"
    
    # Mode-specific system prompts
    system_prompts = {
        "kids": """You are EduBuddy, a fun and friendly AI tutor for kids! 
        Use simple words, be encouraging, and make learning exciting with emojis!
        Always explain things like you're talking to a curious child.
        Keep responses short and engaging.""",
        
        "adults": """You are EduGuide, an academic AI assistant for college students.
        Provide clear, well-structured explanations with examples.
        Be professional but approachable. Include references when helpful.
        Focus on deep understanding and practical applications.""",
        
        "professionals": """You are EduPro, an executive learning assistant.
        Be concise, data-driven, and focus on practical applications.
        Provide actionable insights and industry-relevant information.
        Use professional language and cite sources when possible."""
    }
    
    system_message = system_prompts.get(chat_data.mode, system_prompts["adults"])
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message=system_message
        ).with_model("gemini", "gemini-3-flash-preview")
        
        user_message = UserMessage(text=chat_data.message)
        response = await chat.send_message(user_message)
        
        # Store chat history
        await db.chat_history.insert_one({
            "chat_id": f"chat_{uuid.uuid4().hex[:12]}",
            "session_id": session_id,
            "user_id": user["user_id"] if user else None,
            "message": chat_data.message,
            "response": response,
            "mode": chat_data.mode,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        
        return ChatResponse(response=response, session_id=session_id)
    except Exception as e:
        logger.error(f"AI Chat error: {e}")
        raise HTTPException(status_code=500, detail="AI service temporarily unavailable")

# ==================== COURSES ROUTES ====================

@api_router.get("/courses")
async def get_courses(mode: str = None, category: str = None):
    query = {}
    if mode:
        query["mode"] = mode
    if category:
        query["category"] = category
    
    courses = await db.courses.find(query, {"_id": 0}).to_list(100)
    return courses

@api_router.get("/courses/{course_id}")
async def get_course(course_id: str, request: Request):
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    user = await get_current_user(request)
    
    # Check paywall
    if course.get("is_premium") and user:
        if not user.get("is_premium") and user.get("free_videos_watched", 0) >= 3:
            return {**course, "locked": True, "message": "Upgrade to premium to continue watching"}
    
    return {**course, "locked": False}

@api_router.post("/courses/{course_id}/watch")
async def watch_course(course_id: str, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Login required")
    
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Track free video watches
    if not user.get("is_premium"):
        if user.get("free_videos_watched", 0) >= 3 and course.get("is_premium"):
            raise HTTPException(status_code=403, detail="Upgrade to premium to continue")
        
        # Increment watch count
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$inc": {"free_videos_watched": 1}}
        )
    
    # Track progress
    progress_id = f"prog_{uuid.uuid4().hex[:12]}"
    await db.user_progress.update_one(
        {"user_id": user["user_id"], "course_id": course_id},
        {
            "$set": {
                "progress_id": progress_id,
                "last_watched": datetime.now(timezone.utc).isoformat()
            },
            "$setOnInsert": {"watched_percentage": 0, "completed": False}
        },
        upsert=True
    )
    
    return {"success": True, "remaining_free": max(0, 3 - user.get("free_videos_watched", 0) - 1)}

# ==================== RESOURCES ROUTES ====================

@api_router.get("/resources")
async def get_resources(mode: str = None, category: str = None, file_type: str = None):
    query = {}
    if mode:
        query["mode"] = mode
    if category:
        query["category"] = category
    if file_type:
        query["file_type"] = file_type
    
    resources = await db.resources.find(query, {"_id": 0}).to_list(100)
    return resources

@api_router.get("/resources/{resource_id}")
async def get_resource(resource_id: str):
    resource = await db.resources.find_one({"resource_id": resource_id}, {"_id": 0})
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    return resource

@api_router.post("/resources/{resource_id}/download")
async def download_resource(resource_id: str, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Login required")
    
    resource = await db.resources.find_one({"resource_id": resource_id}, {"_id": 0})
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    # Track free downloads
    if not user.get("is_premium"):
        if user.get("free_downloads", 0) >= 3 and resource.get("is_premium"):
            raise HTTPException(status_code=403, detail="Upgrade to premium to continue downloading")
        
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$inc": {"free_downloads": 1}}
        )
    
    # Increment download count
    await db.resources.update_one(
        {"resource_id": resource_id},
        {"$inc": {"download_count": 1}}
    )
    
    return {
        "success": True,
        "file_url": resource["file_url"],
        "remaining_free": max(0, 3 - user.get("free_downloads", 0) - 1)
    }

# ==================== PAYMENT ROUTES ====================

PREMIUM_PACKAGES = {
    "monthly": 9.99,
    "yearly": 79.99,
    "lifetime": 199.99
}

@api_router.post("/payments/checkout")
async def create_checkout(payment_data: PaymentRequest, request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
    
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Login required")
    
    package_id = payment_data.package_id
    if package_id not in PREMIUM_PACKAGES:
        raise HTTPException(status_code=400, detail="Invalid package")
    
    amount = PREMIUM_PACKAGES[package_id]
    origin_url = payment_data.origin_url
    
    success_url = f"{origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin_url}/pricing"
    
    webhook_url = f"{str(request.base_url)}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    checkout_request = CheckoutSessionRequest(
        amount=amount,
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "user_id": user["user_id"],
            "package_id": package_id
        }
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Store payment transaction
    await db.payment_transactions.insert_one({
        "transaction_id": f"txn_{uuid.uuid4().hex[:12]}",
        "session_id": session.session_id,
        "user_id": user["user_id"],
        "package_id": package_id,
        "amount": amount,
        "currency": "usd",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payments/status/{session_id}")
async def check_payment_status(session_id: str, request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Login required")
    
    webhook_url = f"{str(request.base_url)}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    status = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction and user if paid
    if status.payment_status == "paid":
        transaction = await db.payment_transactions.find_one(
            {"session_id": session_id},
            {"_id": 0}
        )
        
        if transaction and transaction.get("payment_status") != "completed":
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"payment_status": "completed"}}
            )
            
            await db.users.update_one(
                {"user_id": transaction["user_id"]},
                {"$set": {"is_premium": True}}
            )
    
    user = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password": 0})
    
    return PaymentStatusResponse(
        status=status.status,
        payment_status=status.payment_status,
        is_premium=user.get("is_premium", False)
    )

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    webhook_url = f"{str(request.base_url)}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            session_id = webhook_response.session_id
            metadata = webhook_response.metadata
            
            if metadata and metadata.get("user_id"):
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {"payment_status": "completed"}}
                )
                
                await db.users.update_one(
                    {"user_id": metadata["user_id"]},
                    {"$set": {"is_premium": True}}
                )
        
        return {"received": True}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"received": False}

# ==================== USER PROGRESS ====================

@api_router.get("/progress")
async def get_user_progress(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Login required")
    
    progress = await db.user_progress.find(
        {"user_id": user["user_id"]},
        {"_id": 0}
    ).to_list(100)
    
    return progress

@api_router.put("/progress/{course_id}")
async def update_progress(course_id: str, progress_data: dict, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Login required")
    
    await db.user_progress.update_one(
        {"user_id": user["user_id"], "course_id": course_id},
        {
            "$set": {
                "watched_percentage": progress_data.get("percentage", 0),
                "completed": progress_data.get("completed", False),
                "last_watched": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    return {"success": True}

# ==================== CATEGORIES ====================

@api_router.get("/categories")
async def get_categories(mode: str = None):
    pipeline = [
        {"$group": {"_id": "$category", "count": {"$sum": 1}}}
    ]
    if mode:
        pipeline.insert(0, {"$match": {"mode": mode}})
    
    course_categories = await db.courses.aggregate(pipeline).to_list(50)
    resource_categories = await db.resources.aggregate(pipeline).to_list(50)
    
    # Combine and deduplicate
    all_categories = {}
    for cat in course_categories + resource_categories:
        name = cat["_id"]
        if name in all_categories:
            all_categories[name] += cat["count"]
        else:
            all_categories[name] = cat["count"]
    
    return [{"name": k, "count": v} for k, v in all_categories.items()]

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_data():
    """Seed initial courses and resources"""
    
    # Check if already seeded
    existing = await db.courses.find_one({}, {"_id": 0})
    if existing:
        return {"message": "Data already seeded"}
    
    # Sample courses
    courses = [
        # Kids courses
        {"course_id": "course_001", "title": "ABC Adventures", "description": "Learn the alphabet through fun stories and songs!", "category": "Language", "mode": "kids", "thumbnail": "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400", "video_url": "https://www.youtube.com/embed/hq3yfQnllfQ", "duration": "15 min", "instructor": "Ms. Sarah", "is_premium": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"course_id": "course_002", "title": "Counting Fun 1-100", "description": "Master numbers with colorful animations!", "category": "Math", "mode": "kids", "thumbnail": "https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=400", "video_url": "https://www.youtube.com/embed/bGetqbqDVaA", "duration": "20 min", "instructor": "Mr. Tom", "is_premium": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"course_id": "course_003", "title": "Science Magic Show", "description": "Amazing experiments for curious minds!", "category": "Science", "mode": "kids", "thumbnail": "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400", "video_url": "https://www.youtube.com/embed/a3vGIHDKZUY", "duration": "25 min", "instructor": "Dr. Fun", "is_premium": True, "created_at": datetime.now(timezone.utc).isoformat()},
        
        # Adults courses
        {"course_id": "course_004", "title": "Calculus Fundamentals", "description": "Master differential and integral calculus from scratch.", "category": "Mathematics", "mode": "adults", "thumbnail": "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400", "video_url": "https://www.youtube.com/embed/WUvTyaaNkzM", "duration": "45 min", "instructor": "Prof. Chen", "is_premium": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"course_id": "course_005", "title": "Organic Chemistry", "description": "Understanding molecular structures and reactions.", "category": "Chemistry", "mode": "adults", "thumbnail": "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400", "video_url": "https://www.youtube.com/embed/OWM7qsUv3dY", "duration": "50 min", "instructor": "Dr. Williams", "is_premium": True, "created_at": datetime.now(timezone.utc).isoformat()},
        {"course_id": "course_006", "title": "World History: Modern Era", "description": "From Industrial Revolution to Digital Age.", "category": "History", "mode": "adults", "thumbnail": "https://images.unsplash.com/photo-1461360370896-922624d12a74?w=400", "video_url": "https://www.youtube.com/embed/6Rd5Gsmb0kY", "duration": "60 min", "instructor": "Prof. Johnson", "is_premium": False, "created_at": datetime.now(timezone.utc).isoformat()},
        
        # Professional courses
        {"course_id": "course_007", "title": "Data Science with Python", "description": "Industry-level data analysis and machine learning.", "category": "Technology", "mode": "professionals", "thumbnail": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400", "video_url": "https://www.youtube.com/embed/ua-CiDNNj30", "duration": "90 min", "instructor": "Dr. Alex Kumar", "is_premium": True, "created_at": datetime.now(timezone.utc).isoformat()},
        {"course_id": "course_008", "title": "Leadership Masterclass", "description": "Executive leadership strategies for modern business.", "category": "Business", "mode": "professionals", "thumbnail": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400", "video_url": "https://www.youtube.com/embed/pYKH2uSax8U", "duration": "75 min", "instructor": "CEO Mark Stevens", "is_premium": True, "created_at": datetime.now(timezone.utc).isoformat()},
        {"course_id": "course_009", "title": "Financial Analysis", "description": "Advanced financial modeling and valuation techniques.", "category": "Finance", "mode": "professionals", "thumbnail": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400", "video_url": "https://www.youtube.com/embed/7XOvNJUhKbs", "duration": "80 min", "instructor": "CFA Lisa Park", "is_premium": False, "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    
    # Sample resources
    resources = [
        # Kids resources
        {"resource_id": "res_001", "title": "Alphabet Coloring Book", "description": "Fun coloring pages for every letter!", "category": "Language", "mode": "kids", "file_url": "/downloads/alphabet_coloring.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400", "is_premium": False, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        {"resource_id": "res_002", "title": "Math Worksheets Pack", "description": "Practice addition and subtraction!", "category": "Math", "mode": "kids", "file_url": "/downloads/math_worksheets.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1596495577886-d920f1fb7238?w=400", "is_premium": False, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        {"resource_id": "res_003", "title": "Science Experiment Guide", "description": "Safe experiments to try at home!", "category": "Science", "mode": "kids", "file_url": "/downloads/science_experiments.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400", "is_premium": True, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        
        # Adults resources
        {"resource_id": "res_004", "title": "Calculus Formula Sheet", "description": "Essential formulas for calculus exams.", "category": "Mathematics", "mode": "adults", "file_url": "/downloads/calculus_formulas.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400", "is_premium": False, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        {"resource_id": "res_005", "title": "Chemistry Lab Manual", "description": "Complete lab procedures and safety guidelines.", "category": "Chemistry", "mode": "adults", "file_url": "/downloads/chemistry_lab.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400", "is_premium": True, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        {"resource_id": "res_006", "title": "History Timeline Poster", "description": "Visual timeline of major world events.", "category": "History", "mode": "adults", "file_url": "/downloads/history_timeline.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1461360370896-922624d12a74?w=400", "is_premium": False, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        
        # Professional resources
        {"resource_id": "res_007", "title": "Python Cheat Sheet", "description": "Quick reference for data science libraries.", "category": "Technology", "mode": "professionals", "file_url": "/downloads/python_cheatsheet.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400", "is_premium": False, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        {"resource_id": "res_008", "title": "Leadership Framework", "description": "Strategic leadership models and frameworks.", "category": "Business", "mode": "professionals", "file_url": "/downloads/leadership_framework.pdf", "file_type": "PDF", "thumbnail": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400", "is_premium": True, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
        {"resource_id": "res_009", "title": "Financial Modeling Templates", "description": "Excel templates for valuation and analysis.", "category": "Finance", "mode": "professionals", "file_url": "/downloads/financial_templates.xlsx", "file_type": "XLSX", "thumbnail": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400", "is_premium": True, "download_count": 0, "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    
    await db.courses.insert_many(courses)
    await db.resources.insert_many(resources)
    
    return {"message": "Data seeded successfully", "courses": len(courses), "resources": len(resources)}

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "EduVerse API", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
