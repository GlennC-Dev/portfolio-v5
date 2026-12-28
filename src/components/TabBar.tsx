import { NavLink, useNavigate } from 'react-router-dom'
import { House, FolderOpen, Phone, Stack, User } from '@/components/slab'

/**
 * The phone navigation: a bottom tab bar with Contact as the raised action
 * in the middle. Five slots for seven routes - Showcase and Testimonials
 * are reached from Home's explore row and from the pages that cite them.
 *
 * The middle slot is a raised button that goes straight to /contact.
 *
 * Only rendered below the shell breakpoint (App decides); from 1100px the
 * profile rail is the navigation.
 */
const TABS = [
  { label: 'Home', to: '/', Icon: House },
  { label: 'Work', to: '/projects', Icon: FolderOpen },
  { label: 'Contact', to: '/contact', Icon: Phone, primary: true },
  { label: 'Skills', to: '/services', Icon: Stack },
  { label: 'About', to: '/about', Icon: User },
] as const

export default function TabBar() {
  const navigate = useNavigate()

  return (
    <nav className="tabbar" aria-label="Primary navigation">
      {TABS.map(({ label, to, Icon, ...rest }) => {
        const primary = 'primary' in rest && rest.primary

        if (primary) {
          return (
            <div key={to} className="tabbar__tab tabbar__tab--primary tabbar__tab--phone">
              <button
                type="button"
                className="tabbar__fab-btn"
                aria-label={label}
                onClick={() => navigate(to)}
              >
                <span className="tabbar__fab">
                  <Icon size={24} weight="bold" aria-hidden="true" />
                </span>
              </button>
            </div>
          )
        }

        return (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="tabbar__tab"
          >
            <Icon size={21} weight="duotone" aria-hidden="true" />
            <span className="tabbar__label">{label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
