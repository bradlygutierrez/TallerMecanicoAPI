import { useEffect, useState } from 'react'
import { api } from './api'
import { PANTALLAS } from './permisos'

const formularioVacio = { nombreUsuario: '', password: '', rolId: '', telefono: '' }
const rolVacio = { nombre: '', descripcion: '', pantallas: [] }

function SelectorPantallas({ seleccionadas, alCambiar, disabled = false, titulo = 'Pantallas permitidas' }) {
  return (
    <fieldset className="usuarios-pantallas" disabled={disabled}>
      <legend>{titulo}</legend>
      {PANTALLAS.map((pantalla) => (
        <label key={pantalla.id}>
          <input type="checkbox" checked={seleccionadas.includes(pantalla.id)}
            onChange={(e) => alCambiar(pantalla.id, e.target.checked)} />
          {pantalla.nombre}
        </label>
      ))}
    </fieldset>
  )
}

function nombreRolPorDefecto(roles) {
  return roles.find((rol) => rol.nombre !== 'Administrador' && rol.nombre === 'Mecanico')
    ?? roles.find((rol) => rol.nombre !== 'Administrador')
    ?? roles[0]
}

export default function Usuarios() {
  const [form, setForm] = useState(formularioVacio)
  const [formRol, setFormRol] = useState(rolVacio)
  const [usuarios, setUsuarios] = useState([])
  const [roles, setRoles] = useState([])
  const [permisosRol, setPermisosRol] = useState({})
  const [rolesUsuario, setRolesUsuario] = useState({})
  const [mensaje, setMensaje] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardandoRolId, setGuardandoRolId] = useState(null)
  const [guardandoUsuarioId, setGuardandoUsuarioId] = useState(null)

  useEffect(() => {
    let vigente = true
    Promise.all([api('/usuarios'), api('/roles')])
      .then(([listaUsuarios, listaRoles]) => {
        if (!vigente) return
        setUsuarios(listaUsuarios)
        setRoles(listaRoles)
        setPermisosRol(Object.fromEntries(listaRoles.map((rol) => [rol.id, rol.pantallas])))
        setRolesUsuario(Object.fromEntries(listaUsuarios.map((usuario) => [usuario.id, usuario.rolId])))
        const rolInicial = nombreRolPorDefecto(listaRoles)
        if (rolInicial) setForm((actual) => ({ ...actual, rolId: String(rolInicial.id) }))
      })
      .catch((e) => {
        if (vigente) setError(e.message)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => { vigente = false }
  }, [])

  const cambiar = (e) => setForm((actual) => ({ ...actual, [e.target.name]: e.target.value }))
  const cambiarRol = (e) => setFormRol((actual) => ({ ...actual, [e.target.name]: e.target.value }))

  const cambiarPantallaRol = (rolId, pantalla, habilitada, nuevo = false) => {
    const actualizar = (lista) => habilitada
      ? [...lista, pantalla]
      : lista.filter((p) => p !== pantalla)
    if (nuevo) {
      setFormRol((actual) => ({ ...actual, pantallas: actualizar(actual.pantallas) }))
      return
    }
    setPermisosRol((actual) => ({
      ...actual,
      [rolId]: actualizar(actual[rolId] ?? []),
    }))
  }

  async function registrar(e) {
    e.preventDefault()
    setMensaje(null)
    setError('')
    try {
      const usuario = await api('/auth/registrar', {
        method: 'POST',
        body: { ...form, rolId: Number(form.rolId) },
      })
      setUsuarios((actuales) => [...actuales, usuario].sort((a, b) => a.nombreUsuario.localeCompare(b.nombreUsuario)))
      setRolesUsuario((actual) => ({ ...actual, [usuario.id]: usuario.rolId }))
      setMensaje({ tipo: 'success', texto: `Usuario ${usuario.nombreUsuario} registrado con el rol ${usuario.rol}.` })
      const rolInicial = nombreRolPorDefecto(roles)
      setForm({ ...formularioVacio, rolId: rolInicial ? String(rolInicial.id) : '' })
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    }
  }

  async function crearRol(e) {
    e.preventDefault()
    setMensaje(null)
    setError('')
    try {
      const rol = await api('/roles', { method: 'POST', body: formRol })
      setRoles((actuales) => [...actuales, rol].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      setPermisosRol((actual) => ({ ...actual, [rol.id]: rol.pantallas }))
      setFormRol(rolVacio)
      setMensaje({ tipo: 'success', texto: `Rol ${rol.nombre} creado.` })
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    }
  }

  async function guardarPermisosRol(rol) {
    setGuardandoRolId(rol.id)
    setMensaje(null)
    setError('')
    try {
      const actualizado = await api(`/roles/${rol.id}/pantallas`, {
        method: 'PUT',
        body: { pantallas: permisosRol[rol.id] ?? rol.pantallas },
      })
      setRoles((actuales) => actuales.map((r) => r.id === actualizado.id ? actualizado : r))
      setPermisosRol((actual) => ({ ...actual, [actualizado.id]: actualizado.pantallas }))
      setUsuarios((actuales) => actuales.map((usuario) => usuario.rolId === actualizado.id
        ? { ...usuario, pantallas: actualizado.pantallas }
        : usuario))
      setMensaje({
        tipo: 'success',
        texto: `Permisos del rol ${actualizado.nombre} actualizados para todos sus usuarios. Los cambios de navegación aparecerán al volver a iniciar sesión.`,
      })
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    } finally {
      setGuardandoRolId(null)
    }
  }

  async function guardarRolUsuario(usuario) {
    setGuardandoUsuarioId(usuario.id)
    setMensaje(null)
    setError('')
    try {
      const actualizado = await api(`/usuarios/${usuario.id}/rol`, {
        method: 'PUT',
        body: { rolId: Number(rolesUsuario[usuario.id] ?? usuario.rolId) },
      })
      setUsuarios((actuales) => actuales.map((u) => u.id === actualizado.id ? actualizado : u))
      setRolesUsuario((actual) => ({ ...actual, [actualizado.id]: actualizado.rolId }))
      setMensaje({
        tipo: 'success',
        texto: `Se asignó el rol ${actualizado.rol} a ${actualizado.nombreUsuario}. Los permisos nuevos se reflejarán al iniciar sesión nuevamente.`,
      })
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    } finally {
      setGuardandoUsuarioId(null)
    }
  }

  return (
    <>
      <header className="banner">
        <h1>Usuarios y roles</h1>
        <p>Configura el acceso por rol; cada usuario hereda los permisos del rol asignado.</p>
      </header>

      {mensaje && <div className={`alert alert-${mensaje.tipo} mt-3`} role="status">{mensaje.texto}</div>}
      {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}

      <div className="partida usuarios-partida mt-4">
        <aside>
          <h2>Nuevo usuario</h2>
          <p>Selecciona un rol existente. Sus pantallas permitidas se aplican automáticamente a la cuenta.</p>
        </aside>
        <form onSubmit={registrar} className="formulario">
          <label><span>Usuario</span>
            <input className="form-control" name="nombreUsuario" autoComplete="off" required maxLength={80}
              value={form.nombreUsuario} onChange={cambiar} />
          </label>
          <label><span>Contraseña (mínimo 8 caracteres)</span>
            <input className="form-control" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={100}
              value={form.password} onChange={cambiar} />
          </label>
          <label><span>Rol</span>
            <select className="form-select" name="rolId" value={form.rolId} onChange={cambiar} required disabled={!roles.length}>
              {roles.map((rol) => <option key={rol.id} value={rol.id}>{rol.nombre}</option>)}
            </select>
          </label>
          <label><span>Teléfono (opcional)</span>
            <input className="form-control" name="telefono" maxLength={25} value={form.telefono} onChange={cambiar} />
          </label>
          {(() => {
            const rol = roles.find((r) => r.id === Number(form.rolId))
            return rol ? <p className="usuarios-nota">Pantallas heredadas: {rol.pantallas.length
              ? PANTALLAS.filter((p) => rol.pantallas.includes(p.id)).map((p) => p.nombre).join(', ')
              : 'ninguna'}</p> : null
          })()}
          <button className="btn btn-rojo" disabled={!roles.length}>Registrar usuario</button>
        </form>
      </div>

      <section className="caja usuarios-lista mt-4">
        <h2>Roles y permisos</h2>
        <p className="usuarios-nota">Los permisos se comparten por todos los usuarios que tengan el mismo rol. El rol Administrador siempre tiene acceso completo.</p>
        {cargando ? <p role="status">Cargando roles…</p> : roles.map((rol) => {
          const esAdmin = rol.nombre === 'Administrador'
          const seleccionadas = permisosRol[rol.id] ?? rol.pantallas
          return (
            <div className="usuario-permisos" key={rol.id}>
              <div className="usuario-identidad">
                <strong>{rol.nombre}</strong>
                <small>{rol.descripcion || (esAdmin ? 'Acceso administrativo completo' : 'Permisos heredados por sus usuarios')}</small>
              </div>
              {esAdmin
                ? <p className="usuarios-nota">Acceso completo, no editable.</p>
                : (
                  <>
                    <SelectorPantallas seleccionadas={seleccionadas}
                      alCambiar={(pantalla, habilitada) => cambiarPantallaRol(rol.id, pantalla, habilitada)} />
                    <button className="btn btn-outline-secondary" disabled={guardandoRolId === rol.id}
                      onClick={() => guardarPermisosRol(rol)}>
                      {guardandoRolId === rol.id ? 'Guardando…' : 'Guardar permisos'}
                    </button>
                  </>
                )}
            </div>
          )
        })}
      </section>

      <div className="partida usuarios-partida mt-4">
        <aside>
          <h2>Crear rol</h2>
          <p>Define un nombre y el conjunto de pantallas que heredarán sus usuarios.</p>
        </aside>
        <form onSubmit={crearRol} className="formulario">
          <label><span>Nombre del rol</span>
            <input className="form-control" name="nombre" required maxLength={80}
              value={formRol.nombre} onChange={cambiarRol} />
          </label>
          <label><span>Descripción (opcional)</span>
            <input className="form-control" name="descripcion" maxLength={250}
              value={formRol.descripcion} onChange={cambiarRol} />
          </label>
          <SelectorPantallas seleccionadas={formRol.pantallas}
            alCambiar={(pantalla, habilitada) => cambiarPantallaRol(null, pantalla, habilitada, true)} />
          <button className="btn btn-rojo">Crear rol</button>
        </form>
      </div>

      <section className="caja usuarios-lista mt-4">
        <h2>Usuarios y roles asignados</h2>
        {cargando ? <p role="status">Cargando usuarios…</p> : usuarios.map((usuario) => {
          const esAdmin = usuario.rol === 'Administrador'
          const rolActual = rolesUsuario[usuario.id] ?? usuario.rolId
          return (
            <div className="usuario-permisos" key={usuario.id}>
              <div className="usuario-identidad">
                <strong>{usuario.nombreUsuario}</strong>
                <small>{usuario.telefono || 'Sin teléfono'}</small>
              </div>
              {esAdmin
                ? <p className="usuarios-nota">Administrador: acceso completo. El rol no se modifica desde aquí.</p>
                : (
                  <>
                    <label className="usuario-rol">
                      <span>Rol</span>
                      <select className="form-select" value={rolActual}
                        onChange={(e) => setRolesUsuario((actual) => ({ ...actual, [usuario.id]: Number(e.target.value) }))}>
                        {roles.map((rol) => <option key={rol.id} value={rol.id}>{rol.nombre}</option>)}
                      </select>
                    </label>
                    <button className="btn btn-outline-secondary" disabled={guardandoUsuarioId === usuario.id || rolActual === usuario.rolId}
                      onClick={() => guardarRolUsuario(usuario)}>
                      {guardandoUsuarioId === usuario.id ? 'Guardando…' : 'Guardar rol'}
                    </button>
                  </>
                )}
            </div>
          )
        })}
      </section>
    </>
  )
}
