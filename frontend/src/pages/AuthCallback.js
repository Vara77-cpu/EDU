import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Loader2 } from 'lucide-react';

export default function AuthCallback() {
  const { processOAuthSession } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Prevent double processing in StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const handleCallback = async () => {
      const hash = window.location.hash;
      const sessionIdMatch = hash.match(/session_id=([^&]+)/);
      
      if (sessionIdMatch) {
        const sessionId = sessionIdMatch[1];
        
        try {
          await processOAuthSession(sessionId);
          // Clear the hash and redirect
          window.history.replaceState(null, '', window.location.pathname);
          navigate('/dashboard', { replace: true });
        } catch (error) {
          console.error('OAuth callback error:', error);
          navigate('/login', { replace: true });
        }
      } else {
        navigate('/login', { replace: true });
      }
    };

    handleCallback();
  }, [processOAuthSession, navigate]);

  return (
    <div 
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: theme.background }}
      data-testid="auth-callback"
    >
      <div className="text-center">
        <Loader2 
          size={48} 
          className="animate-spin mx-auto mb-4"
          style={{ color: theme.primary }}
        />
        <p 
          className="text-lg"
          style={{ fontFamily: theme.bodyFont }}
        >
          Completing sign in...
        </p>
      </div>
    </div>
  );
}
