import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { obtenerSesion } from './api'
import Login from './Login'
import Menu from './Menu'
import Dashboard from './Dashboard'
import Catalogos from './Catalogos'
import Usuarios from './Usuarios'
import Clientes from './Clientes'
import './taller.css'

function SoloAdmin({ children }) {
  return obtenerSesion()?.rol === 'Administrador' ? children : <Navigate to="/catalogos" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Menu />}>
          <Route path="/" element={<SoloAdmin><Dashboard /></SoloAdmin>} />
          <Route path="/catalogos" element={<Catalogos />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/usuarios" element={<SoloAdmin><Usuarios /></SoloAdmin>} />
          {/* Aquí van las rutas de tu compañero */}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
