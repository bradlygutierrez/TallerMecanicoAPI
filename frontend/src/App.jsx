import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { obtenerSesion } from './api'
import Login from './Login'
import Menu from './Menu'
import Footer from './Footer'
import Dashboard from './Dashboard'
import Catalogos from './Catalogos'
import Usuarios from './Usuarios'
import Clientes from './Clientes'
import Vehiculos from './Vehiculos'
import Ordenes from './Ordenes'
import NuevaOrden from './NuevaOrden'
import Seguimiento from './Seguimiento'
import { PANTALLAS } from './permisos'
import './taller.css'

function SoloAdmin({ children }) {
  return obtenerSesion()?.rol === 'Administrador' ? children : <Navigate to="/" replace />
}

function PermisoPantalla({ pantalla, children }) {
  const sesion = obtenerSesion()
  if (sesion?.rol === 'Administrador' || sesion?.pantallas?.includes(pantalla)) return children
  return (
    <div className="caja mt-4" role="alert">
      No tienes permiso para acceder a esta pantalla. Solicita acceso a un administrador.
    </div>
  )
}

function Inicio() {
  const sesion = obtenerSesion()
  if (sesion?.rol === 'Administrador') return <Dashboard />
  const primeraPantalla = PANTALLAS.find((pantalla) => sesion?.pantallas?.includes(pantalla.id))
  return primeraPantalla
    ? <Navigate to={`/${primeraPantalla.id}`} replace />
    : <div className="caja mt-4" role="status">No tienes pantallas habilitadas. Solicita acceso a un administrador.</div>
}

function RutaSeguimiento() {
  if (obtenerSesion()) {
    return <Menu><Seguimiento /></Menu>
  }

  return (
    <main className="seguimiento-publico">
      <div className="seguimiento-publico-contenido">
        <Link className="seguimiento-publico-marca" to="/login">Taller Mecánico</Link>
        <Seguimiento />
      </div>
      <Footer />
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/seguimiento" element={<RutaSeguimiento />} />
        <Route element={<Menu />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/catalogos" element={<PermisoPantalla pantalla="catalogos"><Catalogos /></PermisoPantalla>} />
          <Route path="/clientes" element={<PermisoPantalla pantalla="clientes"><Clientes /></PermisoPantalla>} />
          <Route path="/vehiculos" element={<PermisoPantalla pantalla="vehiculos"><Vehiculos /></PermisoPantalla>} />
          <Route path="/ordenes" element={<PermisoPantalla pantalla="ordenes"><Ordenes /></PermisoPantalla>} />
          <Route path="/ordenes/nueva" element={<SoloAdmin><NuevaOrden /></SoloAdmin>} />
          <Route path="/usuarios" element={<SoloAdmin><Usuarios /></SoloAdmin>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
