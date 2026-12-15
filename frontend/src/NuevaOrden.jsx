import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import TicketOrden from './TicketOrden'

const pasos = ['Cliente', 'Vehículo', 'Servicios', 'Ticket']
const clienteVacio = { nombreCompleto: '', telefono: '', correoElectronico: '' }
const vehiculoVacio = () => ({ placa: '', marcaId: '', modeloId: '', anioFabricacion: new Date().getFullYear() })
const detalleVacio = () => ({ servicioId: '', cantidad: 1 })

export default function NuevaOrden() {
  const [paso, setPaso] = useState(1)
  const [cliente, setCliente] = useState(null)
  const [vehiculo, setVehiculo] = useState(null)
  const [orden, setOrden] = useState(null)
  const [clienteForm, setClienteForm] = useState(clienteVacio)
  const [vehiculoForm, setVehiculoForm] = useState(vehiculoVacio)
  const [problemaId, setProblemaId] = useState('')
  const [detalles, setDetalles] = useState([detalleVacio()])
  const [marcas, setMarcas] = useState([])
  const [modelos, setModelos] = useState([])
  const [servicios, setServicios] = useState([])
  const [problemas, setProblemas] = useState([])
  const [estados, setEstados] = useState([])
  const [mostrarTicket, setMostrarTicket] = useState(false)
  const [error, setError] = useState('')
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    Promise.all([
      api('/marcas'), api('/modelos'), api('/servicios'),
      api('/problemas-reportados'), api('/estados-orden'),
    ])
      .then(([listaMarcas, listaModelos, listaServicios, listaProblemas, listaEstados]) => {
        setMarcas(listaMarcas)
        setModelos(listaModelos)
        setServicios(listaServicios)
        setProblemas(listaProblemas)
        setEstados(listaEstados)
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargandoCatalogos(false))
  }, [])

  const modelosDisponibles = useMemo(
    () => modelos.filter((modelo) => modelo.marcaId === Number(vehiculoForm.marcaId)),
    [modelos, vehiculoForm.marcaId],
  )

  const nombreEstado = (id) => estados.find((estado) => estado.id === id)?.nombre ?? `Estado ${id}`
  const marcaTicket = vehiculo ? marcas.find((marca) => marca.id === vehiculo.marcaId) : null
  const modeloTicket = vehiculo ? modelos.find((modelo) => modelo.id === vehiculo.modeloId) : null
  const problemaTicket = problemas.find((problema) => problema.id === orden?.problemaReportadoId)?.nombre

  async function guardarCliente(e) {
    e.preventDefault()
    setError('')
    const body = {
      nombreCompleto: clienteForm.nombreCompleto.trim(),
      telefono: clienteForm.telefono.trim() || null,
      correoElectronico: clienteForm.correoElectronico.trim() || null,
    }
    if (!body.nombreCompleto) {
      setError('El nombre del cliente es obligatorio.')
      return
    }
    setGuardando(true)
    try {
      const resultado = await api(cliente?.id ? `/clientes/${cliente.id}` : '/clientes', {
        method: cliente?.id ? 'PUT' : 'POST',
        body,
      })
      setCliente(resultado)
      setClienteForm({
        nombreCompleto: resultado.nombreCompleto,
        telefono: resultado.telefono ?? '',
        correoElectronico: resultado.correoElectronico ?? '',
      })
      setPaso(2)
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  async function guardarVehiculo(e) {
    e.preventDefault()
    setError('')
    const body = {
      placa: vehiculoForm.placa.trim().toUpperCase(),
      marcaId: Number(vehiculoForm.marcaId),
      modeloId: Number(vehiculoForm.modeloId),
      anioFabricacion: Number(vehiculoForm.anioFabricacion),
      clienteId: cliente.id,
    }
    if (!body.placa || body.placa.length > 20
      || !marcas.some((marca) => marca.id === body.marcaId)
      || !modelos.some((modelo) => modelo.id === body.modeloId && modelo.marcaId === body.marcaId)
      || !Number.isInteger(body.anioFabricacion) || body.anioFabricacion < 1886 || body.anioFabricacion > 2100) {
      setError('Revisa la placa, la marca, el modelo y el año de fabricación.')
      return
    }
    setGuardando(true)
    try {
      const resultado = await api(vehiculo?.id ? `/vehiculos/${vehiculo.id}` : '/vehiculos', {
        method: vehiculo?.id ? 'PUT' : 'POST',
        body,
      })
      setVehiculo(resultado)
      setVehiculoForm({
        placa: resultado.placa,
        marcaId: String(resultado.marcaId),
        modeloId: String(resultado.modeloId),
        anioFabricacion: Number(resultado.anioFabricacion),
      })
      setPaso(3)
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  async function crearOrden(e) {
    e.preventDefault()
    setError('')
    const lineas = detalles.map((detalle) => ({
      servicioId: Number(detalle.servicioId),
      cantidad: Number(detalle.cantidad),
    }))
    const serviciosIds = lineas.map((linea) => linea.servicioId)
    if (!problemas.some((problema) => problema.id === Number(problemaId))
      || !lineas.length
      || lineas.some((linea) => !Number.isInteger(linea.servicioId)
        || !servicios.some((servicio) => servicio.id === linea.servicioId)
        || !Number.isFinite(linea.cantidad) || linea.cantidad <= 0)
      || new Set(serviciosIds).size !== serviciosIds.length) {
      setError('Selecciona un problema y servicios únicos con cantidad mayor que cero.')
      return
    }
    setGuardando(true)
    try {
      const resultado = await api('/ordenes-trabajo', {
        method: 'POST',
        body: {
          vehiculoId: vehiculo.id,
          problemaReportadoId: Number(problemaId),
          detalles: lineas,
        },
      })
      setOrden(resultado)
      setMostrarTicket(false)
      setPaso(4)
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  function volverAEmpezar() {
    setPaso(1)
    setCliente(null)
    setVehiculo(null)
    setOrden(null)
    setMostrarTicket(false)
    setClienteForm(clienteVacio)
    setVehiculoForm(vehiculoVacio())
    setProblemaId('')
    setDetalles([detalleVacio()])
    setError('')
  }

  return (
    <>
      <header className="banner">
        <h1>Nueva orden</h1>
        <p>Registra un cliente nuevo, su vehículo, los servicios y entrega el ticket.</p>
      </header>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <ol className="wizard-pasos" aria-label="Pasos para crear una orden">
        {pasos.map((nombre, index) => {
          const numero = index + 1
          return (
            <li key={nombre} className={`${numero === paso ? 'actual' : ''} ${numero < paso ? 'completado' : ''}`}>
              <span>{numero < paso ? '✓' : numero}</span><b>{nombre}</b>
            </li>
          )
        })}
      </ol>

      {cargandoCatalogos ? <p role="status">Cargando catálogos…</p> : (
        <>
          {paso === 1 && (
            <form className="caja formulario wizard-formulario" onSubmit={guardarCliente}>
              <div><small>Paso 1 de 4</small><h2>Datos del cliente</h2><p>Registra a la persona que visita el taller por primera vez.</p></div>
              <label><span>Nombre completo</span>
                <input className="form-control" autoComplete="name" required maxLength={150}
                  value={clienteForm.nombreCompleto}
                  onChange={(e) => setClienteForm({ ...clienteForm, nombreCompleto: e.target.value })} />
              </label>
              <label><span>Teléfono</span>
                <input className="form-control" type="tel" autoComplete="tel" maxLength={25}
                  value={clienteForm.telefono}
                  onChange={(e) => setClienteForm({ ...clienteForm, telefono: e.target.value })} />
              </label>
              <label><span>Correo electrónico</span>
                <input className="form-control" type="email" autoComplete="email" maxLength={254}
                  value={clienteForm.correoElectronico}
                  onChange={(e) => setClienteForm({ ...clienteForm, correoElectronico: e.target.value })} />
              </label>
              <div className="wizard-acciones">
                <Link className="btn btn-outline-dark" to="/ordenes">Cancelar</Link>
                <button className="btn btn-rojo" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar y continuar'}</button>
              </div>
            </form>
          )}

          {paso === 2 && (
            <form className="caja formulario wizard-formulario" onSubmit={guardarVehiculo}>
              <div><small>Paso 2 de 4 · Cliente: {cliente?.nombreCompleto}</small><h2>Datos del vehículo</h2></div>
              <label><span>Placa</span>
                <input className="form-control" required maxLength={20} autoCapitalize="characters"
                  placeholder="Ej. M 123456" value={vehiculoForm.placa}
                  onChange={(e) => setVehiculoForm({ ...vehiculoForm, placa: e.target.value.toUpperCase() })} />
              </label>
              <label><span>Marca</span>
                <select className="form-select" required value={vehiculoForm.marcaId}
                  onChange={(e) => setVehiculoForm({ ...vehiculoForm, marcaId: e.target.value, modeloId: '' })}>
                  <option value="" disabled>Elige una marca</option>
                  {marcas.map((marca) => <option key={marca.id} value={marca.id}>{marca.nombre}</option>)}
                </select>
              </label>
              <label><span>Modelo</span>
                <select className="form-select" required disabled={!vehiculoForm.marcaId} value={vehiculoForm.modeloId}
                  onChange={(e) => setVehiculoForm({ ...vehiculoForm, modeloId: e.target.value })}>
                  <option value="" disabled>Elige un modelo</option>
                  {modelosDisponibles.map((modelo) => <option key={modelo.id} value={modelo.id}>{modelo.nombre}</option>)}
                </select>
              </label>
              <label><span>Año de fabricación</span>
                <input className="form-control" type="number" required min="1886" max="2100" step="1"
                  value={vehiculoForm.anioFabricacion}
                  onChange={(e) => setVehiculoForm({ ...vehiculoForm, anioFabricacion: e.target.value })} />
              </label>
              <div className="wizard-acciones">
                <button type="button" className="btn btn-outline-dark" disabled={guardando} onClick={() => setPaso(1)}>Atrás</button>
                <button className="btn btn-rojo" disabled={guardando || !marcas.length}>
                  {guardando ? 'Guardando…' : 'Guardar vehículo y continuar'}
                </button>
              </div>
            </form>
          )}

          {paso === 3 && (
            <form className="caja formulario wizard-formulario" onSubmit={crearOrden}>
              <div><small>Paso 3 de 4 · {vehiculo?.placa}</small><h2>Problema y servicios</h2></div>
              <label><span>Problema reportado</span>
                <select className="form-select" required value={problemaId} onChange={(e) => setProblemaId(e.target.value)}>
                  <option value="" disabled>Elige el motivo de la visita</option>
                  {problemas.map((problema) => <option key={problema.id} value={problema.id}>{problema.nombre}</option>)}
                </select>
              </label>
              <div className="wizard-lineas">
                <strong>Servicios a realizar</strong>
                {detalles.map((detalle, index) => {
                  const usadosPorOtros = detalles
                    .filter((_, otroIndex) => otroIndex !== index)
                    .map((otro) => Number(otro.servicioId))
                  return (
                    <div className="orden-detalle" key={index}>
                      <select className="form-select" required aria-label={`Servicio ${index + 1}`} value={detalle.servicioId}
                        onChange={(e) => setDetalles(detalles.map((actual, i) => i === index ? { ...actual, servicioId: e.target.value } : actual))}>
                        <option value="" disabled>Elige un servicio</option>
                        {servicios.filter((servicio) => !usadosPorOtros.includes(servicio.id) || servicio.id === Number(detalle.servicioId))
                          .map((servicio) => (
                            <option key={servicio.id} value={servicio.id}>
                              {servicio.nombre} · C$ {Number(servicio.precioBase).toLocaleString('es-NI', { minimumFractionDigits: 2 })}
                            </option>
                          ))}
                      </select>
                      <input className="form-control" type="number" required min="0.01" step="0.01"
                        aria-label={`Cantidad del servicio ${index + 1}`} value={detalle.cantidad}
                        onChange={(e) => setDetalles(detalles.map((actual, i) => i === index ? { ...actual, cantidad: e.target.value } : actual))} />
                      <button type="button" className="btn btn-outline-danger" disabled={detalles.length === 1}
                        onClick={() => setDetalles(detalles.filter((_, i) => i !== index))}>Quitar</button>
                    </div>
                  )
                })}
                <button type="button" className="btn btn-sm btn-outline-dark align-self-start"
                  disabled={detalles.length >= servicios.length}
                  onClick={() => setDetalles([...detalles, detalleVacio()])}>Agregar servicio</button>
              </div>
              <div className="wizard-acciones">
                <button type="button" className="btn btn-outline-dark" disabled={guardando} onClick={() => setPaso(2)}>Atrás</button>
                <button className="btn btn-rojo" disabled={guardando || !servicios.length || !problemas.length}>
                  {guardando ? 'Creando orden…' : 'Crear orden y generar ticket'}
                </button>
              </div>
            </form>
          )}

          {paso === 4 && orden && (
            <section className="caja wizard-final">
              <div><small>Paso 4 de 4</small><h2>Orden #{orden.id} creada</h2>
                <p>El ticket está listo para imprimir o guardar como PDF.</p></div>
              <div className="wizard-acciones">
                <Link className="btn btn-outline-dark" to="/ordenes">Ver órdenes</Link>
                <button type="button" className="btn btn-outline-dark" onClick={() => setMostrarTicket(true)}>Exportar ticket</button>
                <button type="button" className="btn btn-rojo" onClick={volverAEmpezar}>Registrar otro cliente</button>
              </div>
            </section>
          )}
        </>
      )}
      {mostrarTicket && orden && (
        <TicketOrden orden={orden} vehiculo={vehiculo} cliente={cliente}
          marca={marcaTicket} modelo={modeloTicket}
          problema={problemaTicket} estado={nombreEstado(orden.estadoOrdenId)}
          servicios={servicios} onCerrar={() => setMostrarTicket(false)} />
      )}
    </>
  )
}
