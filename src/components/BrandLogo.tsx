import { Infinity, Sparkles } from 'lucide-react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'purple' | 'white' | 'dark';
  showText?: boolean;
  textClassName?: string;
  subtitle?: string;
}

export default function BrandLogo({
  className = '',
  size = 'md',
  variant = 'purple',
  showText = true,
  textClassName = '',
  subtitle = 'Accessible Education',
}: BrandLogoProps) {
  const iconDimensions = {
    sm: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4', text: 'text-sm', sub: 'text-[10px]' },
    md: { box: 'w-9 h-9 rounded-xl', icon: 'w-5 h-5', text: 'text-base', sub: 'text-[11px]' },
    lg: { box: 'w-11 h-11 rounded-2xl', icon: 'w-6 h-6', text: 'text-xl', sub: 'text-xs' },
  }[size];

  const variantStyles = {
    purple: {
      box: 'bg-gradient-to-tr from-purple-700 via-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-500/20 border border-purple-400/30',
      title: 'text-text',
      sub: 'text-text-light',
    },
    white: {
      box: 'bg-white/15 backdrop-blur-sm text-white border border-white/25 shadow-xs',
      title: 'text-white',
      sub: 'text-purple-200',
    },
    dark: {
      box: 'bg-purple-950 text-purple-200 border border-purple-800 shadow-md',
      title: 'text-white',
      sub: 'text-purple-300',
    },
  }[variant];

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* The Limitless / Neurodiversity Infinity Emblem */}
      <div
        className={`${iconDimensions.box} ${variantStyles.box} flex items-center justify-center flex-shrink-0 transition-transform hover:scale-105 relative group`}
        title="Beyond Limits: Universal Accessible Education (Limitless Potential)"
      >
        <Infinity className={`${iconDimensions.icon} stroke-[2.35]`} aria-hidden="true" />
        <Sparkles className="w-2.5 h-2.5 text-amber-300 absolute -top-1 -right-1 opacity-90" aria-hidden="true" />
      </div>

      {showText && (
        <div className="leading-none text-left">
          <span
            className={`font-bold tracking-tight block ${iconDimensions.text} ${
              textClassName || variantStyles.title
            }`}
          >
            Beyond Limits
          </span>
          {subtitle && (
            <span className={`block font-medium mt-0.5 ${iconDimensions.sub} ${variantStyles.sub}`}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

