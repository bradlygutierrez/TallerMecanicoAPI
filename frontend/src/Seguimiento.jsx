import { useState } from 'react'
import { api } from './api'

const flujo = [
  { id: 1, nombre: 'Pendiente' },
  { id: 2, nombre: 'En proceso' },
  { id: 3, nombre: 'Completada' },
]
const fecha = (valor) => valor ? new Date(`${valor.replace(/Z$/, '')}Z`).toLocaleString('es-NI') : 'Sin actualización registrada'

export default function Seguimiento() {
  const [placa, setPlaca] = useState('')
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function consultar(e) {
    e.preventDefault()
    const placaBuscada = placa.trim().toUpperCase()
    setError('')
    setResultado(null)
    if (!placaBuscada || placaBuscada.length > 20) {
      setError('Ingresa una placa válida de hasta 20 caracteres.')
      return
    }
    setCargando(true)
    try {
      const datos = await api(`/ordenes-trabajo/seguimiento/${encodeURIComponent(placaBuscada)}`)
      if (!datos || typeof datos.placa !== 'string' || !Number.isInteger(datos.ordenTrabajoId)
        || !Number.isInteger(datos.estadoOrdenId) || typeof datos.estado !== 'string'
        || typeof datos.fechaIngreso !== 'string') {
        throw new Error('La respuesta de seguimiento no contiene los datos esperados.')
      }
      setResultado(datos)
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  const cancelada = resultado?.estadoOrdenId === 4
  const pasoActual = flujo.findIndex((paso) => paso.id === resultado?.estadoOrdenId)

  return (
    <>
      <header className="banner"><h1>Seguimiento</h1><p>Consulta el estado de la última orden ingresada para un vehículo.</p></header>
      <form className="caja seguimiento-busqueda" onSubmit={consultar}>
        <label htmlFor="placa-seguimiento">Placa del vehículo</label>
        <div className="seguimiento-controles">
          <input id="placa-seguimiento" className="form-control" required maxLength={20} placeholder="Ej. M 123456"
            value={placa} onChange={(e) => setPlaca(e.target.value.toUpperCase())} />
          <button className="btn btn-rojo" disabled={cargando}>{cargando ? 'Consultando…' : 'Consultar estado'}</button>
        </div>
      </form>
      {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}
      {resultado && (
        <section className="caja seguimiento-resultado mt-4" aria-live="polite">
          <div className="seguimiento-titulo">
            <div><small>Vehículo</small><h2>{resultado.placa}</h2></div>
            <span className={`etiqueta estado-${resultado.estadoOrdenId}`}>{resultado.estado}</span>
          </div>
          {cancelada ? (
            <p className="alert alert-secondary">La orden #{resultado.ordenTrabajoId} fue cancelada.</p>
          ) : (
            <ol className="seguimiento-flujo">
              {flujo.map((paso, index) => (
                <li key={paso.id} className={`${index < pasoActual ? 'completado' : ''} ${index === pasoActual ? 'actual' : ''}`}>
                  <span>{index < pasoActual ? '✓' : index + 1}</span><b>{paso.nombre}</b>
                </li>
              ))}
            </ol>
          )}
          <dl className="seguimiento-datos">
            <div><dt>Orden</dt><dd>#{resultado.ordenTrabajoId}</dd></div>
            <div><dt>Ingreso</dt><dd>{fecha(resultado.fechaIngreso)}</dd></div>
            <div><dt>Última actualización</dt><dd>{fecha(resultado.ultimaActualizacion)}</dd></div>
          </dl>
        </section>
      )}
    </>
  )
}
