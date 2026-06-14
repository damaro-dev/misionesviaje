import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          MisionesViaje
        </Link>
        {user ? (
          <button className="link-button" onClick={handleSignOut}>
            Salir
          </button>
        ) : (
          <div className="topbar-auth">
            <Link to="/login" className="link-button">
              Ingresar
            </Link>
            <Link to="/registro" className="btn btn-primary btn-small">
              Registrarse
            </Link>
          </div>
        )}
      </header>

      <nav className="bottom-nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
        >
          <span className="icon" aria-hidden="true">
            🏠
          </span>
          <span>Inicio</span>
        </NavLink>
        <NavLink
          to="/viajes"
          className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
        >
          <span className="icon" aria-hidden="true">
            🔎
          </span>
          <span>Buscar</span>
        </NavLink>
        <NavLink
          to="/publicar"
          className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
        >
          <span className="icon" aria-hidden="true">
            🚗
          </span>
          <span>Publicar</span>
        </NavLink>
        <NavLink
          to="/mis-viajes"
          className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
        >
          <span className="icon" aria-hidden="true">
            🧳
          </span>
          <span>Mis viajes</span>
        </NavLink>
      </nav>
    </>
  )
}
