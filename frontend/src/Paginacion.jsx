export default function Paginacion({ datos }) {
  return (
    <nav className="paginador" aria-label="Paginación de resultados">
      <small>Mostrando {datos.desde}–{datos.hasta} de {datos.total}</small>
      <label>
        Por página
        <select className="form-select form-select-sm" value={datos.tamano}
          onChange={(e) => datos.cambiarTamano(e.target.value)} aria-label="Resultados por página">
          {[5, 10, 25, 50, 100].map((cantidad) => <option key={cantidad} value={cantidad}>{cantidad}</option>)}
        </select>
      </label>
      <div className="paginador-controles">
        <button type="button" className="btn btn-sm btn-outline-dark" disabled={datos.pagina <= 1}
          onClick={() => datos.cambiarPagina(datos.pagina - 1)} aria-label="Página anterior">Anterior</button>
        <span aria-live="polite">Página {datos.pagina} de {datos.totalPaginas}</span>
        <button type="button" className="btn btn-sm btn-outline-dark" disabled={datos.pagina >= datos.totalPaginas}
          onClick={() => datos.cambiarPagina(datos.pagina + 1)} aria-label="Página siguiente">Siguiente</button>
      </div>
    </nav>
  )
}
