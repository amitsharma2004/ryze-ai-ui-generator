/**
 * Component Templates
 * 
 * Base templates for layouts and component composition patterns.
 * These templates ensure consistent code generation.
 */

import { LayoutType } from '../agents/planner.js'

// ============================================================================
// LAYOUT TEMPLATES
// ============================================================================

export const LAYOUT_TEMPLATES: Record<LayoutType, string> = {
  'single-column': `
export function GeneratedComponent() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      {/* COMPONENTS_PLACEHOLDER */}
    </div>
  )
}`,

  'sidebar-layout': `
export function GeneratedComponent() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* SIDEBAR_PLACEHOLDER */}
      <main style={{ flex: 1, padding: '2rem' }}>
        {/* COMPONENTS_PLACEHOLDER */}
      </main>
    </div>
  )
}`,

  'dashboard-grid': `
export function GeneratedComponent() {
  return (
    <div>
      {/* NAVBAR_PLACEHOLDER */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
        padding: '2rem'
      }}>
        {/* COMPONENTS_PLACEHOLDER */}
      </div>
    </div>
  )
}`,

  'split-pane': `
export function GeneratedComponent() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', padding: '2rem' }}>
      <div>
        {/* LEFT_PANE_PLACEHOLDER */}
      </div>
      <div>
        {/* RIGHT_PANE_PLACEHOLDER */}
      </div>
    </div>
  )
}`,
}

// ============================================================================
// COMPONENT PATTERNS
// ============================================================================

export interface ComponentPattern {
  wrapper?: string
  template: string
}

export const COMPONENT_PATTERNS: Record<string, ComponentPattern> = {
  Button: {
    template: '<Button variant="{variant}" size="{size}" onClick={handleClick}>{children}</Button>',
  },

  Card: {
    template: '<Card>{children}</Card>',
  },

  CardHeader: {
    template: '<CardHeader title="{title}" />',
  },

  CardContent: {
    template: '<CardContent>{children}</CardContent>',
  },

  CardFooter: {
    template: '<CardFooter>{children}</CardFooter>',
  },

  Input: {
    template: `<Input
  type="{type}"
  label="{label}"
  placeholder="{placeholder}"
  value={value}
  onChange={handleChange}
  error={error}
  disabled={disabled}
/>`,
  },

  Table: {
    template: '<Table>{children}</Table>',
  },

  TableHead: {
    template: '<TableHead>{children}</TableHead>',
  },

  TableBody: {
    template: '<TableBody>{children}</TableBody>',
  },

  TableRow: {
    template: '<TableRow>{children}</TableRow>',
  },

  TableCell: {
    template: '<TableCell>{children}</TableCell>',
  },

  Modal: {
    template: `<Modal
  isOpen={isOpen}
  onClose={handleClose}
  title="{title}"
  footer={footer}
>
  {children}
</Modal>`,
  },

  Sidebar: {
    template: `<Sidebar
  logo="{logo}"
  items={items}
  onItemClick={handleItemClick}
/>`,
  },

  Navbar: {
    template: `<Navbar
  logo="{logo}"
  links={links}
  user={user}
  onLinkClick={handleLinkClick}
  onUserMenuClick={handleUserMenuClick}
/>`,
  },

  Chart: {
    template: `<Chart
  type="{type}"
  data={data}
  title="{title}"
/>`,
  },
}

// ============================================================================
// STATE MANAGEMENT TEMPLATES
// ============================================================================

export const STATE_TEMPLATES = {
  useState: "const [{stateName}, set{StateNameCapitalized}] = useState({initialValue})",
  
  inputState: `const [value, setValue] = useState('')
  
  const handleChange = (e) => {
    setValue(e.target.value)
  }`,

  modalState: `const [isOpen, setIsOpen] = useState(false)
  
  const handleClose = () => {
    setIsOpen(false)
  }`,

  sidebarState: `const items = [
    { id: 'home', label: 'Home', icon: '🏠', active: true },
    { id: 'dashboard', label: 'Dashboard', icon: '📊', active: false },
  ]
  
  const handleItemClick = (id) => {
    console.log('Clicked:', id)
  }`,

  navbarState: `const links = [
    { id: 'home', label: 'Home', active: true },
    { id: 'about', label: 'About', active: false },
  ]
  
  const user = { name: 'User', avatar: 'U' }
  
  const handleLinkClick = (id) => {
    console.log('Link clicked:', id)
  }
  
  const handleUserMenuClick = (action) => {
    console.log('User action:', action)
  }`,

  chartState: `const data = [
    { label: 'Jan', value: 30 },
    { label: 'Feb', value: 45 },
    { label: 'Mar', value: 60 },
  ]`,
}

// ============================================================================
// IMPORT TEMPLATES
// ============================================================================

export function generateImports(components: string[]): string {
  const uniqueComponents = [...new Set(components)]
  
  if (uniqueComponents.length === 0) {
    return "import React from 'react'"
  }

  return `import React, { useState } from 'react'
import { ${uniqueComponents.join(', ')} } from '@/components/ui'`
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getRequiredState(componentType: string): string[] {
  const stateMap: Record<string, string[]> = {
    Input: ['inputState'],
    Modal: ['modalState'],
    Sidebar: ['sidebarState'],
    Navbar: ['navbarState'],
    Chart: ['chartState'],
  }

  return stateMap[componentType] || []
}

export function needsEventHandlers(componentType: string): boolean {
  return ['Button', 'Input', 'Modal', 'Sidebar', 'Navbar'].includes(componentType)
}
