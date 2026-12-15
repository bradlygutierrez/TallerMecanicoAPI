import { useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { obtenerSesion } from './api'
import Footer from './Footer'

function Icono({ d }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  )
}

export default function Menu({ children }) {
  const navegar = useNavigate()
  const sesion = obtenerSesion()
  const [oscuro, setOscuro] = useState(() => document.documentElement.dataset.bsTheme === 'dark')

  function cambiarTema() {
    const tema = oscuro ? 'light' : 'dark'
    document.documentElement.dataset.bsTheme = tema
    localStorage.setItem('tema', tema)
    setOscuro(!oscuro)
  }
  if (!sesion) return <Navigate to="/login" replace />
  const admin = sesion.rol === 'Administrador'
  const puedeVer = (pantalla) => admin || sesion.pantallas?.includes(pantalla)

  function salir() {
    localStorage.removeItem('sesion')
    navegar('/login')
  }

  return (
    <div className="app">
      <aside className="lateral">
        <strong className="logo"><img src="/engrane.svg" alt="" />Taller Mecánico</strong>
        <nav>
          {admin && <NavLink to="/" end><Icono d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />Dashboard</NavLink>}
          {puedeVer('catalogos') && <NavLink to="/catalogos"><Icono d="M4 6h16M4 12h16M4 18h16" />Catálogos</NavLink>}
          {puedeVer('clientes') && <NavLink to="/clientes"><Icono d="M9 11a4 4 0 100-8 4 4 0 000 8zM2 20c1-4 3-6 7-6s6 2 7 6M16 3a4 4 0 010 8M18 14c2 1 3 3 4 6" />Clientes</NavLink>}
          {puedeVer('vehiculos') && <NavLink to="/vehiculos"><Icono d="M5 11l1.5-4h11L19 11M3 11h18l1 3v5h-2v-2H4v2H2v-5l1-3zM6 14h.01M18 14h.01" />Vehículos</NavLink>}
          {puedeVer('ordenes') && <NavLink to="/ordenes" end><Icono d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />Órdenes</NavLink>}
          {admin && <NavLink to="/ordenes/nueva"><Icono d="M12 5v14M5 12h14" />Agregar orden</NavLink>}
          <NavLink to="/seguimiento"><Icono d="M3 12a9 9 0 1018 0 9 9 0 00-18 0zm9-5v5l3 2" />Seguimiento</NavLink>
          {admin && <NavLink to="/usuarios"><Icono d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c1-4 4-6 8-6s7 2 8 6" />Usuarios</NavLink>}
        </nav>
        <button className="salir" onClick={cambiarTema}>
          <Icono d={oscuro ? 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19' : 'M21 13A9 9 0 1111 3a7 7 0 0010 10z'} />
          {oscuro ? 'Modo claro' : 'Modo oscuro'}
        </button>
        <button className="salir" onClick={salir}><Icono d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />Cerrar sesión</button>
      </aside>
      <main className="panel">
        <div className="contenido">
          <div className="saludo">
            <span className="avatar">{sesion.nombreUsuario[0].toUpperCase()}</span>
            <div>Bienvenido, <b>{sesion.nombreUsuario}</b><small>{sesion.rol}</small></div>
          </div>
          {children ?? <Outlet />}
        </div>
        <Footer />
      </main>
    </div>
  )
}
