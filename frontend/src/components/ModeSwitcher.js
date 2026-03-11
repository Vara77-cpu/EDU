import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sparkles, GraduationCap, Briefcase } from 'lucide-react';

const MODE_CONFIG = {
  kids: {
    icon: Sparkles,
    label: 'Kids',
    description: 'Fun & Colorful',
    gradient: 'from-pink-400 to-yellow-400'
  },
  adults: {
    icon: GraduationCap,
    label: 'Students',
    description: 'Academic Focus',
    gradient: 'from-blue-400 to-indigo-500'
  },
  professionals: {
    icon: Briefcase,
    label: 'Pros',
    description: 'Executive Suite',
    gradient: 'from-purple-500 to-cyan-400'
  }
};

export function ModeSwitcher({ variant = 'full' }) {
  const { mode, switchMode, isTransitioning, theme } = useTheme();

  if (variant === 'compact') {
    return (
      <div 
        className="mode-switcher-compact flex gap-1 p-1 rounded-full"
        style={{ backgroundColor: theme.secondary }}
        data-testid="mode-switcher"
      >
        {Object.entries(MODE_CONFIG).map(([key, config]) => {
          const Icon = config.icon;
          const isActive = mode === key;
          
          return (
            <button
              key={key}
              onClick={() => switchMode(key)}
              disabled={isTransitioning}
              className={`
                p-2 rounded-full transition-all duration-300
                ${isActive ? 'scale-110' : 'opacity-60 hover:opacity-100'}
                ${isTransitioning ? 'cursor-wait' : 'cursor-pointer'}
              `}
              style={{
                backgroundColor: isActive ? theme.primary : 'transparent',
                color: isActive ? (key === 'professionals' ? theme.foreground : '#fff') : theme.foreground
              }}
              data-testid={`mode-${key}-btn`}
              title={config.label}
            >
              <Icon size={18} strokeWidth={theme.iconStroke} />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div 
      className="mode-switcher-full"
      data-testid="mode-switcher"
    >
      <p 
        className="text-sm mb-3 text-center opacity-70"
        style={{ fontFamily: theme.bodyFont }}
      >
        Choose Your Learning Mode
      </p>
      
      <div className="flex gap-3 justify-center flex-wrap">
        {Object.entries(MODE_CONFIG).map(([key, config]) => {
          const Icon = config.icon;
          const isActive = mode === key;
          
          return (
            <button
              key={key}
              onClick={() => switchMode(key)}
              disabled={isTransitioning}
              className={`
                group relative overflow-hidden
                px-5 py-3 flex flex-col items-center gap-1
                transition-all duration-300
                ${isTransitioning ? 'cursor-wait animate-pulse' : 'cursor-pointer'}
              `}
              style={{
                backgroundColor: isActive ? theme.primary : theme.cardBg,
                borderRadius: theme.borderRadius,
                border: `2px solid ${isActive ? theme.primary : theme.secondary}`,
                color: isActive ? (key === 'professionals' ? theme.foreground : '#fff') : theme.foreground,
                boxShadow: isActive ? `0 4px 20px ${theme.primary}40` : 'none',
                transform: isActive ? 'scale(1.05)' : 'scale(1)'
              }}
              data-testid={`mode-${key}-btn`}
            >
              {/* Animated background gradient on hover */}
              <div 
                className={`
                  absolute inset-0 bg-gradient-to-r ${config.gradient}
                  opacity-0 group-hover:opacity-20 transition-opacity duration-300
                `}
              />
              
              <Icon 
                size={24} 
                strokeWidth={theme.iconStroke}
                className="relative z-10"
              />
              <span 
                className="font-semibold relative z-10"
                style={{ fontFamily: theme.headingFont }}
              >
                {config.label}
              </span>
              <span 
                className="text-xs opacity-70 relative z-10"
                style={{ fontFamily: theme.bodyFont }}
              >
                {config.description}
              </span>
              
              {/* Active indicator */}
              {isActive && (
                <div 
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
