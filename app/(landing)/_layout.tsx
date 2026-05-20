import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

export default function LandingLayout() {
  // Inject global CSS animations and fonts for web
  useEffect(() => {
    if (Platform.OS === 'web') {
      // Load Google Fonts
      const link = document.createElement('link');
      link.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500;600;700&display=swap';
      link.rel = 'stylesheet';
      document.head.appendChild(link);

      const style = document.createElement('style');
      style.textContent = `
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        html {
          scroll-behavior: smooth;
        }
        body {
          font-family: 'DM Sans', system-ui, sans-serif;
          background: #07101F;
          color: #DDE6F5;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          overflow-x: hidden;
        }
        
        @keyframes scrollLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        
        @keyframes orbFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(28px, -22px) scale(1.05); }
          66% { transform: translate(-18px, 32px) scale(0.95); }
        }

        @keyframes bannerShimmer {
          0% { background-position: 0%; }
          100% { background-position: 200%; }
        }
        
        .testi-track:hover {
          animation-play-state: paused !important;
        }

        /* Hover effects for web */
        .nav-link:hover {
          color: #fff !important;
          background: rgba(255,255,255,0.05) !important;
          transform: translateY(-1px);
        }
        
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%) scaleX(0);
          width: 16px;
          height: 2px;
          border-radius: 1px;
          background: #C9A227;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .nav-link:hover::after {
          transform: translateX(-50%) scaleX(1);
        }
        
        .cta-btn:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 8px 28px rgba(201,162,39,0.4) !important;
        }
        
        .logo-icon:hover {
          transform: scale(1.06);
          box-shadow: 0 8px 24px rgba(201,162,39,0.3) !important;
        }
        
        .service-card:hover {
          border-color: rgba(201,162,39,0.2) !important;
          background: rgba(201,162,39,0.03) !important;
          transform: translateY(-5px) !important;
        }

        .job-card:hover {
          border-color: rgba(201,162,39,0.22) !important;
          transform: translateY(-4px) !important;
        }

        .course-card:hover {
          border-color: rgba(201,162,39,0.2) !important;
          transform: translateY(-5px) !important;
        }

        .btn-primary:hover {
          transform: translateY(-2px) !important;
        }

        .btn-secondary:hover {
          border-color: rgba(201,162,39,0.4) !important;
          color: #C9A227 !important;
          background: rgba(201,162,39,0.05) !important;
        }

        /* ==========================================
           FULL RESPONSIVE LAYOUT SYSTEM
           Auto-applies to all components
           ========================================== */
        
        /* Mobile (< 640px) */
        @media (max-width: 639px) {
          .container,
          [class*="container"] {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
          
          [class*="grid"],
          [class*="row"] {
            flex-direction: column !important;
          }
          
          h1, [class*="title"] {
            font-size: 28px !important;
            line-height: 36px !important;
          }
          
          h2, [class*="heading"] {
            font-size: 24px !important;
          }
          
          p, [class*="text"], [class*="desc"] {
            font-size: 14px !important;
          }
        }

        /* Tablet (640px - 767px) */
        @media (min-width: 640px) and (max-width: 767px) {
          .container,
          [class*="container"] {
            padding-left: 24px !important;
            padding-right: 24px !important;
          }
          
          h1, [class*="title"] {
            font-size: 36px !important;
            line-height: 44px !important;
          }
        }

        /* Large Tablet (768px - 1023px) */
        @media (min-width: 768px) and (max-width: 1023px) {
          .container,
          [class*="container"] {
            padding-left: 40px !important;
            padding-right: 40px !important;
            max-width: 100% !important;
          }
          
          h1, [class*="title"] {
            font-size: 42px !important;
            line-height: 52px !important;
          }
        }

        /* Laptop (1024px - 1279px) */
        @media (min-width: 1024px) and (max-width: 1279px) {
          .container,
          [class*="container"] {
            padding-left: 56px !important;
            padding-right: 56px !important;
            max-width: 1200px !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }
        }

        /* Desktop (1280px - 1535px) */
        @media (min-width: 1280px) and (max-width: 1535px) {
          .container,
          [class*="container"] {
            padding-left: 72px !important;
            padding-right: 72px !important;
            max-width: 1280px !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }
        }

        /* Large Desktop (≥ 1536px) */
        @media (min-width: 1536px) {
          .container,
          [class*="container"] {
            padding-left: 88px !important;
            padding-right: 88px !important;
            max-width: 1400px !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }
          
          h1, [class*="title"] {
            font-size: 58px !important;
            line-height: 68px !important;
          }
        }

        /* Universal grid responsiveness */
        @media (max-width: 767px) {
          [class*="grid"],
          [class*="cards"],
          [class*="columns"] {
            grid-template-columns: 1fr !important;
          }
        }

        @media (min-width: 768px) and (max-width: 1023px) {
          [class*="grid"],
          [class*="cards"],
          [class*="columns"] {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

        @media (min-width: 1024px) {
          [class*="grid"],
          [class*="cards"],
          [class*="columns"] {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }

        /* Smooth transitions for all interactive elements */
        button,
        [class*="btn"],
        [class*="card"],
        [class*="link"] {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
      `;
      document.head.appendChild(style);
      
      return () => {
        document.head.removeChild(link);
        document.head.removeChild(style);
      };
    }
  }, []);

  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
      </Stack>
    </ThemeProvider>
  );
}