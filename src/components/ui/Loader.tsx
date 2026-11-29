import React from 'react';
import { cn } from '@/lib/utils';

// --- Skeleton Shimmer ---
interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'line' | 'circle' | 'card';
  width?: string;
  height?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'line',
  width,
  height,
  className,
  ...props
}) => (
  <div
    className={cn(
      'bg-gradient-to-r from-dark-card via-dark-elevated to-dark-card',
      'bg-[length:200%_100%] animate-shimmer',
      variant === 'circle' && 'rounded-full',
      variant === 'line' && 'rounded-lg',
      variant === 'card' && 'rounded-2xl',
      className
    )}
    style={{ width, height: height || (variant === 'line' ? '16px' : undefined) }}
    {...props}
  />
);

// --- Cream Minimal Loader ---
export const GoldLoader: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  size = 'md',
  className,
}) => {
  const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div
        className={cn(
          'rounded-full border border-[rgba(245,239,226,0.2)] border-t-[#f5efe2] animate-spin',
          sizeMap[size]
        )}
      />
    </div>
  );
};

// --- Full Page Loader (Fernhollow minimalist pulsing cream dot) ---
export const PageLoader: React.FC = () => (
  <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
    <span className="w-2.5 h-2.5 rounded-full bg-[#f5efe2] animate-pulse" />
    <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[rgba(245,239,226,0.5)] font-medium">
      RoomSync
    </p>
  </div>
);

// --- Skeleton Card ---
export const SkeletonCard: React.FC = () => (
  <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-4">
    <div className="flex items-center gap-3">
      <Skeleton variant="circle" className="w-10 h-10" />
      <div className="space-y-2 flex-1">
        <Skeleton width="60%" />
        <Skeleton width="40%" height="12px" />
      </div>
    </div>
    <Skeleton width="100%" height="12px" />
    <Skeleton width="80%" height="12px" />
    <div className="flex gap-2 pt-2">
      <Skeleton width="60px" height="24px" className="rounded-full" />
      <Skeleton width="60px" height="24px" className="rounded-full" />
    </div>
  </div>
);
