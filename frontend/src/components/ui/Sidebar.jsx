import { useState } from 'react'
import styles from './Sidebar.module.css'

/**
 * Sidebar Component
 * 
 * A collapsible sidebar navigation component.
 * 
 * @example
 * <Sidebar
 *   logo="MyApp"
 *   items={[
 *     { id: 'dashboard', label: 'Dashboard', icon: '📊', active: true },
 *     { id: 'users', label: 'Users', icon: '👥', active: false },
 *     { id: 'settings', label: 'Settings', icon: '⚙️', active: false },
 *   ]}
 *   onItemClick={(id) => console.log('Clicked:', id)}
 * />
 */

/**
 * @typedef {Object} SidebarItem
 * @property {string} id - Unique item identifier
 * @property {string} label - Item label
 * @property {string} icon - Item icon (emoji or text)
 * @property {boolean} active - Whether item is active
 */

/**
 * @typedef {Object} SidebarProps
 * @property {string} logo - Logo text
 * @property {SidebarItem[]} items - Navigation items
 * @property {(id: string) => void} onItemClick - Item click handler
 */

/**
 * @param {SidebarProps} props
 */
export function Sidebar({ logo, items, onItemClick }) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const sidebarClassName = `${styles.sidebar} ${
    isCollapsed ? styles.collapsed : styles.expanded
  }`

  return (
    <aside className={sidebarClassName}>
      <div className={styles.header}>
        {!isCollapsed && <div className={styles.logo}>{logo}</div>}
        <button
          className={styles.toggleButton}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>
      <nav className={styles.nav}>
        {items.map((item) => (
          <button
            key={item.id}
            className={`${styles.navItem} ${item.active ? styles.active : ''}`}
            onClick={() => onItemClick(item.id)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {!isCollapsed && (
              <span className={styles.navLabel}>{item.label}</span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  )
}
