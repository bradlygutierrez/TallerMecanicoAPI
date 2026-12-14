import { useState } from 'react'
import { api } from './api'

const vacio = { nombreUsuario: '', password: '', rolId: 2, telefono: '' }

export default function Usuarios() {
  const [form, setForm] = useState(vacio)
  const [mensaje, setMensaje] = useState(null)
  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function registrar(e) {
    e.preventDefault()
    setMensaje(null)
    try {
      const usuario = await api('/auth/registrar', { method: 'POST', body: { ...form, rolId: Number(form.rolId) } })
      setMensaje({ tipo: 'success', texto: `Usuario ${usuario.nombreUsuario} registrado.` })
      setForm(vacio)
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    }
  }

  return (
    <div className="partida">
      <aside>
        <h1>Nuevo usuario</h1>
        <p><b>Mecánico:</b> consulta información y cambia el estado de las órdenes.</p>
        <p><b>Administrador:</b> tiene acceso a todo.</p>
      </aside>
      <form onSubmit={registrar} className="formulario">
        {mensaje && <div className={`alert alert-${mensaje.tipo} mb-0`}>{mensaje.texto}</div>}
        <label><span>Usuario</span>
          <input className="form-control" name="nombreUsuario" autoComplete="off" required maxLength={80} value={form.nombreUsuario} onChange={cambiar} />
        </label>
        <label><span>Contraseña (mínimo 8 caracteres)</span>
          <input className="form-control" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={100} value={form.password} onChange={cambiar} />
        </label>
        <label><span>Rol</span>
          <select className="form-select" name="rolId" value={form.rolId} onChange={cambiar}>
            <option value={2}>Mecánico</option>
            <option value={1}>Administrador</option>
          </select>
        </label>
        <label><span>Teléfono (opcional)</span>
          <input className="form-control" name="telefono" maxLength={25} value={form.telefono} onChange={cambiar} />
        </label>
        <button className="btn btn-rojo">Registrar</button>
      </form>
    </div>
  )
}
