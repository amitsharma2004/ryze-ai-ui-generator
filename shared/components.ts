/**
 * COMPONENT WHITELIST
 * This is the ONLY list of allowed UI components in the application.
 * No new components can be added without updating this whitelist.
 */

export const COMPONENT_WHITELIST = [
  'Button',
  'Card',
  'CardHeader',
  'CardContent',
  'CardFooter',
  'Input',
  'Table',
  'TableHead',
  'TableBody',
  'TableRow',
  'TableCell',
  'Modal',
  'Sidebar',
  'Navbar',
  'Chart',
] as const

export type AllowedComponent = typeof COMPONENT_WHITELIST[number]

/**
 * Design tokens - LOCKED and cannot be modified
 */
export const DESIGN_TOKENS = {
  colors: {
    primary: '#3b82f6',
    primaryHover: '#2563eb',
    secondary: '#6b7280',
    secondaryHover: '#4b5563',
    danger: '#ef4444',
    dangerHover: '#dc2626',
    ghost: 'transparent',
    ghostHover: '#f3f4f6',
    border: '#e5e7eb',
    error: '#ef4444',
    disabled: '#d1d5db',
    text: '#111827',
    textLight: '#6b7280',
    background: '#ffffff',
    backgroundAlt: '#f9fafb',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  fontSize: {
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  },
} as const
