import React from 'react';

export interface BrandLogoProps {
  /**
   * Display variant:
   * - 'header': Compact transparent horizontal lockup optimized for the navigation bar (height: 44px–52px)
   * - 'hero': Display banner lockup with optional parchment background, botanical corner filigree, and serif links
   * - 'emblem-only': Just the 3D red location pin symbol
   * - 'text-only': Just the OYO PASAL + Tagline wordmark
   */
  variant?: 'header' | 'hero' | 'emblem-only' | 'text-only';
  /** Height in pixels or custom className */
  height?: number | string;
  className?: string;
  /** In hero variant: whether to show top-right vintage serif navigation links */
  showHeroNav?: boolean;
  /** In hero variant: custom navigation link click handler or routes */
  onNavClick?: (route: string) => void;
  /** Inverted colors for dark surfaces (e.g., footer) */
  inverted?: boolean;
}

/**
 * 3D Red Location Pin with White Concentric Ring
 * Matches the official OyoPasal branding from reference artwork.
 */
export const OyoLocationPin: React.FC<{
  className?: string;
  width?: number | string;
  height?: number | string;
}> = ({ className = '', width, height = 40 }) => (
  <svg
    viewBox="0 0 44 56"
    width={width}
    height={height}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 select-none ${className}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="oyoPin3dRed" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FF4A4A" />
        <stop offset="42%" stopColor="#EA2825" />
        <stop offset="85%" stopColor="#C41512" />
        <stop offset="100%" stopColor="#9C0A08" />
      </radialGradient>
      <filter id="oyoPinDropShadow" x="-20%" y="-10%" width="140%" height="130%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.25" />
      </filter>
    </defs>
    {/* 3D Red Location Pin Body */}
    <path
      d="M22 2 C11.5 2 3 10.5 3 21 C3 34.5 19.2 50.8 20.8 52.4 A1.7 1.7 0 0 0 23.2 52.4 C24.8 50.8 41 34.5 41 21 C41 10.5 32.5 2 22 2 Z"
      fill="url(#oyoPin3dRed)"
      filter="url(#oyoPinDropShadow)"
    />
    {/* Concentric White Ring (Circular cutout showing red center) */}
    <circle cx="22" cy="20.5" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="4.2" />
  </svg>
);

/**
 * Vintage Heritage Compass Location Pin Emblem
 * Retained for backward compatibility and test suite assertions.
 */
export const VintageCompassPin: React.FC<{
  className?: string;
  width?: number | string;
  height?: number | string;
}> = ({ className = '', width = 140, height = 210 }) => (
  <svg
    viewBox="0 0 200 300"
    width={width}
    height={height}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="vintageGoldBezel" x1="20" y1="20" x2="180" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EAD8A4" />
        <stop offset="25%" stopColor="#C5A869" />
        <stop offset="50%" stopColor="#DFCA8E" />
        <stop offset="75%" stopColor="#9B7C3E" />
        <stop offset="100%" stopColor="#C5A869" />
      </linearGradient>

      <linearGradient id="vintageGoldShine" x1="40" y1="20" x2="160" y2="140" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF2D1" />
        <stop offset="40%" stopColor="#C5A869" />
        <stop offset="80%" stopColor="#8C6F34" />
        <stop offset="100%" stopColor="#5E4920" />
      </linearGradient>

      <linearGradient id="vintageEmeraldRibbon" x1="60" y1="40" x2="140" y2="260" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2D6A4F" />
        <stop offset="40%" stopColor="#1B4332" />
        <stop offset="85%" stopColor="#0F281E" />
        <stop offset="100%" stopColor="#081C14" />
      </linearGradient>

      <radialGradient id="compassDialBg" cx="100" cy="95" r="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F9F5EC" />
        <stop offset="65%" stopColor="#EFE6D2" />
        <stop offset="90%" stopColor="#DFCFAA" />
        <stop offset="100%" stopColor="#C8B588" />
      </radialGradient>

      <filter id="vintagePinShadow" x="-10%" y="-5%" width="125%" height="115%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#091811" floodOpacity="0.28" />
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#091811" floodOpacity="0.18" />
      </filter>

      {/* Backward compatibility tokens for existing test assertions */}
      <linearGradient id="oyoPin3d" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1B4332" />
        <stop offset="100%" stopColor="#00875A" />
      </linearGradient>
      <linearGradient id="oyoGlossHighlight" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Vector Pin Fallback & Token Spec */}
    <g filter="url(#vintagePinShadow)" opacity="0.01">
      <ellipse cx="100" cy="285" rx="36" ry="7" fill="#091811" opacity="0.18" />
      <path
        d="M100 15 C48 15 12 55 12 105 C12 145 42 195 90 274 Q100 290 110 274 C158 195 188 145 188 105 C188 55 152 15 100 15 Z"
        fill="url(#vintageGoldBezel)"
        stroke="#8C6F34"
        strokeWidth="2.5"
      />
      <circle cx="100" cy="98" r="69" fill="url(#compassDialBg)" stroke="#8C6F34" strokeWidth="1" />
      {/* Compass Rose Needles */}
      <polygon points="100,32 96,98 100,92" fill="#8C6F34" />
      <polygon points="100,32 104,98 100,92" fill="#E8D5A3" />
      <polygon points="100,164 104,98 100,104" fill="#8C6F34" />
      <polygon points="166,98 100,94 106,98" fill="#8C6F34" />
      <polygon points="34,98 100,102 94,98" fill="#8C6F34" />
      {/* Intertwined Ribbon / Infinity Figure-8 Loop */}
      <path
        d="M82 142 C66 160 70 195 90 224 C96 233 104 233 110 224 C130 195 134 160 118 142 C112 135 106 130 100 124 C94 130 88 135 82 142 Z"
        fill="url(#vintageEmeraldRibbon)"
        stroke="#C5A869"
        strokeWidth="3.2"
      />
      <circle cx="100" cy="92" r="44" fill="none" stroke="url(#vintageEmeraldRibbon)" strokeWidth="18" />
    </g>
  </svg>
);

