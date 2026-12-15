import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, obtenerSesion } from './api'
import Paginacion from './Paginacion'
import usePaginacion from './usePaginacion'

const anioActual = new Date().getFullYear()
const formularioVacio = { placa: '', marcaId: '', modeloId: '', anioFabricacion: anioActual, clienteId: '' }

export default function Vehiculos() {
  const admin = obtenerSesion()?.rol === 'Administrador'
  const [vehiculos, setVehiculos] = useState([])
  const [marcas, setMarcas] = useState([])
  const [modelos, setModelos] = useState([])
  const [clientes, setClientes] = useState([])
  const [form, setForm] = useState(formularioVacio)
  const [busqueda, setBusqueda] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    setError('')
    setCargando(true)
    try {
      const [lista, listaMarcas, listaModelos, listaClientes] = await Promise.all([
        api('/vehiculos'), api('/marcas'), api('/modelos'), api('/clientes'),
      ])
      setVehiculos(lista)
      setMarcas(listaMarcas)
      setModelos(listaModelos)
      setClientes(listaClientes)
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const modelosDisponibles = useMemo(
    () => modelos.filter((modelo) => modelo.marcaId === Number(form.marcaId)),
    [modelos, form.marcaId],
  )

  async function guardar(e) {
    e.preventDefault()
    setError('')
    const placa = form.placa.trim().toUpperCase()
    const anio = Number(form.anioFabricacion)
    const marcaId = Number(form.marcaId)
    const modeloId = Number(form.modeloId)
    const clienteId = Number(form.clienteId)
    if (!placa || placa.length > 20 || !marcas.some((m) => m.id === marcaId)
      || !modelos.some((m) => m.id === modeloId && m.marcaId === marcaId)
      || !clientes.some((c) => c.id === clienteId)
      || !Number.isInteger(anio) || anio < 1886 || anio > 2100) {
      setError('Revisa la placa, la marca, el modelo, el cliente y el año de fabricación.')
      return
    }

    try {
      const id = form.id
      await api(id ? `/vehiculos/${id}` : '/vehiculos', {
        method: id ? 'PUT' : 'POST',
        body: { placa, marcaId, modeloId, anioFabricacion: anio, clienteId },
      })
      setForm(formularioVacio)
      await cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Desactivar este vehículo?')) return
    setError('')
    try {
      await api(`/vehiculos/${id}`, { method: 'DELETE' })
      if (form.id === id) setForm(formularioVacio)
      await cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  const buscar = (lista, id) => lista.find((fila) => fila.id === id)
  const textoBusqueda = busqueda.trim().toLocaleLowerCase()
  const filtrados = vehiculos.filter((v) => {
    const texto = [v.placa, buscar(marcas, v.marcaId)?.nombre, buscar(modelos, v.modeloId)?.nombre,
      buscar(clientes, v.clienteId)?.nombreCompleto, v.anioFabricacion].join(' ').toLocaleLowerCase()
    return texto.includes(textoBusqueda)
  })
  const paginacion = usePaginacion(filtrados)

  return (
    <>
      <header className="banner"><h1>Vehículos</h1><p>Datos de los vehículos y sus propietarios.</p></header>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className={admin ? 'dos-columnas' : ''}>
        {admin && (
          <form className="caja formulario" onSubmit={guardar}>
            <h2>{form.id ? 'Editar vehículo' : 'Registrar vehículo'}</h2>
            <label>
              <span>Placa</span>
              <input className="form-control" required maxLength={20} autoCapitalize="characters"
                placeholder="Ej. M 123456" value={form.placa}
                onChange={(e) => setForm({ ...form, placa: e.target.value.toUpperCase() })} />
            </label>
            <label>
              <span>Marca</span>
              <select className="form-select" required value={form.marcaId}
                onChange={(e) => setForm({ ...form, marcaId: e.target.value, modeloId: '' })}>
                <option value="" disabled>Elige una marca</option>
                {marcas.map((marca) => <option key={marca.id} value={marca.id}>{marca.nombre}</option>)}
              </select>
            </label>
            <label>
              <span>Modelo</span>
              <select className="form-select" required value={form.modeloId} disabled={!form.marcaId}
                onChange={(e) => setForm({ ...form, modeloId: e.target.value })}>
                <option value="" disabled>Elige un modelo</option>
                {modelosDisponibles.map((modelo) => <option key={modelo.id} value={modelo.id}>{modelo.nombre}</option>)}
              </select>
            </label>
            <label>
              <span>Año de fabricación</span>
              <input className="form-control" type="number" required min="1886" max="2100" step="1"
                value={form.anioFabricacion} onChange={(e) => setForm({ ...form, anioFabricacion: e.target.value })} />
            </label>
            <label>
              <span>Cliente</span>
              <select className="form-select" required value={form.clienteId}
                onChange={(e) => setForm({ ...form, clienteId: e.target.value })}>
                <option value="" disabled>Elige un cliente</option>
                {clientes.map((cliente) => <option key={cliente.id} value={cliente.id}>{cliente.nombreCompleto}</option>)}
              </select>
            </label>
            <button className="btn btn-rojo" disabled={!marcas.length || !clientes.length}>
              {form.id ? 'Guardar cambios' : 'Registrar vehículo'}
            </button>
            {form.id && <button type="button" className="btn btn-outline-dark" onClick={() => setForm(formularioVacio)}>Cancelar</button>}
            {(!marcas.length || !clientes.length) && <small className="text-muted">Primero registra al menos una marca y un cliente.</small>}
          </form>
        )}

        <section className="caja table-responsive" aria-label="Lista de vehículos">
          <input className="form-control buscador" type="search" placeholder="Buscar por placa, modelo o cliente"
            aria-label="Buscar vehículos" value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); paginacion.cambiarPagina(1) }} />
          {cargando ? <p role="status">Cargando vehículos…</p> : (
            <table className="table table-hover align-middle">
              <thead><tr><th>Placa</th><th>Vehículo</th><th>Año</th><th>Cliente</th>{admin && <th />}</tr></thead>
              <tbody>
                {paginacion.elementos.map((vehiculo) => (
                  <tr key={vehiculo.id}>
                    <td><b>{vehiculo.placa}</b></td>
                    <td>{buscar(marcas, vehiculo.marcaId)?.nombre ?? 'Marca no disponible'} {buscar(modelos, vehiculo.modeloId)?.nombre ?? 'Modelo no disponible'}</td>
                    <td>{vehiculo.anioFabricacion}</td>
                    <td>{buscar(clientes, vehiculo.clienteId)?.nombreCompleto ?? 'Cliente no disponible'}</td>
                    {admin && <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-outline-dark me-2" onClick={() => setForm({ ...vehiculo, anioFabricacion: Number(vehiculo.anioFabricacion) })}>Editar</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(vehiculo.id)}>Desactivar</button>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!cargando && filtrados.length === 0 && <p>No hay vehículos que coincidan con la búsqueda.</p>}
          {!cargando && <Paginacion datos={paginacion} />}
        </section>
      </div>
    </>
  )
}
