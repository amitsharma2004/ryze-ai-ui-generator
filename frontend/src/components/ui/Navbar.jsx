import { useState } from 'react'
import styles from './Navbar.module.css'

/**
 * Navbar Component
 * 
 * A navigation bar with logo, links, and user menu.
 * 
 * @example
 * <Navbar
 *   logo="MyApp"
 *   links={[
 *     { id: 'home', label: 'Home', active: true },
 *     { id: 'about', label: 'About', active: false },
 *   ]}
 *   user={{ name: 'John Doe', avatar: 'JD' }}
 *   onLinkClick={(id) => console.log('Link clicked:', id)}
 *   onUserMenuClick={(action) => console.log('User action:', action)}
 * />
 */

/**
 * @typedef {Object} NavLink
 * @property {string} id - Link identifier
 * @property {string} label - Link text
 * @property {boolean} active - Whether link is active
 */

/**
 * @typedef {Object} User
 * @property {string} name - User name
 * @property {string} avatar - User avatar (initials or emoji)
 */

/**
 * @typedef {Object} NavbarProps
 * @property {string} logo - Logo text
 * @property {NavLink[]} links - Navigation links
 * @property {User} user - User information
 * @property {(id: string) => void} onLinkClick - Link click handler
 * @property {(action: string) => void} onUserMenuClick - User menu action handler
 */

/**
 * @param {NavbarProps} props
 */
export function Navbar({ logo, links, user, onLinkClick, onUserMenuClick }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <nav className={styles.navbar}>
      <div className={styles.left}>
        <div className={styles.logo}>{logo}</div>
        <div className={styles.links}>
          {links.map((link) => (
            <button
              key={link.id}
              className={`${styles.link} ${link.active ? styles.active : ''}`}
              onClick={() => onLinkClick(link.id)}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.right}>
        <div className={styles.userMenu}>
          <button
            className={styles.userButton}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className={styles.avatar}>{user.avatar}</div>
            <span className={styles.userName}>{user.name}</span>
          </button>
          {isMenuOpen && (
            <div className={styles.dropdown}>
              <button
                className={styles.dropdownItem}
                onClick={() => {
                  onUserMenuClick('profile')
                  setIsMenuOpen(false)
                }}
              >
                Profile
              </button>
              <button
                className={styles.dropdownItem}
                onClick={() => {
                  onUserMenuClick('settings')
                  setIsMenuOpen(false)
                }}
              >
                Settings
              </button>
              <button
                className={styles.dropdownItem}
                onClick={() => {
                  onUserMenuClick('logout')
                  setIsMenuOpen(false)
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
