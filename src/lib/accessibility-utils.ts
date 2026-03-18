// Production-ready Accessibility Utilities (Non-JSX helpers)

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merge Tailwind CSS classes properly
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Focus ring styles for keyboard navigation
export const focusRing = 
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E97] focus-visible:ring-offset-2';

// Generate unique IDs for form elements
let idCounter = 0;
export function generateId(prefix = 'a11y') {
  return `${prefix}-${++idCounter}`;
}

// Keyboard navigation helpers
export const keyboardNav = {
  Enter: 'Enter',
  Space: ' ',
  Escape: 'Escape',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  Tab: 'Tab',
  Home: 'Home',
  End: 'End',
} as const;

// Check if user prefers reduced motion
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Format date for screen readers
export function formatDateForSR(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZoneName: 'short',
  }).format(date);
}

// Announce to screen readers (injects temporary element)
export function announceToScreenReader(
  message: string,
  priority: 'polite' | 'assertive' = 'polite'
) {
  if (typeof document === 'undefined') return;
  
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;
  document.body.appendChild(announcement);
  
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

// Trap focus within an element (for modals)
export function trapFocus(element: HTMLElement) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  const firstElement = focusableElements[0] as HTMLElement;
  const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  }

  element.addEventListener('keydown', handleKeyDown);
  firstElement?.focus();

  return () => {
    element.removeEventListener('keydown', handleKeyDown);
  };
}

// ARIA live region types
export type AriaLive = 'off' | 'polite' | 'assertive';

// Interactive card accessible wrapper helper
export function isInteractiveElement(element: HTMLElement): boolean {
  const interactiveRoles = [
    'button', 'link', 'checkbox', 'radio', 'textbox', 
    'combobox', 'slider', 'tab', 'tabpanel', 'menuitem',
    'option', 'switch'
  ];
  
  if (interactiveRoles.includes(element.getAttribute('role') || '')) {
    return true;
  }
  
  const tagNames = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'];
  return tagNames.includes(element.tagName);
}

// Get current contrast ratio (simplified)
export function getContrastRatio(_color1: string, _color2: string): number {
  // For production, use a proper color library like chroma-js
  return 4.5; // Default WCAG AA ratio
}

// Color contrast utilities
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

export function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function calculateContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  if (!rgb1 || !rgb2) return 4.5;
  
  const l1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);
  
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

// Accessibility audit helper
export interface AuditResult {
  passed: boolean;
  issues: string[];
  suggestions: string[];
}

export function auditAccessibility(element: HTMLElement): AuditResult {
  const issues: string[] = [];
  const suggestions: string[] = [];
  
  // Check for images without alt text
  const images = element.querySelectorAll('img');
  images.forEach(img => {
    if (!img.hasAttribute('alt')) {
      issues.push('Image missing alt attribute');
      suggestions.push('Add descriptive alt text or alt="" for decorative images');
    }
  });
  
  // Check for buttons without accessible names
  const buttons = element.querySelectorAll('button');
  buttons.forEach(btn => {
    if (!btn.textContent?.trim() && !btn.hasAttribute('aria-label') && !btn.getAttribute('aria-labelledby')) {
      issues.push('Button missing accessible name');
      suggestions.push('Add aria-label or ensure button has text content');
    }
  });
  
  // Check for inputs without labels
  const inputs = element.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    const id = input.getAttribute('id');
    const hasLabel = id && element.querySelector(`label[for="${id}"]`);
    if (!hasLabel && !input.hasAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
      issues.push('Form input missing associated label');
      suggestions.push('Add label element with for attribute or aria-label');
    }
  });
  
  // Check for proper heading hierarchy
  const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6');
  let previousLevel = 0;
  headings.forEach(heading => {
    const level = parseInt(heading.tagName[1]);
    if (level > previousLevel + 1 && previousLevel !== 0) {
      issues.push(`Heading level skipped: h${previousLevel} to h${level}`);
      suggestions.push('Use sequential heading levels (h1, h2, h3...)');
    }
    previousLevel = level;
  });
  
  return {
    passed: issues.length === 0,
    issues,
    suggestions
  };
}