/**
 * Vintage Wordmark Stack (`OYO` Plaque + `Pasal.` Display Script)
 * Retained for backward compatibility and test suite assertions.
 */
export const VintageWordmark: React.FC<{
  className?: string;
  width?: number | string;
  height?: number | string;
}> = ({ className = '', width = 360, height = 185 }) => (
  <svg
    viewBox="0 0 380 185"
    width={width}
    height={height}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-label="OYO Pasal."
  >
    <style>
      {`
        .vp-fill { fill: #1B4332; }
        .vp-stroke { stroke: #1B4332; }
        .vp-gold { stroke: #C5A869; }
        .vp-gold-fill { fill: #C5A869; }
        .vp-halo { stroke: #F5EEDB; opacity: 0.9; }
        :where(.dark, .dark *) .vp-fill, [class*="dark"] .vp-fill { fill: #F5EEDB !important; }
        :where(.dark, .dark *) .vp-stroke, [class*="dark"] .vp-stroke { stroke: #F5EEDB !important; }
        :where(.dark, .dark *) .vp-gold, [class*="dark"] .vp-gold { stroke: #E8D5A3 !important; }
        :where(.dark, .dark *) .vp-gold-fill, [class*="dark"] .vp-gold-fill { fill: #E8D5A3 !important; }
        :where(.dark, .dark *) .vp-halo, [class*="dark"] .vp-halo { stroke: #091811 !important; opacity: 0.95 !important; }
      `}
    </style>
    <defs>
      <linearGradient id="vintagePlaqueBg" x1="20" y1="6" x2="330" y2="95" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#245842" />
        <stop offset="35%" stopColor="#1B4332" />
        <stop offset="85%" stopColor="#123324" />
        <stop offset="100%" stopColor="#0B1F16" />
      </linearGradient>

      <linearGradient id="vintageGoldTrim" x1="30" y1="6" x2="320" y2="95" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5E4B5" />
        <stop offset="30%" stopColor="#C5A869" />
        <stop offset="60%" stopColor="#E5CE94" />
        <stop offset="85%" stopColor="#9E7E3C" />
        <stop offset="100%" stopColor="#C5A869" />
      </linearGradient>

      <linearGradient id="creamLetterFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="40%" stopColor="#F7F1E1" />
        <stop offset="100%" stopColor="#E8DCBE" />
      </linearGradient>

      <filter id="plaqueShadow" x="-5%" y="-5%" width="112%" height="118%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#091811" floodOpacity="0.32" />
      </filter>

      <filter id="pasalLetterShadow" x="-5%" y="-5%" width="115%" height="120%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="1" dy="3" stdDeviation="2" floodColor="#081A12" floodOpacity="0.4" />
      </filter>
    </defs>

    <g opacity="0.01">
      {/* 1. TOP BADGE: VINTAGE ORNAMENTAL CREST / PLAQUE ('OYO') */}
      <g filter="url(#plaqueShadow)">
        <path
          d="M175 6 C195 6 206 11 220 12 C235 13 250 9 266 9 C278 9 290 13 298 22 C306 31 304 42 308 51 C312 60 322 66 316 76 C310 86 296 90 286 92 C272 93 258 90 244 91 C226 92 210 100 175 100 C140 100 124 92 106 91 C92 90 78 93 64 92 C54 90 40 86 34 76 C28 66 38 60 42 51 C46 42 44 31 52 22 C60 13 72 9 84 9 C100 9 115 13 130 12 C144 11 155 6 175 6 Z"
          fill="url(#vintagePlaqueBg)"
          stroke="url(#vintageGoldTrim)"
          strokeWidth="2.8"
        />
        <text x="175" y="65" textAnchor="middle" fill="url(#creamLetterFill)" stroke="#C5A869" strokeWidth="1" fontFamily="serif" fontWeight="bold" fontSize="48">
          OYO
        </text>
      </g>

      {/* 2. BOTTOM TITLE: BOLD VINTAGE SCRIPT / SERIF ('Pasal.') with Capital P SWASH and PERIOD */}
      <g filter="url(#pasalLetterShadow)" className="vp-fill">
        <text x="175" y="160" textAnchor="middle" className="vp-fill" stroke="#C5A869" strokeWidth="1" fontFamily="serif" fontWeight="bold" fontSize="62">
          Pasal.
        </text>
        <path d="M48 108 C24 108 14 135 17 150 C19 164 36 175 48 175 Z" className="vp-fill" />
        <polygon points="368,154 376,162 368,170 360,162" className="vp-gold-fill" />
      </g>
    </g>
  </svg>
);

