import styles from './Input.module.css'

/**
 * Input Component
 * 
 * A form input with support for different types and states.
 * 
 * @example
 * <Input
 *   type="email"
 *   label="Email"
 *   placeholder="Enter your email"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 * />
 * 
 * @example
 * <Input
 *   type="password"
 *   label="Password"
 *   error="Password is required"
 *   value={password}
 *   onChange={(e) => setPassword(e.target.value)}
 * />
 */

/**
 * @typedef {'text' | 'email' | 'password' | 'number'} InputType
 * 
 * @typedef {Object} InputProps
 * @property {InputType} [type='text'] - Input type
 * @property {string} [label] - Input label
 * @property {string} [placeholder] - Placeholder text
 * @property {string} value - Input value
 * @property {(e: React.ChangeEvent<HTMLInputElement>) => void} onChange - Change handler
 * @property {string} [error] - Error message
 * @property {boolean} [disabled=false] - Disabled state
 */

/**
 * @param {InputProps} props
 */
export function Input({
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  error,
  disabled = false,
}) {
  const inputClassName = `${styles.input} ${error ? styles.error : ''} ${
    disabled ? styles.disabled : ''
  }`

  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}
      <input
        type={type}
        className={inputClassName}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
      {error && <p className={styles.errorMessage}>{error}</p>}
    </div>
  )
}
