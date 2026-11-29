import React from 'react';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  ring?: boolean;
  status?: 'online' | 'offline' | 'away';
}

const sizeStyles = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
  '2xl': 'w-24 h-24 text-2xl',
};

const statusSizeStyles = {
  xs: 'w-1.5 h-1.5 border',
  sm: 'w-2 h-2 border',
  md: 'w-2.5 h-2.5 border-2',
  lg: 'w-3 h-3 border-2',
  xl: 'w-4 h-4 border-2',
  '2xl': 'w-5 h-5 border-2',
};

const statusColors = {
  online: 'bg-success',
  offline: 'bg-text-muted',
  away: 'bg-warning',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  ring = false,
  status,
  className,
  ...props
}) => {
  return (
    <div className={cn('relative inline-flex shrink-0', className)} {...props}>
      <div
        className={cn(
          'rounded-full flex items-center justify-center overflow-hidden',
          'bg-[#161613] border border-[rgba(245,239,226,0.14)]',
          'font-medium text-[#f5efe2]',
          sizeStyles[size],
          ring && 'ring-1 ring-[rgba(245,239,226,0.28)] ring-offset-2 ring-offset-black'
        )}
      >
        {src ? (
          <img
            src={src}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
              (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : null}
        <span className={cn(src && 'hidden')}>{getInitials(name)}</span>
      </div>
      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-dark-base',
            statusColors[status],
            statusSizeStyles[size]
          )}
        />
      )}
    </div>
  );
};
