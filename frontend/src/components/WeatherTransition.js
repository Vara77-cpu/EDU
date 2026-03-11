import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export function WeatherTransition() {
  const { isTransitioning } = useTheme();
  const [raindrops, setRaindrops] = useState([]);
  const [showLightning, setShowLightning] = useState(false);

  useEffect(() => {
    if (isTransitioning) {
      // Create raindrops
      const drops = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 0.5 + Math.random() * 0.3,
        opacity: 0.3 + Math.random() * 0.7
      }));
      setRaindrops(drops);

      // Trigger lightning flashes
      const lightningTimer1 = setTimeout(() => setShowLightning(true), 300);
      const lightningTimer2 = setTimeout(() => setShowLightning(false), 400);
      const lightningTimer3 = setTimeout(() => setShowLightning(true), 800);
      const lightningTimer4 = setTimeout(() => setShowLightning(false), 900);
      const lightningTimer5 = setTimeout(() => setShowLightning(true), 1200);
      const lightningTimer6 = setTimeout(() => setShowLightning(false), 1350);

      // Play thunder sound
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2MkZeMgHZsa2xzfYaOko6EeHBrbXB4gImOj4uCd3FtbXF5gYiNjoqBdnFsbHB4gIiMjYmAdn');
      audio.volume = 0.3;
      audio.play().catch(() => {});

      return () => {
        clearTimeout(lightningTimer1);
        clearTimeout(lightningTimer2);
        clearTimeout(lightningTimer3);
        clearTimeout(lightningTimer4);
        clearTimeout(lightningTimer5);
        clearTimeout(lightningTimer6);
      };
    } else {
      setRaindrops([]);
      setShowLightning(false);
    }
  }, [isTransitioning]);

  if (!isTransitioning) return null;

  return (
    <div className="weather-overlay" data-testid="weather-transition">
      {/* Lightning flash */}
      <div 
        className={`lightning-flash ${showLightning ? 'active' : ''}`}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'white',
          opacity: showLightning ? 0.8 : 0,
          transition: 'opacity 0.05s ease-out',
          zIndex: 10001,
          pointerEvents: 'none'
        }}
      />
      
      {/* Rain container */}
      <div 
        className="rain-container"
        style={{
          position: 'fixed',
          inset: 0,
          overflow: 'hidden',
          zIndex: 10000,
          pointerEvents: 'none',
          background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 100%)'
        }}
      >
        {raindrops.map(drop => (
          <div
            key={drop.id}
            className="raindrop"
            style={{
              position: 'absolute',
              left: `${drop.left}%`,
              top: '-20px',
              width: '2px',
              height: '20px',
              background: 'linear-gradient(180deg, transparent, rgba(174, 194, 224, 0.8))',
              opacity: drop.opacity,
              animation: `rainFall ${drop.duration}s linear ${drop.delay}s infinite`,
              borderRadius: '0 0 5px 5px'
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes rainFall {
          0% {
            transform: translateY(-20px);
          }
          100% {
            transform: translateY(100vh);
          }
        }
      `}</style>
    </div>
  );
}
