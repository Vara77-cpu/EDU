import requests
import sys
import json
from datetime import datetime

class EduVerseAPITester:
    def __init__(self, base_url="https://edupath-fullstack.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}" if not endpoint.startswith('http') else endpoint
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                try:
                    error_data = response.json()
                    details += f", Response: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test(name, success, details if not success else "")
            
            if success and response.headers.get('content-type', '').startswith('application/json'):
                try:
                    return success, response.json()
                except:
                    return success, {}
            
            return success, {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test(
            "Root API Endpoint",
            "GET", 
            "", 
            200
        )

    def test_seed_data(self):
        """Seed initial data"""
        return self.run_test(
            "Seed Initial Data",
            "POST",
            "seed",
            200
        )

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"test_user_{timestamp}@eduverse.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}",
            "mode": "kids"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and response.get('token'):
            self.token = response['token']
            self.user_id = response.get('user', {}).get('user_id')
        
        return success, response

    def test_user_login(self):
        """Test user login"""
        # Create a test user first
        timestamp = datetime.now().strftime('%H%M%S')
        register_data = {
            "email": f"login_test_{timestamp}@eduverse.com",
            "password": "TestPass123!",
            "name": f"Login Test {timestamp}",
            "mode": "adults"
        }
        
        # Register user
        reg_success, reg_response = self.run_test(
            "Registration for Login Test",
            "POST",
            "auth/register",
            200,
            data=register_data
        )
        
        if not reg_success:
            return False, {}
        
        # Now test login
        login_data = {
            "email": register_data["email"],
            "password": register_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        return success, response

    def test_get_user_profile(self):
        """Test getting user profile"""
        if not self.token:
            self.log_test("Get User Profile", False, "No authentication token available")
            return False, {}
            
        return self.run_test(
            "Get User Profile",
            "GET",
            "auth/me",
            200
        )

    def test_update_mode(self):
        """Test updating user mode"""
        if not self.token:
            self.log_test("Update User Mode", False, "No authentication token available")
            return False, {}
            
        return self.run_test(
            "Update User Mode",
            "PUT",
            "auth/mode",
            200,
            data={"mode": "professionals"}
        )

    def test_get_courses(self):
        """Test getting courses"""
        # Test without mode filter
        success1, response1 = self.run_test(
            "Get All Courses",
            "GET",
            "courses",
            200
        )
        
        # Test with mode filter
        success2, response2 = self.run_test(
            "Get Kids Courses",
            "GET",
            "courses?mode=kids",
            200
        )
        
        # Test with category filter  
        success3, response3 = self.run_test(
            "Get Math Courses",
            "GET",
            "courses?category=Math",
            200
        )
        
        return success1 and success2 and success3, response1

    def test_get_course_detail(self):
        """Test getting course detail"""
        # First get courses to get a valid course ID
        success, courses_response = self.run_test(
            "Get Courses for Detail Test",
            "GET",
            "courses",
            200
        )
        
        if not success or not courses_response or len(courses_response) == 0:
            self.log_test("Get Course Detail", False, "No courses available to test")
            return False, {}
        
        course_id = courses_response[0].get('course_id')
        if not course_id:
            self.log_test("Get Course Detail", False, "No course ID found")
            return False, {}
            
        return self.run_test(
            "Get Course Detail",
            "GET",
            f"courses/{course_id}",
            200
        )

    def test_get_resources(self):
        """Test getting resources"""
        # Test without filters
        success1, response1 = self.run_test(
            "Get All Resources",
            "GET",
            "resources",
            200
        )
        
        # Test with mode filter
        success2, response2 = self.run_test(
            "Get Adult Resources",
            "GET",
            "resources?mode=adults",
            200
        )
        
        # Test with file type filter
        success3, response3 = self.run_test(
            "Get PDF Resources",
            "GET",
            "resources?file_type=PDF",
            200
        )
        
        return success1 and success2 and success3, response1

    def test_get_resource_detail(self):
        """Test getting resource detail"""
        # First get resources to get a valid resource ID
        success, resources_response = self.run_test(
            "Get Resources for Detail Test",
            "GET",
            "resources",
            200
        )
        
        if not success or not resources_response or len(resources_response) == 0:
            self.log_test("Get Resource Detail", False, "No resources available to test")
            return False, {}
        
        resource_id = resources_response[0].get('resource_id')
        if not resource_id:
            self.log_test("Get Resource Detail", False, "No resource ID found")
            return False, {}
            
        return self.run_test(
            "Get Resource Detail",
            "GET",
            f"resources/{resource_id}",
            200
        )

    def test_ai_chat(self):
        """Test AI chat functionality"""
        chat_data = {
            "message": "Hello! Can you help me learn about basic math?",
            "mode": "kids"
        }
        
        success, response = self.run_test(
            "AI Chat - Kids Mode",
            "POST",
            "chat",
            200,
            data=chat_data
        )
        
        if success and response:
            # Check if response has expected fields
            if 'response' in response and 'session_id' in response:
                self.log_test("AI Chat Response Format", True)
            else:
                self.log_test("AI Chat Response Format", False, "Missing response or session_id fields")
        
        # Test different modes
        chat_data_adult = {
            "message": "Explain quantum physics fundamentals",
            "mode": "adults"
        }
        
        success2, response2 = self.run_test(
            "AI Chat - Adults Mode",
            "POST",
            "chat",
            200,
            data=chat_data_adult
        )
        
        return success and success2, response

    def test_get_categories(self):
        """Test getting categories"""
        # Test without mode
        success1, response1 = self.run_test(
            "Get All Categories",
            "GET",
            "categories",
            200
        )
        
        # Test with mode filter
        success2, response2 = self.run_test(
            "Get Kids Categories", 
            "GET",
            "categories?mode=kids",
            200
        )
        
        return success1 and success2, response1

    def test_course_watch(self):
        """Test course watch functionality"""
        if not self.token:
            self.log_test("Course Watch", False, "No authentication token available")
            return False, {}
        
        # Get a course first
        success, courses = self.run_test(
            "Get Courses for Watch Test",
            "GET",
            "courses",
            200
        )
        
        if not success or not courses or len(courses) == 0:
            self.log_test("Course Watch", False, "No courses available")
            return False, {}
        
        course_id = courses[0].get('course_id')
        
        return self.run_test(
            "Course Watch",
            "POST",
            f"courses/{course_id}/watch",
            200
        )

    def test_resource_download(self):
        """Test resource download functionality"""
        if not self.token:
            self.log_test("Resource Download", False, "No authentication token available")
            return False, {}
        
        # Get a resource first
        success, resources = self.run_test(
            "Get Resources for Download Test",
            "GET", 
            "resources",
            200
        )
        
        if not success or not resources or len(resources) == 0:
            self.log_test("Resource Download", False, "No resources available")
            return False, {}
        
        resource_id = resources[0].get('resource_id')
        
        return self.run_test(
            "Resource Download",
            "POST",
            f"resources/{resource_id}/download", 
            200
        )

    def test_user_progress(self):
        """Test user progress functionality"""
        if not self.token:
            self.log_test("Get User Progress", False, "No authentication token available")
            return False, {}
            
        return self.run_test(
            "Get User Progress",
            "GET",
            "progress",
            200
        )

    def run_comprehensive_test(self):
        """Run all tests"""
        print("🚀 Starting EduVerse API Testing...")
        print(f"🔗 Base URL: {self.base_url}")
        print("-" * 60)

        # Basic API tests
        self.test_root_endpoint()
        self.test_seed_data()
        
        # Authentication tests
        self.test_user_registration()
        self.test_user_login()
        self.test_get_user_profile()
        self.test_update_mode()
        
        # Content tests
        self.test_get_courses()
        self.test_get_course_detail()
        self.test_get_resources()
        self.test_get_resource_detail()
        self.test_get_categories()
        
        # AI tests
        self.test_ai_chat()
        
        # User interaction tests (require auth)
        self.test_course_watch()
        self.test_resource_download()
        self.test_user_progress()
        
        # Print results
        print("-" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed != self.tests_run:
            print("\n❌ Failed Tests:")
            for result in self.test_results:
                if not result['success']:
                    print(f"  - {result['test']}: {result['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = EduVerseAPITester()
    success = tester.run_comprehensive_test()
    
    # Save detailed results
    results = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "success_rate": (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
        "test_details": tester.test_results
    }
    
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())