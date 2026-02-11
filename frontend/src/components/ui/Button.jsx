import styles from './Button.module.css'

/**
 * Button Component
 * 
 * A fixed button component with predefined variants and sizes.
 * 
 * @example
 * <Button variant="primary" size="md" onClick={handleClick}>
 *   Click me
 * </Button>
 * 
 * @example
 * <Button variant="danger" size="sm" disabled>
 *   Delete
 * </Button>
 */

/**
 * @typedef {'primary' | 'secondary' | 'ghost' | 'danger'} ButtonVariant
 * @typedef {'sm' | 'md' | 'lg'} ButtonSize
 * 
 * @typedef {Object} ButtonProps
 * @property {ButtonVariant} [variant='primary'] - Button style variant
 * @property {ButtonSize} [size='md'] - Button size
 * @property {boolean} [disabled=false] - Disabled state
 * @property {'button' | 'submit' | 'reset'} [type='button'] - Button type
 * @property {() => void} [onClick] - Click handler
 * @property {React.ReactNode} children - Button content
 */

/**
 * @param {ButtonProps} props
 */
export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  type = 'button',
  onClick,
  children,
}) {
  const className = `${styles.button} ${styles[variant]} ${styles[size]}`

  return (
    <button
      type={type}
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
