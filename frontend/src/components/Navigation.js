import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ModeSwitcher } from './ModeSwitcher';
import { 
  Home, BookOpen, Download, MessageCircle, Crown, User, LogOut, Menu, X, Sparkles 
} from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export function Navigation() {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, mode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/courses', icon: BookOpen, label: 'Courses' },
    { path: '/resources', icon: Download, label: 'Resources' },
    { path: '/ai-tutor', icon: MessageCircle, label: 'AI Tutor' },
    { path: '/pricing', icon: Crown, label: 'Premium' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav 
      className="fixed top-0 left-0 right-0 z-50 px-4 py-3"
      style={{ 
        backgroundColor: `${theme.cardBg}ee`,
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${theme.secondary}`
      }}
      data-testid="main-navigation"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link 
          to="/" 
          className="flex items-center gap-2 group"
          data-testid="logo-link"
        >
          <div 
            className="p-2 rounded-lg transition-transform group-hover:scale-110"
            style={{ backgroundColor: theme.primary }}
          >
            <Sparkles 
              size={24} 
              color={mode === 'professionals' ? theme.foreground : '#fff'}
              strokeWidth={theme.iconStroke}
            />
          </div>
          <span 
            className="text-xl font-bold hidden sm:block"
            style={{ 
              fontFamily: theme.headingFont,
              color: theme.foreground
            }}
          >
            EduVerse
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg
                  transition-all duration-200
                `}
                style={{
                  backgroundColor: active ? theme.primary : 'transparent',
                  color: active 
                    ? (mode === 'professionals' ? theme.foreground : '#fff') 
                    : theme.foreground,
                  fontFamily: theme.bodyFont,
                  borderRadius: theme.borderRadius
                }}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon size={18} strokeWidth={theme.iconStroke} />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Side: Mode Switcher + Auth */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            <ModeSwitcher variant="compact" />
          </div>
          
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2"
                  style={{ 
                    color: theme.foreground,
                    borderRadius: theme.borderRadius
                  }}
                  data-testid="user-menu-btn"
                >
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: theme.primary }}
                  >
                    {user?.picture ? (
                      <img 
                        src={user.picture} 
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User 
                        size={16} 
                        color={mode === 'professionals' ? theme.foreground : '#fff'}
                      />
                    )}
                  </div>
                  <span className="hidden sm:block text-sm">
                    {user?.name?.split(' ')[0]}
                  </span>
                  {user?.is_premium && (
                    <Crown 
                      size={14} 
                      className="text-yellow-500"
                      fill="currentColor"
                    />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end"
                style={{ 
                  backgroundColor: theme.cardBg,
                  borderColor: theme.secondary
                }}
              >
                <DropdownMenuItem 
                  onClick={() => navigate('/dashboard')}
                  data-testid="menu-dashboard"
                >
                  <User className="mr-2 h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="text-red-500"
                  data-testid="menu-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={() => navigate('/login')}
                style={{ 
                  color: theme.foreground,
                  borderRadius: theme.borderRadius
                }}
                data-testid="login-btn"
              >
                Login
              </Button>
              <Button
                onClick={() => navigate('/register')}
                style={{ 
                  backgroundColor: theme.primary,
                  color: mode === 'professionals' ? theme.foreground : '#fff',
                  borderRadius: theme.borderRadius
                }}
                data-testid="signup-btn"
              >
                Sign Up
              </Button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ color: theme.foreground }}
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden mt-4 pb-4 border-t"
          style={{ borderColor: theme.secondary }}
        >
          <div className="flex flex-col gap-2 mt-4">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg"
                  style={{
                    backgroundColor: active ? theme.primary : 'transparent',
                    color: active 
                      ? (mode === 'professionals' ? theme.foreground : '#fff') 
                      : theme.foreground
                  }}
                >
                  <Icon size={20} strokeWidth={theme.iconStroke} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
          
          <div className="mt-4 px-4">
            <ModeSwitcher variant="full" />
          </div>
        </div>
      )}
    </nav>
  );
}
