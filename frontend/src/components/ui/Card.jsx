import styles from './Card.module.css'

/**
 * Card Component
 * 
 * A container component with optional header and footer.
 * 
 * @example
 * <Card>
 *   <CardHeader title="User Profile" />
 *   <CardContent>
 *     <p>User information goes here</p>
 *   </CardContent>
 *   <CardFooter>
 *     <Button>Save</Button>
 *   </CardFooter>
 * </Card>
 */

/**
 * @typedef {Object} CardProps
 * @property {React.ReactNode} children - Card content
 */

/**
 * @param {CardProps} props
 */
export function Card({ children }) {
  return <div className={styles.card}>{children}</div>
}

/**
 * @typedef {Object} CardHeaderProps
 * @property {string} title - Header title text
 */

/**
 * @param {CardHeaderProps} props
 */
export function CardHeader({ title }) {
  return (
    <div className={styles.header}>
      <h3 className={styles.headerTitle}>{title}</h3>
    </div>
  )
}

/**
 * @typedef {Object} CardContentProps
 * @property {React.ReactNode} children - Content
 */

/**
 * @param {CardContentProps} props
 */
export function CardContent({ children }) {
  return <div className={styles.content}>{children}</div>
}

/**
 * @typedef {Object} CardFooterProps
 * @property {React.ReactNode} children - Footer content (typically buttons)
 */

/**
 * @param {CardFooterProps} props
 */
export function CardFooter({ children }) {
  return <div className={styles.footer}>{children}</div>
}
