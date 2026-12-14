import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from './api'
import './Login.css'
import Footer from './Footer'

export default function Login() {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navegar = useNavigate()

  async function entrar(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const sesion = await api('/auth/login', {
        method: 'POST',
        body: { nombreUsuario, password },
      })
      localStorage.setItem('sesion', JSON.stringify(sesion))
      navegar('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="login">
      <div className="login-tarjeta">
        <section className="login-marca">
          <h1>Taller Mecánico</h1>
          <p>Clientes, vehículos y órdenes de trabajo en un solo lugar.</p>
        </section>

        <div className="login-engrane" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle className="dientes" cx="50" cy="50" r="40" />
            <circle className="aro" cx="50" cy="50" r="28" />
          </svg>
        </div>

        <form className="login-form" onSubmit={entrar}>
          <h2>Iniciar sesión</h2>

          <label htmlFor="usuario">Usuario</label>
          <input id="usuario" autoComplete="username" required
            value={nombreUsuario} onChange={(e) => setNombreUsuario(e.target.value)} />

          <label htmlFor="password">Contraseña</label>
          <input id="password" type="password" autoComplete="current-password" required
            value={password} onChange={(e) => setPassword(e.target.value)} />

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <button disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</button>
        </form>
      </div>
      <Footer />
    </main>
  )
}
