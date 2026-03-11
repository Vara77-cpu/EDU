import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Sparkles, Mail, Lock, User, Eye, EyeOff, Chrome } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const { theme, mode } = useTheme();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen pt-20 flex items-center justify-center px-4"
      style={{ backgroundColor: theme.background }}
      data-testid="login-page"
    >
      <div 
        className="w-full max-w-md p-8"
        style={{ 
          backgroundColor: theme.cardBg,
          borderRadius: theme.borderRadius,
          border: `1px solid ${theme.secondary}`
        }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div 
            className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: theme.primary }}
          >
            <Sparkles 
              size={32} 
              color={mode === 'professionals' ? theme.foreground : '#fff'}
            />
          </div>
          <h1 
            className="text-2xl font-bold mb-2"
            style={{ fontFamily: theme.headingFont }}
          >
            Welcome Back!
          </h1>
          <p 
            className="text-sm opacity-70"
            style={{ fontFamily: theme.bodyFont }}
          >
            Sign in to continue your learning journey
          </p>
        </div>

        {/* Google Login */}
        <Button
          type="button"
          variant="outline"
          className="w-full mb-6 flex items-center justify-center gap-2"
          onClick={loginWithGoogle}
          style={{ 
            borderColor: theme.secondary,
            borderRadius: theme.borderRadius
          }}
          data-testid="google-login-btn"
        >
          <Chrome size={18} />
          Continue with Google
        </Button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div 
              className="w-full border-t"
              style={{ borderColor: theme.secondary }}
            />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span 
              className="px-2"
              style={{ 
                backgroundColor: theme.cardBg,
                color: theme.foreground,
                opacity: 0.6
              }}
            >
              Or continue with email
            </span>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label 
              htmlFor="email"
              style={{ fontFamily: theme.bodyFont }}
            >
              Email
            </Label>
            <div className="relative mt-1">
              <Mail 
                size={18} 
                className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
              />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10"
                style={{ 
                  borderRadius: theme.borderRadius,
                  backgroundColor: theme.background,
                  borderColor: theme.secondary
                }}
                data-testid="email-input"
              />
            </div>
          </div>

          <div>
            <Label 
              htmlFor="password"
              style={{ fontFamily: theme.bodyFont }}
            >
              Password
            </Label>
            <div className="relative mt-1">
              <Lock 
                size={18} 
                className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
              />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-10 pr-10"
                style={{ 
                  borderRadius: theme.borderRadius,
                  backgroundColor: theme.background,
                  borderColor: theme.secondary
                }}
                data-testid="password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading}
            style={{ 
              backgroundColor: theme.primary,
              color: mode === 'professionals' ? theme.foreground : '#fff',
              borderRadius: theme.borderRadius
            }}
            data-testid="login-submit-btn"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        {/* Register Link */}
        <p 
          className="text-center mt-6 text-sm"
          style={{ fontFamily: theme.bodyFont }}
        >
          Don't have an account?{' '}
          <Link 
            to="/register"
            className="font-semibold hover:underline"
            style={{ color: theme.primary }}
            data-testid="register-link"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const { theme, mode } = useTheme();
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await register(email, password, name, mode);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen pt-20 flex items-center justify-center px-4 py-8"
      style={{ backgroundColor: theme.background }}
      data-testid="register-page"
    >
      <div 
        className="w-full max-w-md p-8"
        style={{ 
          backgroundColor: theme.cardBg,
          borderRadius: theme.borderRadius,
          border: `1px solid ${theme.secondary}`
        }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div 
            className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: theme.primary }}
          >
            <User 
              size={32} 
              color={mode === 'professionals' ? theme.foreground : '#fff'}
            />
          </div>
          <h1 
            className="text-2xl font-bold mb-2"
            style={{ fontFamily: theme.headingFont }}
          >
            Create Account
          </h1>
          <p 
            className="text-sm opacity-70"
            style={{ fontFamily: theme.bodyFont }}
          >
            Start your learning journey today
          </p>
        </div>

        {/* Google Signup */}
        <Button
          type="button"
          variant="outline"
          className="w-full mb-6 flex items-center justify-center gap-2"
          onClick={loginWithGoogle}
          style={{ 
            borderColor: theme.secondary,
            borderRadius: theme.borderRadius
          }}
          data-testid="google-signup-btn"
        >
          <Chrome size={18} />
          Continue with Google
        </Button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div 
              className="w-full border-t"
              style={{ borderColor: theme.secondary }}
            />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span 
              className="px-2"
              style={{ 
                backgroundColor: theme.cardBg,
                color: theme.foreground,
                opacity: 0.6
              }}
            >
              Or register with email
            </span>
          </div>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label 
              htmlFor="name"
              style={{ fontFamily: theme.bodyFont }}
            >
              Full Name
            </Label>
            <div className="relative mt-1">
              <User 
                size={18} 
                className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
              />
              <Input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="pl-10"
                style={{ 
                  borderRadius: theme.borderRadius,
                  backgroundColor: theme.background,
                  borderColor: theme.secondary
                }}
                data-testid="name-input"
              />
            </div>
          </div>

          <div>
            <Label 
              htmlFor="email"
              style={{ fontFamily: theme.bodyFont }}
            >
              Email
            </Label>
            <div className="relative mt-1">
              <Mail 
                size={18} 
                className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
              />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10"
                style={{ 
                  borderRadius: theme.borderRadius,
                  backgroundColor: theme.background,
                  borderColor: theme.secondary
                }}
                data-testid="email-input"
              />
            </div>
          </div>

          <div>
            <Label 
              htmlFor="password"
              style={{ fontFamily: theme.bodyFont }}
            >
              Password
            </Label>
            <div className="relative mt-1">
              <Lock 
                size={18} 
                className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
              />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="pl-10 pr-10"
                style={{ 
                  borderRadius: theme.borderRadius,
                  backgroundColor: theme.background,
                  borderColor: theme.secondary
                }}
                data-testid="password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading}
            style={{ 
              backgroundColor: theme.primary,
              color: mode === 'professionals' ? theme.foreground : '#fff',
              borderRadius: theme.borderRadius
            }}
            data-testid="register-submit-btn"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        {/* Login Link */}
        <p 
          className="text-center mt-6 text-sm"
          style={{ fontFamily: theme.bodyFont }}
        >
          Already have an account?{' '}
          <Link 
            to="/login"
            className="font-semibold hover:underline"
            style={{ color: theme.primary }}
            data-testid="login-link"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
