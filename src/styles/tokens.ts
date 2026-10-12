/**
 * DeadStock Recovery - Quick-Commerce Design Tokens
 * Incorporates the high-energy Electric Royal Purple & Sky Ice Blue theme
 * referenced from the BrandSurge design system.
 */

export const DESIGN_TOKENS = {
  colors: {
    // Primary Brand - Electric Royal Violet / Purple
    primary: {
      default: '#6d28d9', // Deep energetic purple
      dark: '#4c1d95',    // Top utility bar / deep accents
      deep: '#3b0764',    // Darkest purple
      light: '#ede9fe',   // Soft lilac tint for active pills
      hover: '#7c3aed',   // Vivid purple hover
      text: '#ffffff',
    },
    // Secondary / Background Accent - Ice Sky Blue & Cyan (Hero contrast)
    accent: {
      sky: '#0284c7',
      skyLight: '#e0f2fe',
      ice: '#f0f9ff',
      mint: '#ccfbf1',
    },
    // Urgency Signal Colors (Red, Amber, Green, Flash Orange)
    urgency: {
      criticalRed: '#e11d48',   // Score < 0.2 (< 20% shelf life left)
      criticalBg: '#ffe4e6',
      amberWarning: '#f59e0b',  // Score 0.2 - 0.5 (20% - 50% shelf life)
      amberBg: '#fef3c7',
      safeGreen: '#10b981',     // Score > 0.5 (> 50% shelf life left)
      safeBg: '#d1fae5',
      flashOrange: '#ea580c',   // 19:00 - 20:00 IST Flash discount badge
    },
    // Neutrals & Cards
    neutral: {
      canvas: '#f8fafc',
      card: '#ffffff',
      border: '#e2e8f0',
      textPrimary: '#0f172a',
      textSecondary: '#475569',
      textMuted: '#94a3b8',
    },
  },

  // Layout & Touch Ergonomics
  ergonomics: {
    minTapTargetPx: 44,       // 44px minimum tap target for high-speed thumb shopping
    mobileWidthPx: 390,       // Canonical mobile viewport reference (iPhone 14/15)
    borderRadiusCard: '1rem', // rounded-2xl (16px) for friendly tactile touch
    borderRadiusPill: '9999px',
  },

  // Expiry Urgency Mathematical Thresholds
  expiryThresholds: {
    criticalMax: 0.2, // < 0.2 = Red (<20% shelf life left)
    amberMax: 0.5,    // 0.2 to 0.5 = Amber (20-50% shelf life left)
    safeMin: 0.5,     // > 0.5 = Green (Healthy buffer)
  },

  // Daily Flash Clearance Window (Asia/Kolkata IST)
  flashWindow: {
    startHourIST: 19, // 19:00:00 IST (7:00 PM)
    endHourIST: 20,   // 19:59:59 IST (8:00 PM)
    timezone: 'Asia/Kolkata',
  },
} as const;
