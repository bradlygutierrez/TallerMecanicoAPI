import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, obtenerSesion } from './api'
import Paginacion from './Paginacion'
import usePaginacion from './usePaginacion'
import TicketOrden from './TicketOrden'

const TRANSICIONES = { 1: [2, 4], 2: [3, 4] }
const estadoPredeterminado = { 1: 'Pendiente', 2: 'En proceso', 3: 'Completada', 4: 'Cancelada' }
const detalleVacio = () => ({ servicioId: '', cantidad: 1 })
const dinero = (valor) => `C$ ${Number(valor).toLocaleString('es-NI', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const fecha = (valor) => new Date(`${valor.replace(/Z$/, '')}Z`).toLocaleString('es-NI')

export default function Ordenes() {
  const [parametros] = useSearchParams()
  const admin = obtenerSesion()?.rol === 'Administrador'
  const [ordenes, setOrdenes] = useState([])
  const [vehiculos, setVehiculos] = useState([])
  const [problemas, setProblemas] = useState([])
  const [servicios, setServicios] = useState([])
  const [estados, setEstados] = useState([])
  const [clientes, setClientes] = useState([])
  const [marcas, setMarcas] = useState([])
  const [modelos, setModelos] = useState([])
  const [form, setForm] = useState({ vehiculoId: '', problemaReportadoId: '', detalles: [detalleVacio()] })
  const [busqueda, setBusqueda] = useState(() => parametros.get('q') ?? '')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardandoEstado, setGuardandoEstado] = useState(null)
  const [ticket, setTicket] = useState(null)

  const cargar = useCallback(async () => {
    setError('')
    setCargando(true)
    try {
      const [lista, listaVehiculos, listaProblemas, listaServicios, listaEstados, listaClientes, listaMarcas, listaModelos] = await Promise.all([
        api('/ordenes-trabajo'), api('/vehiculos'), api('/problemas-reportados'), api('/servicios'), api('/estados-orden'),
        api('/clientes'), api('/marcas'), api('/modelos'),
      ])
      setOrdenes(lista)
      setVehiculos(listaVehiculos)
      setProblemas(listaProblemas)
      setServicios(listaServicios)
      setEstados(listaEstados)
      setClientes(listaClientes)
      setMarcas(listaMarcas)
      setModelos(listaModelos)
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const entidad = (lista, id) => lista.find((fila) => fila.id === id)
  const nombreEstado = (id) => entidad(estados, id)?.nombre ?? estadoPredeterminado[id] ?? `Estado ${id}`
  const nombreServicio = (id) => entidad(servicios, id)?.nombre ?? `Servicio ${id}`
  const vehiculoTicket = ticket ? entidad(vehiculos, ticket.vehiculoId) : null
  const clienteTicket = vehiculoTicket ? entidad(clientes, vehiculoTicket.clienteId) : null
  const marcaTicket = vehiculoTicket ? entidad(marcas, vehiculoTicket.marcaId) : null
  const modeloTicket = vehiculoTicket ? entidad(modelos, vehiculoTicket.modeloId) : null

  async function crear(e) {
    e.preventDefault()
    setError('')
    const detalles = form.detalles.map((detalle) => ({
      servicioId: Number(detalle.servicioId),
      cantidad: Number(detalle.cantidad),
    }))
    const servicioIds = detalles.map((detalle) => detalle.servicioId)
    if (!vehiculos.some((v) => v.id === Number(form.vehiculoId))
      || !problemas.some((p) => p.id === Number(form.problemaReportadoId))
      || !detalles.length
      || detalles.some((d) => !Number.isInteger(d.servicioId) || !servicios.some((s) => s.id === d.servicioId)
        || !Number.isFinite(d.cantidad) || d.cantidad <= 0)
      || new Set(servicioIds).size !== servicioIds.length) {
      setError('Completa los datos de la orden con un vehículo, un problema y servicios únicos con cantidad mayor que cero.')
      return
    }
    try {
      await api('/ordenes-trabajo', {
        method: 'POST',
        body: {
          vehiculoId: Number(form.vehiculoId),
          problemaReportadoId: Number(form.problemaReportadoId),
          detalles,
        },
      })
      setForm({ vehiculoId: '', problemaReportadoId: '', detalles: [detalleVacio()] })
      await cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  async function cambiarEstado(orden, estadoOrdenId) {
    setError('')
    if (!TRANSICIONES[orden.estadoOrdenId]?.includes(estadoOrdenId)) {
      setError('Ese cambio de estado no está permitido para esta orden.')
      return
    }
    setGuardandoEstado(orden.id)
    try {
      await api(`/ordenes-trabajo/${orden.id}/estado`, {
        method: 'PUT',
        body: { estadoOrdenId },
      })
      await cargar()
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardandoEstado(null)
    }
  }

  const buscar = busqueda.trim().toLocaleLowerCase()
  const filtradas = ordenes.filter((orden) => {
    const vehiculo = entidad(vehiculos, orden.vehiculoId)
    return [orden.id, vehiculo?.placa, nombreEstado(orden.estadoOrdenId),
      entidad(problemas, orden.problemaReportadoId)?.nombre].join(' ').toLocaleLowerCase().includes(buscar)
  })
  const paginacion = usePaginacion(filtradas)

  return (
    <>
      <header className="banner"><h1>Órdenes de trabajo</h1><p>Ingresos, servicios y avance de los trabajos del taller.</p></header>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {admin && (
        <form className="caja formulario orden-formulario" onSubmit={crear}>
          <h2>Nueva orden de trabajo</h2>
          <div className="orden-campos">
            <label><span>Vehículo</span>
              <select className="form-select" required value={form.vehiculoId} onChange={(e) => setForm({ ...form, vehiculoId: e.target.value })}>
                <option value="" disabled>Elige una placa</option>
                {vehiculos.map((v) => <option key={v.id} value={v.id}>{v.placa}</option>)}
              </select>
            </label>
            <label><span>Problema reportado</span>
              <select className="form-select" required value={form.problemaReportadoId} onChange={(e) => setForm({ ...form, problemaReportadoId: e.target.value })}>
                <option value="" disabled>Elige un problema</option>
                {problemas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </label>
          </div>
          <div className="orden-detalles">
            <strong>Servicios</strong>
            {form.detalles.map((detalle, index) => (
              <div className="orden-detalle" key={index}>
                <select className="form-select" aria-label={`Servicio ${index + 1}`} required value={detalle.servicioId}
                  onChange={(e) => setForm({ ...form, detalles: form.detalles.map((d, i) => i === index ? { ...d, servicioId: e.target.value } : d) })}>
                  <option value="" disabled>Elige un servicio</option>
                  {servicios.map((s) => <option key={s.id} value={s.id}>{s.nombre} · {dinero(s.precioBase)}</option>)}
                </select>
                <input className="form-control" type="number" min="0.01" step="0.01" required aria-label={`Cantidad del servicio ${index + 1}`}
                  value={detalle.cantidad} onChange={(e) => setForm({ ...form, detalles: form.detalles.map((d, i) => i === index ? { ...d, cantidad: e.target.value } : d) })} />
                <button className="btn btn-outline-danger" type="button" aria-label={`Quitar servicio ${index + 1}`}
                  disabled={form.detalles.length === 1}
                  onClick={() => setForm({ ...form, detalles: form.detalles.filter((_, i) => i !== index) })}>Quitar</button>
              </div>
            ))}
            <button className="btn btn-sm btn-outline-dark align-self-start" type="button"
              onClick={() => setForm({ ...form, detalles: [...form.detalles, detalleVacio()] })}>Agregar servicio</button>
          </div>
          <button className="btn btn-rojo" disabled={!vehiculos.length || !problemas.length || !servicios.length}>Crear orden</button>
          {(!vehiculos.length || !problemas.length || !servicios.length) && <small className="text-muted">Registra vehículos, problemas y servicios antes de crear órdenes.</small>}
        </form>
      )}

      <section className="caja table-responsive mt-4" aria-label="Lista de órdenes">
        <input className="form-control buscador" type="search" placeholder="Buscar por orden, placa o estado"
          aria-label="Buscar órdenes" value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); paginacion.cambiarPagina(1) }} />
        {cargando ? <p role="status">Cargando órdenes…</p> : (
          <table className="table table-hover align-middle">
            <thead><tr><th>Orden</th><th>Vehículo</th><th>Problema</th><th>Ingreso</th><th>Servicios</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead>
            <tbody>
              {paginacion.elementos.map((orden) => {
                const vehiculo = entidad(vehiculos, orden.vehiculoId)
                const transiciones = TRANSICIONES[orden.estadoOrdenId] ?? []
                return (
                  <tr key={orden.id}>
                    <td>#{orden.id}</td>
                    <td>{vehiculo?.placa ?? 'Vehículo no disponible'}</td>
                    <td>{entidad(problemas, orden.problemaReportadoId)?.nombre ?? 'No disponible'}</td>
                    <td>{fecha(orden.fechaIngreso)}</td>
                    <td><ul className="lista-detalles">{orden.detalles.map((d) => <li key={d.id}>{nombreServicio(d.servicioId)} × {d.cantidad} · {dinero(d.subtotal)}</li>)}</ul></td>
                    <td><span className={`etiqueta estado-${orden.estadoOrdenId}`}>{nombreEstado(orden.estadoOrdenId)}</span></td>
                    <td>{dinero(orden.total)}</td>
                    <td className="text-nowrap">
                      <button className="btn btn-sm btn-outline-dark me-1 mb-1"
                        onClick={() => setTicket(orden)}>Ticket</button>
                      {transiciones.map((id) => (
                        <button key={id} className={`btn btn-sm ${id === 4 ? 'btn-outline-danger' : 'btn-outline-dark'} me-1 mb-1`}
                          disabled={guardandoEstado === orden.id}
                          onClick={() => cambiarEstado(orden, id)}>{id === 4 ? 'Cancelar' : `Marcar ${nombreEstado(id)}`}</button>
                      ))}
                      {!transiciones.length && <span className="text-muted">Sin acciones</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {!cargando && filtradas.length === 0 && <p>No hay órdenes que coincidan con la búsqueda.</p>}
        {!cargando && <Paginacion datos={paginacion} />}
      </section>
      {ticket && (
        <TicketOrden orden={ticket} vehiculo={vehiculoTicket} cliente={clienteTicket}
          marca={marcaTicket} modelo={modeloTicket}
          problema={entidad(problemas, ticket.problemaReportadoId)?.nombre}
          estado={nombreEstado(ticket.estadoOrdenId)} servicios={servicios}
          onCerrar={() => setTicket(null)} />
      )}
    </>
  )
}
