/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./views/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Outfit"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        // Base Backgrounds (Cool Undertones)
        midnight: {
          950: '#030406', // Deepest background - Darker than 900
          900: '#0B0F15', // Main app background / Navbar
          800: '#151B26', // Card surface
          700: '#1E2532', // Hover states
        },
        // Primary Accent (Electric Cyan-Teal)
        cyan: {
          400: '#22D3EE', // Glows
          500: '#06B6D4', // Primary Buttons
          glow: 'rgba(34, 211, 238, 0.5)',
        },
        teal: {
          400: '#2DD4BF', // Success / Flow
          500: '#14B8A6',
        },
        // Secondary Accent (Ultraviolet)
        violet: {
          500: '#8B5CF6',
          600: '#7C3AED',
          900: '#4C1D95',
          glow: 'rgba(139, 92, 246, 0.5)',
        },
        // Alert (Crimson-Coral)
        crimson: {
          400: '#FB7185',
          500: '#F43F5E',
          600: '#E11D48',
          glow: 'rgba(244, 63, 94, 0.5)',
        },
        // Text
        steel: {
          100: '#E2E8F0', // Headings (Blue tint)
          300: '#94A3B8', // Body
          500: '#64748B', // Muted
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -5px rgba(34, 211, 238, 0.3)',
        'glow-violet': '0 0 20px -5px rgba(139, 92, 246, 0.3)',
        'glow-crimson': '0 0 20px -5px rgba(244, 63, 94, 0.3)',
        'inner-light': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass-surface': 'linear-gradient(180deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.6) 100%)',
        // Dashboard: Digital Sensor Grid
        'cyber-grid': "radial-gradient(rgba(34, 211, 238, 0.07) 1px, transparent 1px), radial-gradient(rgba(34, 211, 238, 0.03) 1px, transparent 1px)",
        // Landing: Night City Flow
        'flow-stream': "repeating-linear-gradient(120deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 1px, transparent 1px, transparent 60px), repeating-linear-gradient(60deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 1px, transparent 1px, transparent 60px)",
        // Booking: Subtle Noise Texture
        'noise-subtle': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E\")"
      },
      animation: {
        'blob': 'blob 10s infinite',
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'drift': 'drift 20s linear infinite',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        drift: {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '100% 100%' },
        }
      },
    },
  },
  plugins: [],
}