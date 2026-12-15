import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import Paginacion from './Paginacion'
import usePaginacion from './usePaginacion'

function ColumnaEstado({ titulo, lista, buscar, vehiculos, marcas, modelos, clientes, dinero }) {
  const paginacion = usePaginacion(lista, 5)
  return (
    <div className="columna">
      <h3>{titulo} <span className="etiqueta">{lista.length}</span></h3>
      {paginacion.elementos.map((orden) => {
        const carro = buscar(vehiculos, orden.vehiculoId)
        return (
          <article key={orden.id}>
            <b>{carro?.placa ?? `Orden #${orden.id}`}</b>
            <span>{buscar(marcas, carro?.marcaId)?.nombre} {buscar(modelos, carro?.modeloId)?.nombre}</span>
            <span>{buscar(clientes, carro?.clienteId)?.nombreCompleto}</span>
            <small>{new Date(`${orden.fechaIngreso.replace('Z', '')}Z`).toLocaleDateString('es-NI')} · {dinero(orden.total)}</small>
          </article>
        )
      })}
      {lista.length === 0 && <p>Sin carros aquí.</p>}
      <Paginacion datos={paginacion} />
    </div>
  )
}

export default function Dashboard() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  useEffect(() => {
    Promise.all([api('/dashboard'), api('/ordenes-trabajo'), api('/vehiculos'), api('/marcas'), api('/modelos'), api('/clientes')])
      .then(([resumen, ordenes, vehiculos, marcas, modelos, clientes]) => setDatos({ resumen, ordenes, vehiculos, marcas, modelos, clientes }))
      .catch((e) => setError(e.message))
  }, [])

  const { resumen, ordenes = [], vehiculos = [], marcas = [], modelos = [], clientes = [] } = datos ?? {}
  const buscar = (lista, id) => lista.find((x) => x.id === id)
  const columnas = [[1, 'Pendientes'], [2, 'En proceso'], [3, 'Completadas'], [4, 'Canceladas']]
  const estados = { 1: 'Pendiente', 2: 'En proceso', 3: 'Completada', 4: 'Cancelada' }
  const dinero = (n) => `C$ ${n.toLocaleString('es-NI', { minimumFractionDigits: 2 })}`
  const consulta = busqueda.trim().toLocaleLowerCase()
  const resultadosBusqueda = consulta
    ? ordenes.filter((orden) => {
      const carro = buscar(vehiculos, orden.vehiculoId)
      const cliente = buscar(clientes, carro?.clienteId)
      return [orden.id, carro?.placa, cliente?.nombreCompleto, estados[orden.estadoOrdenId]]
        .join(' ').toLocaleLowerCase().includes(consulta)
    }).sort((a, b) => b.id - a.id)
    : []
  const paginacionBusqueda = usePaginacion(resultadosBusqueda, 5)

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!datos) return <p>Cargando…</p>

  const hoy = new Date()
  const huecos = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getDay()
  const dias = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate()

  return (
    <div className="tablero">
      <header className="banner todo"><h1>Resumen del taller</h1><p>Así va el trabajo hoy.</p></header>

      <section className="caja tablero-acciones todo">
        <div className="acciones-rapidas">
          <div className="acciones-encabezado">
            <h2>Acciones rápidas</h2>
            <p>Atajos para las tareas más frecuentes del taller.</p>
          </div>
          <div className="acciones-enlaces">
            <Link className="accion-principal" to="/ordenes/nueva"><b>Agregar orden</b><span>Registrar cliente, vehículo y servicios</span></Link>
            <Link to="/clientes"><b>Registrar cliente</b><span>Agregar un nuevo cliente</span></Link>
            <Link to="/vehiculos"><b>Ver vehículos</b><span>Buscar o actualizar vehículos</span></Link>
            <Link to="/seguimiento"><b>Seguimiento</b><span>Consultar una placa</span></Link>
          </div>
        </div>
        <div className="busqueda-rapida">
          <label htmlFor="buscar-orden-dashboard">Búsqueda rápida de órdenes</label>
          <input id="buscar-orden-dashboard" className="form-control" type="search"
            placeholder="Número de orden, placa, cliente o estado"
            value={busqueda} onChange={(e) => { setBusqueda(e.target.value); paginacionBusqueda.cambiarPagina(1) }} />
          {consulta && (
            <div className="resultados-rapidos">
              <p className="resultado-conteo">{resultadosBusqueda.length} {resultadosBusqueda.length === 1 ? 'orden encontrada' : 'órdenes encontradas'}</p>
              {paginacionBusqueda.elementos.map((orden) => {
                const carro = buscar(vehiculos, orden.vehiculoId)
                const cliente = buscar(clientes, carro?.clienteId)
                return (
                  <article className="resultado-orden" key={orden.id}>
                    <div><b>Orden #{orden.id} · {carro?.placa ?? 'Sin placa'}</b>
                      <span>{cliente?.nombreCompleto ?? 'Cliente no disponible'} · {estados[orden.estadoOrdenId] ?? 'Estado desconocido'}</span>
                    </div>
                    <Link to={`/ordenes?q=${orden.id}`}>Abrir</Link>
                  </article>
                )
              })}
              {resultadosBusqueda.length === 0 && <p>No se encontraron órdenes para esa búsqueda.</p>}
              {resultadosBusqueda.length > 0 && <Paginacion datos={paginacionBusqueda} />}
            </div>
          )}
        </div>
      </section>

      <section className="ingresos">
        <div><span>Ingresos del mes</span><b>{dinero(resumen.ingresosDelMes)}</b></div>
        <footer>{resumen.ordenesAbiertas} órdenes abiertas</footer>
      </section>

      <section className="caja cifras">
        <h2>El taller hoy</h2>
        <p>Órdenes ingresadas <b>{resumen.ordenesIngresadasHoy}</b></p>
        <p>Clientes activos <b>{resumen.clientesActivos}</b></p>
        <p>Vehículos activos <b>{resumen.vehiculosActivos}</b></p>
      </section>
      <section className="caja mini">
        <h2 className="mes">{hoy.toLocaleDateString('es-NI', { month: 'long', year: 'numeric' })}</h2>
        <div className="calendario">
          {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((d, i) => <b key={i}>{d}</b>)}
          {Array.from({ length: huecos }, (_, i) => <span key={`h${i}`} />)}
          {Array.from({ length: dias }, (_, i) => (
            <span key={i} className={i + 1 === hoy.getDate() ? 'hoy' : ''}>{i + 1}</span>
          ))}
        </div>
      </section>

      <section className="todo">
        <h2 className="h5">Carros en el taller</h2>
        <div className="estados">
          {columnas.map(([estadoId, titulo]) => {
            const lista = ordenes.filter((o) => o.estadoOrdenId === estadoId).sort((x, y) => y.id - x.id)
            return (
              <ColumnaEstado key={estadoId} titulo={titulo} lista={lista} buscar={buscar}
                vehiculos={vehiculos} marcas={marcas} modelos={modelos} clientes={clientes} dinero={dinero} />
            )
          })}
        </div>
      </section>
    </div>
  )
}
