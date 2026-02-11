import styles from './Table.module.css'

/**
 * Table Component
 * 
 * A data table with header and body sections.
 * 
 * @example
 * <Table>
 *   <TableHead>
 *     <TableRow>
 *       <TableCell>Name</TableCell>
 *       <TableCell>Email</TableCell>
 *     </TableRow>
 *   </TableHead>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell>John Doe</TableCell>
 *       <TableCell>john@example.com</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 */

/**
 * @typedef {Object} TableProps
 * @property {React.ReactNode} children - Table content
 */

/**
 * @param {TableProps} props
 */
export function Table({ children }) {
  return <table className={styles.table}>{children}</table>
}

/**
 * @typedef {Object} TableHeadProps
 * @property {React.ReactNode} children - Header content
 */

/**
 * @param {TableHeadProps} props
 */
export function TableHead({ children }) {
  return <thead className={styles.thead}>{children}</thead>
}

/**
 * @typedef {Object} TableBodyProps
 * @property {React.ReactNode} children - Body content
 */

/**
 * @param {TableBodyProps} props
 */
export function TableBody({ children }) {
  return <tbody className={styles.tbody}>{children}</tbody>
}

/**
 * @typedef {Object} TableRowProps
 * @property {React.ReactNode} children - Row content
 */

/**
 * @param {TableRowProps} props
 */
export function TableRow({ children }) {
  return <tr className={styles.row}>{children}</tr>
}

/**
 * @typedef {Object} TableCellProps
 * @property {React.ReactNode} children - Cell content
 */

/**
 * @param {TableCellProps} props
 */
export function TableCell({ children }) {
  return <td className={styles.cell}>{children}</td>
}
