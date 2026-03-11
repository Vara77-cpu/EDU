import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { 
  BookOpen, Download, Crown, Play, ArrowRight, Clock, Award, Target, Sparkles
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function DashboardPage() {
  const { user, token } = useAuth();
  const { theme, mode } = useTheme();
  const [progress, setProgress] = useState([]);
  const [recentCourses, setRecentCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        
        // Fetch user progress
        const progressRes = await fetch(`${API}/progress`, {
          credentials: 'include',
          headers
        });
        if (progressRes.ok) {
          setProgress(await progressRes.json());
        }

        // Fetch courses for the current mode
        const coursesRes = await fetch(`${API}/courses?mode=${mode}`);
        if (coursesRes.ok) {
          setRecentCourses(await coursesRes.json());
        }
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, mode]);

  const freeVideosRemaining = Math.max(0, 3 - (user?.free_videos_watched || 0));
  const freeDownloadsRemaining = Math.max(0, 3 - (user?.free_downloads || 0));

  return (
    <div 
      className="min-h-screen pt-20 px-4 pb-8"
      style={{ backgroundColor: theme.background }}
      data-testid="dashboard-page"
    >
      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 
            className="text-3xl font-bold mb-2"
            style={{ fontFamily: theme.headingFont }}
          >
            {mode === 'kids' && `Hey ${user?.name?.split(' ')[0]}! Ready to Learn?`}
            {mode === 'adults' && `Welcome back, ${user?.name?.split(' ')[0]}`}
            {mode === 'professionals' && `Dashboard - ${user?.name}`}
          </h1>
          <p 
            className="opacity-70"
            style={{ fontFamily: theme.bodyFont }}
          >
            {mode === 'kids' && "Let's have fun while learning today!"}
            {mode === 'adults' && 'Continue your learning journey'}
            {mode === 'professionals' && 'Your professional development hub'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={BookOpen}
            label="Courses Watched"
            value={user?.free_videos_watched || 0}
            theme={theme}
            mode={mode}
          />
          <StatCard
            icon={Download}
            label="Resources Downloaded"
            value={user?.free_downloads || 0}
            theme={theme}
            mode={mode}
          />
          <StatCard
            icon={Target}
            label="Learning Streak"
            value="5 days"
            theme={theme}
            mode={mode}
          />
          <StatCard
            icon={Award}
            label="Achievements"
            value="3"
            theme={theme}
            mode={mode}
          />
        </div>

        {/* Premium Status / Upgrade Banner */}
        {!user?.is_premium && (
          <div 
            className="p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{ 
              backgroundColor: `${theme.accent}15`,
              borderRadius: theme.borderRadius,
              border: `1px solid ${theme.accent}`
            }}
          >
            <div className="flex items-center gap-4">
              <div 
                className="p-3 rounded-full"
                style={{ backgroundColor: theme.accent }}
              >
                <Crown size={24} color={mode === 'professionals' ? theme.background : '#fff'} />
              </div>
              <div>
                <h3 
                  className="font-semibold"
                  style={{ fontFamily: theme.headingFont }}
                >
                  Free Trial Status
                </h3>
                <p 
                  className="text-sm opacity-70"
                  style={{ fontFamily: theme.bodyFont }}
                >
                  {freeVideosRemaining} free videos · {freeDownloadsRemaining} free downloads remaining
                </p>
              </div>
            </div>
            <Link to="/pricing">
              <Button
                style={{ 
                  backgroundColor: theme.accent,
                  color: mode === 'professionals' ? theme.background : '#fff',
                  borderRadius: theme.borderRadius
                }}
                data-testid="upgrade-btn"
              >
                Upgrade to Premium
                <ArrowRight className="ml-2" size={16} />
              </Button>
            </Link>
          </div>
        )}

        {/* Premium Badge */}
        {user?.is_premium && (
          <div 
            className="p-4 mb-8 flex items-center gap-3"
            style={{ 
              backgroundColor: `${theme.primary}20`,
              borderRadius: theme.borderRadius,
              border: `1px solid ${theme.primary}`
            }}
          >
            <Crown size={24} color={theme.primary} fill={theme.primary} />
            <span 
              className="font-semibold"
              style={{ fontFamily: theme.headingFont, color: theme.primary }}
            >
              Premium Member - Unlimited Access
            </span>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Courses */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 
                className="text-xl font-semibold"
                style={{ fontFamily: theme.headingFont }}
              >
                {mode === 'kids' ? 'Fun Courses For You!' : 'Recommended Courses'}
              </h2>
              <Link 
                to="/courses"
                className="text-sm flex items-center gap-1 hover:underline"
                style={{ color: theme.primary }}
              >
                View All <ArrowRight size={14} />
              </Link>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {recentCourses.slice(0, 4).map(course => (
                <Link 
                  key={course.course_id}
                  to={`/courses/${course.course_id}`}
                  className="group"
                >
                  <div 
                    className="overflow-hidden hover:shadow-lg transition-all duration-300"
                    style={{ 
                      backgroundColor: theme.cardBg,
                      borderRadius: theme.borderRadius,
                      border: `1px solid ${theme.secondary}`
                    }}
                  >
                    <div className="aspect-video relative overflow-hidden">
                      <img 
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div 
                        className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Play size={40} color="#fff" fill="#fff" />
                      </div>
                      {course.is_premium && !user?.is_premium && (
                        <div 
                          className="absolute top-2 right-2 px-2 py-1 rounded text-xs flex items-center gap-1"
                          style={{ backgroundColor: theme.accent }}
                        >
                          <Crown size={12} />
                          Premium
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 
                        className="font-semibold line-clamp-1"
                        style={{ fontFamily: theme.headingFont }}
                      >
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-2 text-xs opacity-60">
                        <Clock size={12} />
                        <span>{course.duration}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Learning Progress */}
            <div 
              className="p-6"
              style={{ 
                backgroundColor: theme.cardBg,
                borderRadius: theme.borderRadius,
                border: `1px solid ${theme.secondary}`
              }}
            >
              <h3 
                className="font-semibold mb-4"
                style={{ fontFamily: theme.headingFont }}
              >
                Your Progress
              </h3>
              
              {progress.length > 0 ? (
                <div className="space-y-4">
                  {progress.slice(0, 3).map(p => (
                    <div key={p.progress_id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="opacity-70">Course {p.course_id.slice(-3)}</span>
                        <span>{p.watched_percentage}%</span>
                      </div>
                      <Progress 
                        value={p.watched_percentage} 
                        className="h-2"
                        style={{ backgroundColor: theme.secondary }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p 
                  className="text-sm opacity-60 text-center py-4"
                  style={{ fontFamily: theme.bodyFont }}
                >
                  Start watching courses to track your progress!
                </p>
              )}
            </div>

            {/* Quick Actions */}
            <div 
              className="p-6"
              style={{ 
                backgroundColor: theme.cardBg,
                borderRadius: theme.borderRadius,
                border: `1px solid ${theme.secondary}`
              }}
            >
              <h3 
                className="font-semibold mb-4"
                style={{ fontFamily: theme.headingFont }}
              >
                Quick Actions
              </h3>
              
              <div className="space-y-2">
                <Link to="/ai-tutor">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    style={{ borderRadius: theme.borderRadius }}
                    data-testid="quick-ai-tutor"
                  >
                    <Sparkles size={18} className="mr-2" style={{ color: theme.primary }} />
                    Ask AI Tutor
                  </Button>
                </Link>
                <Link to="/resources">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    style={{ borderRadius: theme.borderRadius }}
                    data-testid="quick-resources"
                  >
                    <Download size={18} className="mr-2" style={{ color: theme.primary }} />
                    Browse Resources
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    style={{ borderRadius: theme.borderRadius }}
                    data-testid="quick-courses"
                  >
                    <BookOpen size={18} className="mr-2" style={{ color: theme.primary }} />
                    Explore Courses
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, theme, mode }) {
  return (
    <div 
      className="p-4"
      style={{ 
        backgroundColor: theme.cardBg,
        borderRadius: theme.borderRadius,
        border: `1px solid ${theme.secondary}`
      }}
    >
      <div className="flex items-center gap-3">
        <div 
          className="p-2 rounded-lg"
          style={{ backgroundColor: `${theme.primary}20` }}
        >
          <Icon size={20} color={theme.primary} />
        </div>
        <div>
          <p 
            className="text-2xl font-bold"
            style={{ fontFamily: theme.headingFont }}
          >
            {value}
          </p>
          <p 
            className="text-xs opacity-60"
            style={{ fontFamily: theme.bodyFont }}
          >
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}
