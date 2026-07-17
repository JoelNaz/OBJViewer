import { NavLink } from 'react-router-dom'

const linkStyle = ({ isActive }) => ({
  padding: '6px 14px',
  borderRadius: 6,
  textDecoration: 'none',
  fontSize: 14,
  fontWeight: 500,
  color: isActive ? '#fff' : 'var(--text-dim)',
  background: isActive ? 'var(--accent)' : 'transparent',
})

export default function NavBar() {
  return (
    <header
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '10px 16px',
        background: 'rgba(14,17,22,0.75)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid var(--panel-border)',
      }}
    >
      <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: 0.3 }}>
        OBJ&nbsp;Viewer
      </span>
      <nav style={{ display: 'flex', gap: 8 }}>
        <NavLink to="/" style={linkStyle} end>
          View
        </NavLink>
        <NavLink to="/edit" style={linkStyle}>
          Edit
        </NavLink>
      </nav>
    </header>
  )
}
