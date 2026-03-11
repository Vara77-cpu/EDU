import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/button';
import { 
  Crown, Check, Sparkles, BookOpen, Download, MessageCircle, Star
} from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: 9.99,
    period: 'month',
    features: [
      'Unlimited video courses',
      'Unlimited downloads',
      'AI Tutor access',
      'Progress tracking',
      'Email support'
    ],
    popular: false
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: 79.99,
    period: 'year',
    originalPrice: 119.88,
    savings: '33%',
    features: [
      'Everything in Monthly',
      'Priority support',
      'Early access to new content',
      'Exclusive resources',
      'Certificate of completion'
    ],
    popular: true
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: 199.99,
    period: 'one-time',
    features: [
      'Everything in Yearly',
      'Lifetime access',
      'All future updates',
      'VIP support',
      'Exclusive community access'
    ],
    popular: false
  }
];

export default function PricingPage() {
  const { user, token } = useAuth();
  const { theme, mode } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);

  const handleSubscribe = async (planId) => {
    if (!user) {
      toast.error('Please login to subscribe');
      navigate('/login');
      return;
    }

    if (user.is_premium) {
      toast.info('You already have premium access!');
      return;
    }

    setLoading(planId);
    
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };
      
      const res = await fetch(`${API}/payments/checkout`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          package_id: planId,
          origin_url: window.location.origin
        })
      });

      if (res.ok) {
        const data = await res.json();
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error) {
      toast.error('Payment initialization failed');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div 
      className="min-h-screen pt-20 px-4 pb-8"
      style={{ backgroundColor: theme.background }}
      data-testid="pricing-page"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-4"
            style={{ 
              backgroundColor: `${theme.accent}20`,
              color: theme.accent,
              fontFamily: theme.bodyFont
            }}
          >
            <Crown size={16} />
            Premium Plans
          </div>
          
          <h1 
            className="text-4xl font-bold mb-4"
            style={{ fontFamily: theme.headingFont }}
          >
            {mode === 'kids' && 'Unlock All The Fun!'}
            {mode === 'adults' && 'Invest in Your Education'}
            {mode === 'professionals' && 'Accelerate Your Growth'}
          </h1>
          
          <p 
            className="text-lg opacity-70 max-w-2xl mx-auto"
            style={{ fontFamily: theme.bodyFont }}
          >
            {mode === 'kids' && 'Get unlimited access to all videos, worksheets, and your AI learning buddy!'}
            {mode === 'adults' && 'Unlimited courses, resources, and AI tutoring to help you succeed in your studies.'}
            {mode === 'professionals' && 'Full access to executive training, certifications, and personalized AI assistance.'}
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {PLANS.map(plan => (
            <div
              key={plan.id}
              className={`relative p-6 flex flex-col ${plan.popular ? 'scale-105 z-10' : ''}`}
              style={{ 
                backgroundColor: theme.cardBg,
                borderRadius: theme.borderRadius,
                border: plan.popular 
                  ? `2px solid ${theme.primary}` 
                  : `1px solid ${theme.secondary}`,
                boxShadow: plan.popular 
                  ? `0 20px 40px ${theme.primary}20` 
                  : 'none'
              }}
            >
              {plan.popular && (
                <div 
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold"
                  style={{ 
                    backgroundColor: theme.primary,
                    color: mode === 'professionals' ? theme.foreground : '#fff'
                  }}
                >
                  Most Popular
                </div>
              )}
              
              {plan.savings && (
                <div 
                  className="absolute top-4 right-4 px-2 py-1 rounded text-xs font-semibold"
                  style={{ 
                    backgroundColor: theme.accent,
                    color: mode === 'professionals' ? theme.background : '#fff'
                  }}
                >
                  Save {plan.savings}
                </div>
              )}
              
              <div className="mb-6">
                <h3 
                  className="text-xl font-semibold mb-2"
                  style={{ fontFamily: theme.headingFont }}
                >
                  {plan.name}
                </h3>
                
                <div className="flex items-end gap-1">
                  <span 
                    className="text-4xl font-bold"
                    style={{ fontFamily: theme.headingFont }}
                  >
                    ${plan.price}
                  </span>
                  <span 
                    className="text-sm opacity-60 mb-1"
                    style={{ fontFamily: theme.bodyFont }}
                  >
                    /{plan.period}
                  </span>
                </div>
                
                {plan.originalPrice && (
                  <p 
                    className="text-sm line-through opacity-50"
                    style={{ fontFamily: theme.bodyFont }}
                  >
                    ${plan.originalPrice}/year
                  </p>
                )}
              </div>
              
              <ul className="space-y-3 mb-6 flex-1">
                {plan.features.map((feature, i) => (
                  <li 
                    key={i}
                    className="flex items-center gap-2 text-sm"
                    style={{ fontFamily: theme.bodyFont }}
                  >
                    <Check size={16} color={theme.primary} />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <Button
                onClick={() => handleSubscribe(plan.id)}
                disabled={loading === plan.id || user?.is_premium}
                className="w-full"
                style={{ 
                  backgroundColor: plan.popular ? theme.primary : 'transparent',
                  color: plan.popular 
                    ? (mode === 'professionals' ? theme.foreground : '#fff')
                    : theme.foreground,
                  borderRadius: theme.borderRadius,
                  border: plan.popular ? 'none' : `1px solid ${theme.secondary}`
                }}
                data-testid={`subscribe-${plan.id}`}
              >
                {loading === plan.id 
                  ? 'Processing...' 
                  : user?.is_premium 
                    ? 'Already Premium' 
                    : `Get ${plan.name}`
                }
              </Button>
            </div>
          ))}
        </div>

        {/* Features Section */}
        <div 
          className="p-8 text-center"
          style={{ 
            backgroundColor: theme.secondary,
            borderRadius: theme.borderRadius
          }}
        >
          <h2 
            className="text-2xl font-bold mb-6"
            style={{ fontFamily: theme.headingFont }}
          >
            What You Get With Premium
          </h2>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureItem 
              icon={BookOpen}
              title="Unlimited Courses"
              description="Access all video courses"
              theme={theme}
            />
            <FeatureItem 
              icon={Download}
              title="Unlimited Downloads"
              description="Download any resource"
              theme={theme}
            />
            <FeatureItem 
              icon={MessageCircle}
              title="AI Tutor"
              description="24/7 AI assistance"
              theme={theme}
            />
            <FeatureItem 
              icon={Star}
              title="Priority Support"
              description="Get help when you need it"
              theme={theme}
            />
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-12 text-center">
          <p 
            className="text-sm opacity-60"
            style={{ fontFamily: theme.bodyFont }}
          >
            Questions? Contact us at support@eduverse.com
          </p>
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, description, theme }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        className="p-3 rounded-full mb-2"
        style={{ backgroundColor: `${theme.primary}20` }}
      >
        <Icon size={24} color={theme.primary} />
      </div>
      <h4 
        className="font-semibold"
        style={{ fontFamily: theme.headingFont }}
      >
        {title}
      </h4>
      <p 
        className="text-sm opacity-70"
        style={{ fontFamily: theme.bodyFont }}
      >
        {description}
      </p>
    </div>
  );
}
