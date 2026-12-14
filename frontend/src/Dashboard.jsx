import { useEffect, useState } from 'react'
import { api } from './api'

export default function Dashboard() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api('/dashboard'), api('/ordenes-trabajo'), api('/vehiculos'), api('/marcas'), api('/modelos'), api('/clientes')])
      .then(([resumen, ordenes, vehiculos, marcas, modelos, clientes]) => setDatos({ resumen, ordenes, vehiculos, marcas, modelos, clientes }))
      .catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!datos) return <p>Cargando…</p>

  const { resumen, ordenes, vehiculos, marcas, modelos, clientes } = datos
  const buscar = (lista, id) => lista.find((x) => x.id === id)
  const columnas = [[1, 'Pendientes'], [2, 'En proceso'], [3, 'Completadas'], [4, 'Canceladas']]
  const dinero = (n) => `C$ ${n.toLocaleString('es-NI', { minimumFractionDigits: 2 })}`

  const hoy = new Date()
  const huecos = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getDay()
  const dias = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate()

  return (
    <div className="tablero">
      <header className="banner todo"><h1>Resumen del taller</h1><p>Así va el trabajo hoy.</p></header>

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
              <div className="columna" key={estadoId}>
                <h3>{titulo} <span className="etiqueta">{lista.length}</span></h3>
                {lista.slice(0, 5).map((o) => {
                  const carro = buscar(vehiculos, o.vehiculoId)
                  return (
                    <article key={o.id}>
                      <b>{carro?.placa ?? `Orden #${o.id}`}</b>
                      <span>{buscar(marcas, carro?.marcaId)?.nombre} {buscar(modelos, carro?.modeloId)?.nombre}</span>
                      <span>{buscar(clientes, carro?.clienteId)?.nombreCompleto}</span>
                      <small>{new Date(`${o.fechaIngreso.replace('Z', '')}Z`).toLocaleDateString('es-NI')} · {dinero(o.total)}</small>
                    </article>
                  )
                })}
                {lista.length === 0 && <p>Sin carros aquí.</p>}
                {lista.length > 5 && <p>Y {lista.length - 5} más.</p>}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
