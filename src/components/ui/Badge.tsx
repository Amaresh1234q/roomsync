import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'gold' | 'success' | 'error' | 'warning' | 'info';
  size?: 'sm' | 'md';
}

const variantStyles = {
  default: 'bg-[#141412] text-text-secondary border border-[rgba(245,239,226,0.12)]',
  gold: 'bg-[rgba(245,239,226,0.07)] text-[#f5efe2] border border-[rgba(245,239,226,0.22)]',
  success: 'bg-success/10 text-success border border-success/25',
  error: 'bg-error/10 text-error border border-error/25',
  warning: 'bg-warning/10 text-warning border border-warning/25',
  info: 'bg-info/10 text-info border border-info/25',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  className,
  children,
  ...props
}) => (
  <span
    className={cn(
      'inline-flex items-center font-medium rounded-full',
      variantStyles[variant],
      sizeStyles[size],
      className
    )}
    {...props}
  >
    {children}
  </span>
);

// Notification Dot
interface NotificationDotProps {
  count?: number;
  className?: string;
}

export const NotificationDot: React.FC<NotificationDotProps> = ({ count, className }) => (
  <span
    className={cn(
      'absolute -top-1 -right-1 flex items-center justify-center',
      'min-w-[18px] h-[18px] rounded-full bg-error text-white text-[10px] font-bold',
      'animate-scale-in',
      className
    )}
  >
    {count && count > 0 ? (count > 99 ? '99+' : count) : ''}
  </span>
);
