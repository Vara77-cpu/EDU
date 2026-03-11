import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { ModeSwitcher } from '../components/ModeSwitcher';
import { Button } from '../components/ui/button';
import { 
  Sparkles, BookOpen, Download, MessageCircle, Crown, 
  Play, ArrowRight, Star, Users, CheckCircle 
} from 'lucide-react';

const HERO_IMAGES = {
  kids: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
  adults: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
  professionals: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800'
};

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Video Courses',
    description: 'Expertly crafted video lessons for every level',
    color: '#FF6B6B'
  },
  {
    icon: Download,
    title: 'Resources',
    description: 'Downloadable worksheets, PDFs & templates',
    color: '#4ECDC4'
  },
  {
    icon: MessageCircle,
    title: 'AI Tutor',
    description: 'Get instant help from our smart AI assistant',
    color: '#6366F1'
  },
  {
    icon: Crown,
    title: 'Premium Access',
    description: 'Unlock unlimited learning with premium',
    color: '#FFE66D'
  }
];

const STATS = [
  { value: '10K+', label: 'Students' },
  { value: '500+', label: 'Courses' },
  { value: '1000+', label: 'Resources' },
  { value: '4.9', label: 'Rating', icon: Star }
];

export default function LandingPage() {
  const { theme, mode } = useTheme();
  const { isAuthenticated } = useAuth();
  const [coursesPreview, setCoursesPreview] = useState([]);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/courses?mode=${mode}`)
      .then(res => res.json())
      .then(data => setCoursesPreview(data.slice(0, 3)))
      .catch(console.error);
  }, [mode]);

  return (
    <div 
      className="min-h-screen pt-20"
      style={{ backgroundColor: theme.background }}
      data-testid="landing-page"
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <div 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
                style={{ 
                  backgroundColor: `${theme.primary}20`,
                  color: theme.primary,
                  fontFamily: theme.bodyFont
                }}
              >
                <Sparkles size={16} />
                <span>AI-Powered Learning Platform</span>
              </div>
              
              <h1 
                className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight"
                style={{ 
                  fontFamily: theme.headingFont,
                  color: theme.foreground
                }}
              >
                {mode === 'kids' && 'Learn & Play Your Way to Success!'}
                {mode === 'adults' && 'Master Any Subject with Expert Guidance'}
                {mode === 'professionals' && 'Accelerate Your Career Growth'}
              </h1>
              
              <p 
                className="text-lg opacity-80 max-w-lg"
                style={{ 
                  fontFamily: theme.bodyFont,
                  color: theme.foreground
                }}
              >
                {mode === 'kids' && 'Fun videos, colorful worksheets, and a friendly AI buddy to help you learn everything from ABCs to science experiments!'}
                {mode === 'adults' && 'Comprehensive courses from nursery foundations to advanced degrees. Learn at your pace with world-class instructors.'}
                {mode === 'professionals' && 'Executive-level courses, industry certifications, and data-driven insights to stay ahead in your career.'}
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                  <Button 
                    size="lg"
                    className="group"
                    style={{ 
                      backgroundColor: theme.primary,
                      color: mode === 'professionals' ? theme.foreground : '#fff',
                      borderRadius: theme.borderRadius,
                      fontFamily: theme.bodyFont
                    }}
                    data-testid="get-started-btn"
                  >
                    Get Started Free
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button 
                    size="lg"
                    variant="outline"
                    className="group"
                    style={{ 
                      borderColor: theme.primary,
                      color: theme.foreground,
                      borderRadius: theme.borderRadius,
                      fontFamily: theme.bodyFont
                    }}
                    data-testid="browse-courses-btn"
                  >
                    <Play size={18} className="mr-2" />
                    Browse Courses
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 pt-6">
                {STATS.map((stat, i) => (
                  <div key={i} className="text-center">
                    <div 
                      className="text-2xl font-bold flex items-center gap-1"
                      style={{ 
                        color: theme.primary,
                        fontFamily: theme.headingFont
                      }}
                    >
                      {stat.value}
                      {stat.icon && <Star size={16} fill="currentColor" />}
                    </div>
                    <div 
                      className="text-sm opacity-70"
                      style={{ fontFamily: theme.bodyFont }}
                    >
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Hero Image */}
            <div className="relative">
              <div 
                className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
                style={{ 
                  borderRadius: theme.borderRadius,
                  border: `4px solid ${theme.secondary}`
                }}
              >
                <img 
                  src={HERO_IMAGES[mode]}
                  alt="Learning"
                  className="w-full h-full object-cover"
                />
                
                {/* Floating Card */}
                <div 
                  className="absolute bottom-4 left-4 right-4 p-4"
                  style={{ 
                    backgroundColor: `${theme.cardBg}f0`,
                    borderRadius: theme.borderRadius,
                    backdropFilter: 'blur(8px)'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {[1,2,3].map(i => (
                        <div 
                          key={i}
                          className="w-8 h-8 rounded-full border-2"
                          style={{ 
                            backgroundColor: theme.secondary,
                            borderColor: theme.cardBg
                          }}
                        />
                      ))}
                    </div>
                    <div>
                      <p 
                        className="text-sm font-semibold"
                        style={{ fontFamily: theme.bodyFont }}
                      >
                        Join 10,000+ learners
                      </p>
                      <div className="flex items-center gap-1">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} size={12} fill={theme.accent} color={theme.accent} />
                        ))}
                        <span className="text-xs ml-1 opacity-70">4.9/5</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mode Switcher Section */}
      <section 
        className="py-12 px-4"
        style={{ backgroundColor: theme.secondary }}
      >
        <div className="max-w-4xl mx-auto">
          <h2 
            className="text-2xl font-bold text-center mb-6"
            style={{ 
              fontFamily: theme.headingFont,
              color: theme.foreground
            }}
          >
            Personalize Your Experience
          </h2>
          <ModeSwitcher variant="full" />
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 
            className="text-3xl font-bold text-center mb-12"
            style={{ 
              fontFamily: theme.headingFont,
              color: theme.foreground
            }}
          >
            Everything You Need to Succeed
          </h2>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={i}
                  className="p-6 group hover:scale-105 transition-transform duration-300"
                  style={{ 
                    backgroundColor: theme.cardBg,
                    borderRadius: theme.borderRadius,
                    border: `1px solid ${theme.secondary}`
                  }}
                  data-testid={`feature-${i}`}
                >
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${feature.color}20` }}
                  >
                    <Icon size={24} color={feature.color} strokeWidth={theme.iconStroke} />
                  </div>
                  <h3 
                    className="text-lg font-semibold mb-2"
                    style={{ fontFamily: theme.headingFont }}
                  >
                    {feature.title}
                  </h3>
                  <p 
                    className="text-sm opacity-70"
                    style={{ fontFamily: theme.bodyFont }}
                  >
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Courses Preview */}
      {coursesPreview.length > 0 && (
        <section 
          className="py-16 px-4"
          style={{ backgroundColor: theme.secondary }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 
                className="text-2xl font-bold"
                style={{ fontFamily: theme.headingFont }}
              >
                Popular Courses
              </h2>
              <Link 
                to="/courses"
                className="flex items-center gap-1 text-sm hover:underline"
                style={{ color: theme.primary }}
              >
                View All <ArrowRight size={16} />
              </Link>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {coursesPreview.map(course => (
                <Link 
                  key={course.course_id}
                  to={`/courses/${course.course_id}`}
                  className="group"
                >
                  <div 
                    className="overflow-hidden hover:shadow-lg transition-shadow"
                    style={{ 
                      backgroundColor: theme.cardBg,
                      borderRadius: theme.borderRadius
                    }}
                  >
                    <div className="aspect-video relative overflow-hidden">
                      <img 
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {course.is_premium && (
                        <div 
                          className="absolute top-2 right-2 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1"
                          style={{ backgroundColor: theme.accent }}
                        >
                          <Crown size={12} />
                          Premium
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 
                        className="font-semibold mb-1 group-hover:text-primary transition-colors"
                        style={{ fontFamily: theme.headingFont }}
                      >
                        {course.title}
                      </h3>
                      <p 
                        className="text-sm opacity-70 line-clamp-2"
                        style={{ fontFamily: theme.bodyFont }}
                      >
                        {course.description}
                      </p>
                      <div className="flex items-center justify-between mt-3 text-xs opacity-60">
                        <span>{course.instructor}</span>
                        <span>{course.duration}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div 
          className="max-w-4xl mx-auto text-center p-12"
          style={{ 
            backgroundColor: theme.primary,
            borderRadius: theme.borderRadius,
            color: mode === 'professionals' ? theme.foreground : '#fff'
          }}
        >
          <Crown size={48} className="mx-auto mb-4" />
          <h2 
            className="text-3xl font-bold mb-4"
            style={{ fontFamily: theme.headingFont }}
          >
            Unlock Premium Learning
          </h2>
          <p 
            className="text-lg opacity-90 mb-6 max-w-lg mx-auto"
            style={{ fontFamily: theme.bodyFont }}
          >
            Get unlimited access to all courses, resources, and AI tutoring with our premium plans.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {['Unlimited Courses', 'All Resources', 'AI Tutor Access', 'Priority Support'].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <CheckCircle size={16} />
                {item}
              </div>
            ))}
          </div>
          <Link to="/pricing">
            <Button 
              size="lg"
              style={{ 
                backgroundColor: theme.cardBg,
                color: theme.foreground,
                borderRadius: theme.borderRadius
              }}
              data-testid="view-pricing-btn"
            >
              View Pricing Plans
              <ArrowRight className="ml-2" size={18} />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer 
        className="py-8 px-4 border-t"
        style={{ borderColor: theme.secondary }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles size={20} color={theme.primary} />
            <span 
              className="font-semibold"
              style={{ fontFamily: theme.headingFont }}
            >
              EduVerse
            </span>
          </div>
          <p 
            className="text-sm opacity-60"
            style={{ fontFamily: theme.bodyFont }}
          >
            2024 EduVerse. Empowering learners worldwide.
          </p>
        </div>
      </footer>
    </div>
  );
}
