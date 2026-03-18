// Production-ready Loading State Components

import React, { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

// Full Page Loading Spinner
export function FullPageLoader({ 
  message = 'Loading...',
  overlay = false 
}: { 
  message?: string;
  overlay?: boolean;
}) {
  return (
    <div 
      className={`flex flex-col items-center justify-center gap-4 ${
        overlay ? 'fixed inset-0 bg-white/80 z-50' : 'min-h-screen'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="relative">
        <div className="w-16 h-16 border-4 border-[#FF2E97]/20 rounded-full animate-ping" />
        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-[#FF2E97] rounded-full animate-spin" />
      </div>
      <p className="text-[#1a1a2e] font-semibold animate-pulse">{message}</p>
      <span className="sr-only">{message}</span>
    </div>
  );
}

// Inline Loading Spinner
export function LoadingSpinner({ 
  size = 'md', 
  className = '' 
}: { 
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div 
      className={`inline-block ${sizeClasses[size]} border-[#FF2E97]/20 border-t-[#FF2E97] rounded-full animate-spin ${className}`}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}

// Skeleton Loader
export function Skeleton({ 
  className = '',
  variant = 'text'
}: { 
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
}) {
  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  return (
    <div 
      className={`bg-gray-200 animate-pulse ${variantClasses[variant]} ${className}`}
      aria-hidden="true"
    />
  );
}

// Card Skeleton
export function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] p-6">
      <div className="flex items-center gap-4 mb-4">
        <Skeleton variant="circular" className="w-12 h-12" />
        <div className="flex-1">
          <Skeleton className="h-4 w-3/4 mb-2" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-3 w-full mb-2" />
      <Skeleton className="h-3 w-5/6" />
      <div className="flex gap-2 mt-4">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  );
}

// List Skeleton
export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

// Button with Loading State
interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading: boolean;
  children: ReactNode;
  loaderText?: string;
}

export function LoadingButton({
  loading,
  children,
  loaderText = 'Loading...',
  disabled,
  className = '',
  ...props
}: LoadingButtonProps) {
  return (
    <button
      disabled={loading || disabled}
      className={`relative ${loading ? 'cursor-not-allowed opacity-70' : ''} ${className}`}
      {...props}
    >
      {loading && (
        <>
          <LoadingSpinner size="sm" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
          <span className="invisible">{children}</span>
        </>
      )}
      {!loading && children}
      {loading && <span className="sr-only">{loaderText}</span>}
    </button>
  );
}

// Inline Loading with Text
export function InlineLoader({ 
  text = 'Loading...',
  showText = true 
}: { 
  text?: string;
  showText?: boolean;
}) {
  return (
    <div className="flex items-center justify-center gap-3 py-4" role="status">
      <LoadingSpinner size="sm" />
      {showText && <span className="text-gray-600 font-medium">{text}</span>}
      <span className="sr-only">{text}</span>
    </div>
  );
}

// Progress Bar with Label
interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning' | 'error';
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = true,
  size = 'md',
  color = 'primary',
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const colorClasses = {
    primary: 'bg-gradient-to-r from-[#FF2E97] to-[#00D4FF]',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  };

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1">
          {label && (
            <span className="text-sm font-medium text-gray-700">{label}</span>
          )}
          {showPercentage && (
            <span className="text-sm font-medium text-gray-700">
              {percentage.toFixed(0)}%
            </span>
          )}
        </div>
      )}
      <div 
        className={`w-full bg-gray-200 rounded-full overflow-hidden ${sizeClasses[size]}`}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || 'Progress'}
      >
        <div 
          className={`h-full ${colorClasses[color]} transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// Pulse Animation for Live Updates
export function LiveIndicator() {
  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
      </span>
      <span className="text-xs font-medium text-gray-600">Live</span>
    </div>
  );
}