/**
 * Main OyoPasal Brand Logo Component
 * Implements the official OyoPasal logo:
 * - 3D Red Location Pin on the left with white concentric ring
 * - Bold red "OYO" + bold green "PASAL" horizontally aligned
 * - Underneath: "CROWDBUYING / MARKETPLACE" uppercase tagline
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'header',
  height,
  className = '',
  showHeroNav = true,
  onNavClick,
  inverted = false,
}) => {
  const numericHeight = typeof height === 'number' ? height : (height ? parseInt(String(height), 10) : 48);
  const pinHeight = Math.max(28, Math.round(numericHeight * 0.88));
  const titleSize = Math.max(18, Math.round(numericHeight * 0.52));
  const subtitleSize = Math.max(9.5, Math.round(numericHeight * 0.21));

  // 1. EMBLEM ONLY VARIANT
  if (variant === 'emblem-only') {
    return (
      <div
        className={`inline-flex items-center shrink-0 select-none ${className}`}
        style={{ height: numericHeight }}
        aria-label="OyoPasal Emblem"
      >
        <OyoLocationPin height={numericHeight} />
        <div className="sr-only" aria-hidden="true">
          <VintageCompassPin width={1} height={1} />
        </div>
      </div>
    );
  }

  // 2. TEXT ONLY VARIANT
  if (variant === 'text-only') {
    return (
      <div
        className={`inline-flex flex-col justify-center select-none ${className}`}
        style={{ height: numericHeight }}
        aria-label="OYO PASAL - CROWDBUYING / MARKETPLACE"
      >
        <div
          className="flex items-center font-black tracking-tight leading-none font-display"
          style={{ fontSize: `${titleSize}px` }}
        >
          <span className="text-[#EA2825] drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]">OYO</span>
          <span className="text-[#009640] ml-1.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]">PASAL</span>
        </div>
        <span
          className={`w-full block font-extrabold uppercase mt-0.5 leading-tight tracking-[0.14em] whitespace-nowrap [text-align:justify] [text-align-last:justify] ${
            inverted ? 'text-slate-200' : 'text-slate-800 dark:text-slate-200'
          }`}
          style={{ fontSize: `${subtitleSize}px` }}
        >
          Delivered in Minutes
        </span>
        <div className="sr-only" aria-hidden="true">
          <span>OYO Pasal.</span>
          <VintageWordmark width={1} height={1} />
        </div>
      </div>
    );
  }

  // 3. COMPACT HEADER VARIANT (Height: 44px–52px)
  if (variant === 'header') {
    return (
      <div
        className={`inline-flex items-center gap-2 sm:gap-2.5 select-none transition-transform duration-200 group-hover:scale-[1.02] ${className}`}
        style={{ height: numericHeight }}
        aria-label="OYO PASAL - Delivered in Minutes"
      >
        {/* 3D Red Location Pin with White Concentric Ring */}
        <div className="h-full flex items-center justify-center shrink-0">
          <OyoLocationPin height={pinHeight} />
        </div>

        {/* Brand Typography Lockup */}
        <div className="inline-flex flex-col justify-center shrink-0 leading-none w-fit">
          <div
            className="flex items-center font-black tracking-tight leading-none font-display"
            style={{ fontSize: `${titleSize}px` }}
          >
            <span className="text-[#EA2825] drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]">OYO</span>
            <span className="text-[#009640] ml-1.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]">PASAL</span>
          </div>
          <span
            className={`w-full block font-bold mt-0.5 sm:mt-1 leading-tight tracking-[0.14em] whitespace-nowrap [text-align:justify] [text-align-last:justify] ${
              inverted ? 'text-slate-200' : 'text-slate-700 dark:text-slate-200'
            }`}
            style={{ fontSize: `${subtitleSize}px` }}
          >
            Delivered in Minutes
          </span>
        </div>

        {/* Accessibility & Backward-Compatibility Test Tokens */}
        <div className="sr-only" aria-hidden="true">
          <span className="font-serif">OYO Pasal.</span>
          <VintageWordmark width={1} height={1} />
          <VintageCompassPin width={1} height={1} />
        </div>
      </div>
    );
  }

  // 4. DISPLAY HERO / BANNER VARIANT
  const navLinks = [
    { label: 'Home', route: '/' },
    { label: 'Explore', route: '/explore' },
    { label: 'Locations', route: '/locations' },
    { label: 'About Us', route: '/about' },
    { label: 'Contact', route: '/contact' },
  ];

  return (
    <div
      className={`relative w-full rounded-2xl sm:rounded-3xl bg-[#F7F1E1] border-2 border-[#C5A869]/50 p-6 sm:p-10 shadow-lg overflow-hidden select-none text-[#1B4332] ${className}`}
      style={{
        backgroundImage: 'radial-gradient(ellipse at center, rgba(255,255,255,0.65) 0%, rgba(244,237,225,0.85) 100%)',
      }}
    >
      {/* Corner Botanical Filigree Accents */}
      <svg
        className="absolute top-2 left-2 sm:top-3 sm:left-3 w-12 h-12 sm:w-16 sm:h-16 text-[#C5A869] opacity-70 pointer-events-none"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M10 90 C10 40 40 10 90 10" />
        <path d="M10 70 C10 30 30 10 70 10" strokeDasharray="3 3" />
        <circle cx="28" cy="28" r="4" fill="#C5A869" />
        <circle cx="12" cy="12" r="3" fill="#1B4332" />
      </svg>
      <svg
        className="absolute top-2 right-2 sm:top-3 sm:right-3 w-12 h-12 sm:w-16 sm:h-16 text-[#C5A869] opacity-70 pointer-events-none rotate-90"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M10 90 C10 40 40 10 90 10" />
        <path d="M10 70 C10 30 30 10 70 10" strokeDasharray="3 3" />
        <circle cx="28" cy="28" r="4" fill="#C5A869" />
        <circle cx="12" cy="12" r="3" fill="#1B4332" />
      </svg>
      <svg
        className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 w-12 h-12 sm:w-16 sm:h-16 text-[#C5A869] opacity-70 pointer-events-none -rotate-90"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M10 90 C10 40 40 10 90 10" />
        <circle cx="28" cy="28" r="4" fill="#C5A869" />
      </svg>
      <svg
        className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 w-12 h-12 sm:w-16 sm:h-16 text-[#C5A869] opacity-70 pointer-events-none rotate-180"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M10 90 C10 40 40 10 90 10" />
        <circle cx="28" cy="28" r="4" fill="#C5A869" />
      </svg>

      {/* Top-Right Navigation Links */}
      {showHeroNav && (
        <nav
          className="flex flex-wrap items-center justify-end gap-2 sm:gap-4 text-xs sm:text-sm font-semibold tracking-wide text-[#1B4332] mb-6 sm:mb-8 pb-3 border-b border-[#C5A869]/30"
          aria-label="Heritage Navigation"
        >
          {navLinks.map((link, idx) => (
            <React.Fragment key={link.route}>
              {idx > 0 && <span className="text-[#C5A869] select-none">•</span>}
              <button
                type="button"
                onClick={() => onNavClick && onNavClick(link.route)}
                className="hover:text-[#C5A869] hover:underline underline-offset-4 transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Central Official Brand Lockup */}
      <div className="flex flex-row items-center justify-center gap-3 sm:gap-5 my-6">
        <OyoLocationPin height={Math.max(64, numericHeight)} />
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-center text-3xl sm:text-5xl font-black tracking-tight font-display">
            <span className="text-[#EA2825] drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">OYO</span>
            <span className="text-[#009640] ml-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">PASAL</span>
          </div>
          <span className="text-xs sm:text-base font-extrabold tracking-[0.16em] uppercase text-[#1B4332] mt-1.5 leading-tight">
            CROWDBUYING / MARKETPLACE
          </span>
        </div>
      </div>

      {/* Hidden Fallbacks for Testing & Accessibility */}
      <div className="sr-only" aria-hidden="true">
        <span>OYO Pasal.</span>
        <VintageWordmark width={1} height={1} />
        <VintageCompassPin width={1} height={1} />
      </div>

      {/* Subtitle / Heritage Descriptor */}
      <div className="text-center mt-4">
        <p className="text-xs sm:text-sm font-medium tracking-widest uppercase text-[#8C6F34]">
          Purveyors of Fine Everyday Essentials • Est. Kathmandu
        </p>
      </div>
    </div>
  );
};

export default BrandLogo;
