import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/button';
import { CheckCircle, Loader2, XCircle, Crown, ArrowRight } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const { token, refreshUser } = useAuth();
  const { theme, mode } = useTheme();
  const navigate = useNavigate();
  
  const [status, setStatus] = useState('checking'); // checking, success, failed
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      navigate('/pricing');
      return;
    }

    const checkPaymentStatus = async (attempts = 0) => {
      const maxAttempts = 5;
      const pollInterval = 2000;

      if (attempts >= maxAttempts) {
        setStatus('failed');
        return;
      }

      try {
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        
        const res = await fetch(`${API}/payments/status/${sessionId}`, {
          credentials: 'include',
          headers
        });

        if (res.ok) {
          const data = await res.json();
          
          if (data.payment_status === 'paid' && data.is_premium) {
            setStatus('success');
            await refreshUser();
            return;
          } else if (data.status === 'expired') {
            setStatus('failed');
            return;
          }
        }

        // Continue polling
        setTimeout(() => checkPaymentStatus(attempts + 1), pollInterval);
      } catch (error) {
        console.error('Payment status check error:', error);
        setTimeout(() => checkPaymentStatus(attempts + 1), pollInterval);
      }
    };

    checkPaymentStatus();
  }, [sessionId, token, navigate, refreshUser]);

  return (
    <div 
      className="min-h-screen pt-20 flex items-center justify-center px-4"
      style={{ backgroundColor: theme.background }}
      data-testid="payment-success-page"
    >
      <div 
        className="max-w-md w-full p-8 text-center"
        style={{ 
          backgroundColor: theme.cardBg,
          borderRadius: theme.borderRadius,
          border: `1px solid ${theme.secondary}`
        }}
      >
        {status === 'checking' && (
          <>
            <Loader2 
              size={64} 
              className="animate-spin mx-auto mb-6"
              style={{ color: theme.primary }}
            />
            <h1 
              className="text-2xl font-bold mb-2"
              style={{ fontFamily: theme.headingFont }}
            >
              Verifying Payment
            </h1>
            <p 
              className="opacity-70"
              style={{ fontFamily: theme.bodyFont }}
            >
              Please wait while we confirm your payment...
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: `${theme.primary}20` }}
            >
              <CheckCircle size={48} color={theme.primary} />
            </div>
            <div 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-4"
              style={{ 
                backgroundColor: theme.accent,
                color: mode === 'professionals' ? theme.background : '#fff'
              }}
            >
              <Crown size={16} />
              Premium Activated
            </div>
            <h1 
              className="text-2xl font-bold mb-2"
              style={{ fontFamily: theme.headingFont }}
            >
              {mode === 'kids' && 'Hooray! Welcome to Premium!'}
              {mode === 'adults' && 'Payment Successful!'}
              {mode === 'professionals' && 'Premium Access Granted'}
            </h1>
            <p 
              className="opacity-70 mb-6"
              style={{ fontFamily: theme.bodyFont }}
            >
              {mode === 'kids' && "You now have access to all the fun videos and worksheets! Let's start learning!"}
              {mode === 'adults' && 'You now have unlimited access to all courses and resources.'}
              {mode === 'professionals' && 'Full access to all professional development content is now available.'}
            </p>
            <div className="space-y-3">
              <Link to="/dashboard" className="block">
                <Button 
                  className="w-full"
                  style={{ 
                    backgroundColor: theme.primary,
                    color: mode === 'professionals' ? theme.foreground : '#fff',
                    borderRadius: theme.borderRadius
                  }}
                  data-testid="go-dashboard-btn"
                >
                  Go to Dashboard
                  <ArrowRight className="ml-2" size={16} />
                </Button>
              </Link>
              <Link to="/courses" className="block">
                <Button 
                  variant="outline"
                  className="w-full"
                  style={{ 
                    borderColor: theme.secondary,
                    borderRadius: theme.borderRadius
                  }}
                  data-testid="explore-courses-btn"
                >
                  Explore Courses
                </Button>
              </Link>
            </div>
          </>
        )}

        {status === 'failed' && (
          <>
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#FEE2E2' }}
            >
              <XCircle size={48} color="#EF4444" />
            </div>
            <h1 
              className="text-2xl font-bold mb-2"
              style={{ fontFamily: theme.headingFont }}
            >
              Payment Issue
            </h1>
            <p 
              className="opacity-70 mb-6"
              style={{ fontFamily: theme.bodyFont }}
            >
              We couldn't verify your payment. If you were charged, please contact support.
            </p>
            <div className="space-y-3">
              <Link to="/pricing" className="block">
                <Button 
                  className="w-full"
                  style={{ 
                    backgroundColor: theme.primary,
                    color: mode === 'professionals' ? theme.foreground : '#fff',
                    borderRadius: theme.borderRadius
                  }}
                  data-testid="try-again-btn"
                >
                  Try Again
                </Button>
              </Link>
              <Link to="/" className="block">
                <Button 
                  variant="outline"
                  className="w-full"
                  style={{ 
                    borderColor: theme.secondary,
                    borderRadius: theme.borderRadius
                  }}
                >
                  Go Home
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
