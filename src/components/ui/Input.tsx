import React, { forwardRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, iconPosition = 'left', helperText, className, id, ...props }, ref) => {
    const [focused, setFocused] = useState(false);
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium transition-colors duration-200',
              focused ? 'text-gold-primary' : 'text-text-secondary'
            )}
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && iconPosition === 'left' && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none z-10">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              props.onBlur?.(e);
            }}
            className={cn(
              'w-full bg-[#0c0c0a] border rounded-xl px-4 py-3 text-sm text-[#f5efe2]',
              'placeholder:text-text-muted',
              'transition-colors duration-200 outline-none',
              'focus:bg-[#11110f] focus:border-[rgba(245,239,226,0.45)]',
              'hover:border-[rgba(245,239,226,0.22)]',
              error
                ? 'border-error/60 focus:border-error'
                : 'border-[rgba(245,239,226,0.14)]',
              icon && iconPosition === 'left' && 'pl-10',
              icon && iconPosition === 'right' && 'pr-10',
              className
            )}
            {...props}
          />
          {icon && iconPosition === 'right' && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none">
              {icon}
            </span>
          )}
        </div>
        {error && (
          <p className="text-xs text-error mt-1 animate-slide-down">{error}</p>
        )}
        {helperText && !error && (
          <p className="text-xs text-text-tertiary mt-1">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
