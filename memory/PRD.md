# EduVerse - Adaptive Learning Platform PRD

## Original Problem Statement
Build a fullstack website for nursery to degree - a realistic educational platform with AI integration for learning and educating students. Features include premium access paywall, three learning modes (Kids, Adults, Professionals) with weather effects during mode switching, and a unique sellable design.

## Architecture Overview
- **Frontend**: React 19 with Tailwind CSS, Shadcn UI components
- **Backend**: FastAPI with Python 3.11
- **Database**: MongoDB
- **AI Integration**: Google Gemini 3 Flash via Emergent LLM Key
- **Payments**: Stripe (test key integrated)
- **Authentication**: JWT + Google OAuth (Emergent managed)

## User Personas
1. **Kids (Nursery-Elementary)**: Playful, colorful UI with Fredoka font, warm yellow backgrounds
2. **Adults (High School-Degree)**: Academic, clean UI with DM Serif Display font, light gray backgrounds
3. **Professionals (Career Upskilling)**: Dark, sophisticated UI with Space Grotesk font, dark backgrounds

## Core Requirements (Static)
- [x] Multi-mode learning platform (Kids/Adults/Professionals)
- [x] Weather transition effects (rain/thunder) on mode switch
- [x] AI-powered tutor (Gemini 3 Flash)
- [x] Video course library with streaming
- [x] Downloadable resources (PDFs, worksheets)
- [x] Freemium model (3 free videos, 3 free downloads)
- [x] Stripe payment integration
- [x] User authentication (JWT + Google OAuth)
- [x] Progress tracking
- [x] Responsive design

## What's Been Implemented (March 11, 2026)
### Backend
- FastAPI server with all endpoints
- MongoDB models: users, sessions, courses, resources, progress, payments
- JWT authentication with bcrypt password hashing
- Google OAuth integration via Emergent Auth
- Gemini AI chat with mode-specific system prompts
- Stripe checkout and webhook handling
- Seed data for courses and resources

### Frontend
- React app with AuthContext and ThemeContext
- WeatherTransition component with CSS rain/lightning effects
- ModeSwitcher with 3 modes (compact + full variants)
- Navigation with responsive mobile menu
- Pages: Landing, Login, Register, Dashboard, Courses, CourseDetail, Resources, AI Tutor, Pricing, PaymentSuccess
- Mode-specific theming with CSS custom properties
- Google Fonts: Fredoka, Nunito, DM Serif Display, Inter, Space Grotesk, JetBrains Mono

## Prioritized Backlog

### P0 (Critical)
- All P0 items completed in MVP

### P1 (High Priority - Next Phase)
- [ ] Admin panel for content management
- [ ] Real downloadable PDF files for resources
- [ ] Certificate generation upon course completion
- [ ] User profile page with settings
- [ ] Email notifications (SendGrid/Resend)

### P2 (Medium Priority)
- [ ] Course progress resume functionality
- [ ] Quiz/assessment features
- [ ] Discussion forums
- [ ] Instructor profiles
- [ ] Multi-language support

### P3 (Low Priority - Future)
- [ ] Mobile app (React Native)
- [ ] Live tutoring sessions
- [ ] Gamification (badges, leaderboards)
- [ ] Parent dashboard for kids mode
- [ ] Analytics dashboard for admins

## Next Tasks List
1. Admin panel for adding/editing courses and resources
2. Implement actual PDF downloads
3. Add user profile/settings page
4. Email integration for notifications
5. Course completion certificates

## Technical Notes
- Theme switching uses CSS custom properties for instant updates
- Weather effects use pure CSS animations (no Three.js required)
- AI tutor has mode-specific personalities (EduBuddy/EduGuide/EduPro)
- Paywall tracks free_videos_watched and free_downloads in user model
