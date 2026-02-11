/**
 * UI Component Library - Type Definitions
 * 
 * LOCKED TYPE INTERFACES - DO NOT MODIFY
 * These types define the ONLY allowed props for each component.
 * No extensions, no additional props, no prop spreading.
 */

// Button Types
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ButtonType = 'button' | 'submit' | 'reset'

export interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  type?: ButtonType
  onClick?: () => void
  children: React.ReactNode
}

// Card Types
export interface CardProps {
  children: React.ReactNode
}

export interface CardHeaderProps {
  title: string
}

export interface CardContentProps {
  children: React.ReactNode
}

export interface CardFooterProps {
  children: React.ReactNode
}

// Input Types
export type InputType = 'text' | 'email' | 'password' | 'number'

export interface InputProps {
  type?: InputType
  label?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: string
  disabled?: boolean
}

// Table Types
export interface TableProps {
  children: React.ReactNode
}

export interface TableHeadProps {
  children: React.ReactNode
}

export interface TableBodyProps {
  children: React.ReactNode
}

export interface TableRowProps {
  children: React.ReactNode
}

export interface TableCellProps {
  children: React.ReactNode
}

// Modal Types
export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
}

// Sidebar Types
export interface SidebarItem {
  id: string
  label: string
  icon: string
  active: boolean
}

export interface SidebarProps {
  logo: string
  items: SidebarItem[]
  onItemClick: (id: string) => void
}

// Navbar Types
export interface NavLink {
  id: string
  label: string
  active: boolean
}

export interface User {
  name: string
  avatar: string
}

export interface NavbarProps {
  logo: string
  links: NavLink[]
  user: User
  onLinkClick: (id: string) => void
  onUserMenuClick: (action: string) => void
}

// Chart Types
export type ChartType = 'bar' | 'line'

export interface ChartDataPoint {
  label: string
  value: number
}

export interface ChartProps {
  type: ChartType
  data: ChartDataPoint[]
  title?: string
}
