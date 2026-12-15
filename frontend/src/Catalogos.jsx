import { useCallback, useEffect, useState } from 'react'
import { api, obtenerSesion } from './api'
import Paginacion from './Paginacion'
import usePaginacion from './usePaginacion'

// [campo, etiqueta, tipo, obligatorio, máximo de letras]
const catalogos = {
  marcas: { nueva: 'Nueva', cosa: 'marca', ejemplo: 'Ej. Toyota', titulo: 'Marcas', campos: [['nombre', 'Nombre de la marca', 'text', true, 100], ['paisOrigen', 'País de origen', 'text', false, 100]] },
  modelos: { nueva: 'Nuevo', cosa: 'modelo', ejemplo: 'Ej. Yaris', titulo: 'Modelos', campos: [['marcaId', 'Marca', 'marca', true], ['nombre', 'Nombre del modelo', 'text', true, 100], ['descripcion', 'Descripción', 'text', false, 250]] },
  servicios: { nueva: 'Nuevo', cosa: 'servicio', ejemplo: 'Ej. Cambio de aceite', titulo: 'Servicios', campos: [['nombre', 'Nombre del servicio', 'text', true, 120], ['descripcion', 'Descripción', 'text', false, 500], ['precioBase', 'Precio base', 'number', true]] },
  'problemas-reportados': { nueva: 'Nuevo', cosa: 'problema', ejemplo: 'Ej. Ruido en los frenos', titulo: 'Problemas reportados', campos: [['nombre', 'Nombre del problema', 'text', true, 120], ['descripcion', 'Descripción', 'text', false, 500]] },
}

const ayudas = {
  marcas: 'Las marcas de carros que atiende el taller. Se eligen al registrar un vehículo.',
  modelos: 'Los modelos de cada marca. Se eligen al registrar un vehículo.',
  servicios: 'Los trabajos que ofrece el taller y su precio. Se agregan a las órdenes.',
  'problemas-reportados': 'Los motivos por los que un cliente trae su carro. Se eligen al crear una orden.',
}

export function Tabla({ ruta, config = catalogos[ruta] }) {
  const { campos, nueva, cosa, ejemplo } = config
  const admin = obtenerSesion()?.rol === 'Administrador'
  const [filas, setFilas] = useState([])
  const [marcas, setMarcas] = useState([])
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const filtradas = filas.filter((f) =>
    (f.nombre ?? f.nombreCompleto).toLowerCase().includes(busqueda.toLowerCase()))
  const paginacion = usePaginacion(filtradas)

  const cargar = useCallback(
    () => api(`/${ruta}`).then(setFilas).catch((e) => setError(e.message)),
    [ruta],
  )

  useEffect(() => {
    cargar()
    if (ruta === 'modelos') api('/marcas').then(setMarcas).catch((e) => setError(e.message))
  }, [ruta, cargar])

  async function guardar(e) {
    e.preventDefault()
    setError('')
    try {
      await api(form.id ? `/${ruta}/${form.id}` : `/${ruta}`, { method: form.id ? 'PUT' : 'POST',
        // Los campos opcionales vacíos se envían como null
        body: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v])),
      })
      setForm({})
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Eliminar este registro?')) return
    setError('')
    try {
      await api(`/${ruta}/${id}`, { method: 'DELETE' })
      setForm({})
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  const mostrar = (fila, campo) =>
    campo === 'marcaId' ? marcas.find((m) => m.id === fila.marcaId)?.nombre
      : campo === 'precioBase' ? `C$ ${fila[campo].toLocaleString('es-NI', { minimumFractionDigits: 2 })}`
      : fila[campo]

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className={admin ? 'dos-columnas' : ''}>
      {admin && (
        <form className="caja formulario" onSubmit={guardar}>
          <h2>{form.id ? `Editar ${cosa}` : `${nueva} ${cosa}`}</h2>
          {campos.map(([campo, etiqueta, tipo, obligatorio, maximo]) => {
            const props = {
              className: 'form-control',
              required: obligatorio,
              value: form[campo] ?? '',
              onChange: (e) => setForm({ ...form, [campo]: e.target.value === '' ? '' : tipo === 'number' || tipo === 'marca' ? Number(e.target.value) : e.target.value }),
            }
            return (
              <label key={campo}>
                <span>{etiqueta}</span>
                {tipo === 'number' && <em>C$</em>}
                {tipo === 'marca' ? (
                  <select {...props}>
                    <option value="" disabled hidden>Elige una marca</option>
                    {marcas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                  </select>
                ) : (
                  <input {...props} type={tipo} maxLength={maximo} min="0" step="0.01"
                    className={tipo === 'number' ? 'form-control precio' : 'form-control'}
                    placeholder={campo === campos.find((c) => c[0].startsWith('nombre'))[0] ? ejemplo : tipo === 'number' ? '0.00' : ''} />
                )}
              </label>
            )
          })}
          <button className="btn btn-rojo">{form.id ? 'Guardar cambios' : `Agregar ${cosa}`}</button>
          {form.id && <button type="button" className="btn btn-outline-dark" onClick={() => setForm({})}>Cancelar</button>}
        </form>
      )}

      <div className="caja table-responsive">
        <input className="form-control buscador" type="search" placeholder={`Buscar ${cosa}`} aria-label={`Buscar ${cosa}`}
          value={busqueda} onChange={(e) => { setBusqueda(e.target.value); paginacion.cambiarPagina(1) }} />
        <table className="table table-hover align-middle">
          <thead>
            <tr>{campos.map(([c, etiqueta]) => <th key={c}>{etiqueta}</th>)}{admin && <th />}</tr>
          </thead>
          <tbody>
            {paginacion.elementos.map((fila) => (
              <tr key={fila.id}>
                {campos.map(([c]) => <td key={c}>{mostrar(fila, c)}</td>)}
                {admin && (
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-dark me-2" onClick={() => setForm(fila)}>Editar</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(fila.id)}>Eliminar</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {filtradas.length === 0 && <p>No hay registros que coincidan con la búsqueda.</p>}
        <Paginacion datos={paginacion} />
      </div>
      </div>
    </>
  )
}

export default function Catalogos() {
  const [actual, setActual] = useState('marcas')
  return (
    <>
      <header className="banner"><h1>Catálogos</h1><p>Marcas, modelos, servicios y más del taller.</p></header>
      <div className="d-flex flex-wrap gap-2 mb-3">
        {Object.entries(catalogos).map(([ruta, c]) => (
          <button key={ruta} className={`btn ${ruta === actual ? 'btn-rojo' : 'btn-outline-dark'}`} onClick={() => setActual(ruta)}>
            {c.titulo}
          </button>
        ))}
      </div>
      <p className="ayuda">{ayudas[actual]}</p>
      <Tabla key={actual} ruta={actual} />
    </>
  )
}
