import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { 
  BookOpen, Play, Clock, User, Crown, Lock, Search, Filter, ArrowLeft, CheckCircle
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CoursesPage() {
  const { theme, mode } = useTheme();
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const coursesRes = await fetch(`${API}/courses?mode=${mode}`);
        if (coursesRes.ok) {
          setCourses(await coursesRes.json());
        }

        const catRes = await fetch(`${API}/categories?mode=${mode}`);
        if (catRes.ok) {
          setCategories(await catRes.json());
        }
      } catch (error) {
        console.error('Courses fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [mode]);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(search.toLowerCase()) ||
                          course.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || course.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div 
      className="min-h-screen pt-20 px-4 pb-8"
      style={{ backgroundColor: theme.background }}
      data-testid="courses-page"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 
            className="text-3xl font-bold mb-2"
            style={{ fontFamily: theme.headingFont }}
          >
            {mode === 'kids' && 'Fun Learning Videos!'}
            {mode === 'adults' && 'Course Library'}
            {mode === 'professionals' && 'Professional Development'}
          </h1>
          <p 
            className="opacity-70"
            style={{ fontFamily: theme.bodyFont }}
          >
            {filteredCourses.length} courses available in {mode} mode
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search 
              size={18} 
              className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
            />
            <Input
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              style={{ 
                borderRadius: theme.borderRadius,
                backgroundColor: theme.cardBg,
                borderColor: theme.secondary
              }}
              data-testid="search-input"
            />
          </div>
          
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger 
              className="w-full sm:w-48"
              style={{ 
                borderRadius: theme.borderRadius,
                backgroundColor: theme.cardBg,
                borderColor: theme.secondary
              }}
              data-testid="category-filter"
            >
              <Filter size={16} className="mr-2 opacity-50" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent
              style={{ backgroundColor: theme.cardBg }}
            >
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.name} value={cat.name}>
                  {cat.name} ({cat.count})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div 
                key={i}
                className="animate-pulse"
                style={{ 
                  backgroundColor: theme.cardBg,
                  borderRadius: theme.borderRadius
                }}
              >
                <div className="aspect-video bg-gray-300" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => (
              <CourseCard 
                key={course.course_id} 
                course={course} 
                theme={theme}
                mode={mode}
                isPremiumUser={user?.is_premium}
              />
            ))}
          </div>
        )}

        {!loading && filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen 
              size={48} 
              className="mx-auto mb-4 opacity-30"
            />
            <p 
              className="text-lg opacity-60"
              style={{ fontFamily: theme.bodyFont }}
            >
              No courses found. Try adjusting your filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function CourseCard({ course, theme, mode, isPremiumUser }) {
  const isLocked = course.is_premium && !isPremiumUser;
  
  return (
    <Link 
      to={`/courses/${course.course_id}`}
      className="group"
    >
      <div 
        className="overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col"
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
            {isLocked ? (
              <Lock size={40} color="#fff" />
            ) : (
              <Play size={40} color="#fff" fill="#fff" />
            )}
          </div>
          {course.is_premium && (
            <div 
              className="absolute top-2 right-2 px-2 py-1 rounded text-xs flex items-center gap-1"
              style={{ 
                backgroundColor: isPremiumUser ? theme.primary : theme.accent,
                color: mode === 'professionals' ? theme.background : '#fff'
              }}
            >
              <Crown size={12} />
              {isPremiumUser ? 'Included' : 'Premium'}
            </div>
          )}
        </div>
        <div className="p-4 flex-1 flex flex-col">
          <h3 
            className="font-semibold mb-2 line-clamp-2 flex-1"
            style={{ fontFamily: theme.headingFont }}
          >
            {course.title}
          </h3>
          <p 
            className="text-sm opacity-70 line-clamp-2 mb-3"
            style={{ fontFamily: theme.bodyFont }}
          >
            {course.description}
          </p>
          <div className="flex items-center justify-between text-xs opacity-60">
            <div className="flex items-center gap-1">
              <User size={12} />
              <span>{course.instructor}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={12} />
              <span>{course.duration}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { theme, mode } = useTheme();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        const res = await fetch(`${API}/courses/${courseId}`, {
          credentials: 'include',
          headers
        });
        if (res.ok) {
          setCourse(await res.json());
        }
      } catch (error) {
        console.error('Course fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, token]);

  const handleWatch = async () => {
    if (!user) {
      toast.error('Please login to watch courses');
      navigate('/login');
      return;
    }

    setWatching(true);
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };
      
      const res = await fetch(`${API}/courses/${courseId}/watch`, {
        method: 'POST',
        credentials: 'include',
        headers
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(`Enjoy watching! ${data.remaining_free} free videos remaining`);
        setCourse(prev => ({ ...prev, locked: false }));
      } else if (res.status === 403) {
        toast.error('Upgrade to premium to continue watching');
        navigate('/pricing');
      }
    } catch (error) {
      toast.error('Error starting video');
    } finally {
      setWatching(false);
    }
  };

  if (loading) {
    return (
      <div 
        className="min-h-screen pt-20 flex items-center justify-center"
        style={{ backgroundColor: theme.background }}
      >
        <div className="animate-spin">
          <BookOpen size={48} style={{ color: theme.primary }} />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div 
        className="min-h-screen pt-20 flex items-center justify-center"
        style={{ backgroundColor: theme.background }}
      >
        <p>Course not found</p>
      </div>
    );
  }

  const isLocked = course.locked;

  return (
    <div 
      className="min-h-screen pt-20 px-4 pb-8"
      style={{ backgroundColor: theme.background }}
      data-testid="course-detail-page"
    >
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate('/courses')}
          className="mb-4"
          style={{ color: theme.foreground }}
          data-testid="back-btn"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to Courses
        </Button>

        {/* Video Player */}
        <div 
          className="aspect-video relative overflow-hidden mb-6"
          style={{ 
            borderRadius: theme.borderRadius,
            backgroundColor: theme.secondary
          }}
        >
          {isLocked ? (
            <div 
              className="absolute inset-0 flex flex-col items-center justify-center"
              style={{ backgroundColor: theme.secondary }}
            >
              <Lock size={64} className="mb-4 opacity-50" />
              <h3 
                className="text-xl font-semibold mb-2"
                style={{ fontFamily: theme.headingFont }}
              >
                Premium Content
              </h3>
              <p 
                className="text-sm opacity-70 mb-4"
                style={{ fontFamily: theme.bodyFont }}
              >
                Upgrade to premium to unlock this course
              </p>
              <Link to="/pricing">
                <Button
                  style={{ 
                    backgroundColor: theme.primary,
                    color: mode === 'professionals' ? theme.foreground : '#fff',
                    borderRadius: theme.borderRadius
                  }}
                  data-testid="unlock-btn"
                >
                  <Crown size={16} className="mr-2" />
                  Upgrade Now
                </Button>
              </Link>
            </div>
          ) : (
            <iframe
              src={course.video_url}
              title={course.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>

        {/* Course Info */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="flex items-start gap-3 mb-4">
              {course.is_premium && (
                <span 
                  className="px-2 py-1 rounded text-xs flex items-center gap-1"
                  style={{ 
                    backgroundColor: theme.accent,
                    color: mode === 'professionals' ? theme.background : '#fff'
                  }}
                >
                  <Crown size={12} />
                  Premium
                </span>
              )}
              <span 
                className="px-2 py-1 rounded text-xs"
                style={{ 
                  backgroundColor: theme.secondary,
                  color: theme.foreground
                }}
              >
                {course.category}
              </span>
            </div>
            
            <h1 
              className="text-3xl font-bold mb-4"
              style={{ fontFamily: theme.headingFont }}
            >
              {course.title}
            </h1>
            
            <p 
              className="opacity-80 mb-6"
              style={{ fontFamily: theme.bodyFont }}
            >
              {course.description}
            </p>

            <div className="flex items-center gap-6 text-sm opacity-70">
              <div className="flex items-center gap-2">
                <User size={16} />
                <span>{course.instructor}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} />
                <span>{course.duration}</span>
              </div>
            </div>
          </div>

          <div 
            className="p-6"
            style={{ 
              backgroundColor: theme.cardBg,
              borderRadius: theme.borderRadius,
              border: `1px solid ${theme.secondary}`
            }}
          >
            {!isLocked && !user && (
              <>
                <p 
                  className="text-sm mb-4"
                  style={{ fontFamily: theme.bodyFont }}
                >
                  Login to track your progress
                </p>
                <Link to="/login">
                  <Button 
                    className="w-full"
                    style={{ 
                      backgroundColor: theme.primary,
                      color: mode === 'professionals' ? theme.foreground : '#fff',
                      borderRadius: theme.borderRadius
                    }}
                    data-testid="login-to-watch"
                  >
                    Login to Watch
                  </Button>
                </Link>
              </>
            )}
            
            {!isLocked && user && (
              <Button 
                className="w-full"
                onClick={handleWatch}
                disabled={watching}
                style={{ 
                  backgroundColor: theme.primary,
                  color: mode === 'professionals' ? theme.foreground : '#fff',
                  borderRadius: theme.borderRadius
                }}
                data-testid="start-watching-btn"
              >
                {watching ? 'Starting...' : (
                  <>
                    <CheckCircle size={16} className="mr-2" />
                    Mark as Watching
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
