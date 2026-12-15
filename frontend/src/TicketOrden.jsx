import { useState } from 'react'

const dinero = (valor) => `C$ ${Number(valor).toLocaleString('es-NI', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const fecha = (valor) => new Date(`${valor.replace(/Z$/, '')}Z`).toLocaleString('es-NI')
const escaparHtml = (valor) => String(valor ?? '').replace(/[&<>"']/g, (caracter) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[caracter])

export default function TicketOrden({ orden, vehiculo, cliente, marca, modelo, problema, estado, servicios, onCerrar }) {
  const nombreServicio = (id) => servicios.find((servicio) => servicio.id === id)?.nombre ?? `Servicio ${id}`
  const [errorExportacion, setErrorExportacion] = useState('')

  function exportarPdf() {
    setErrorExportacion('')
    const ventana = window.open('', '_blank')
    if (!ventana) {
      setErrorExportacion('El navegador bloqueó la ventana de impresión. Permite ventanas emergentes e inténtalo otra vez.')
      return
    }

    const filas = orden.detalles.map((detalle) => `
      <tr>
        <td>${escaparHtml(nombreServicio(detalle.servicioId))}</td>
        <td class="cantidad">${escaparHtml(detalle.cantidad)}</td>
        <td class="importe">${escaparHtml(dinero(detalle.precioUnitarioAplicado))}</td>
        <td class="importe">${escaparHtml(dinero(detalle.subtotal))}</td>
      </tr>
    `).join('')
    const vehiculoTexto = [
      vehiculo?.placa,
      marca?.nombre,
      modelo?.nombre,
    ].filter(Boolean).join(' · ')

    ventana.opener = null
    ventana.document.open()
    ventana.document.write(`<!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Ticket de orden ${escaparHtml(orden.id)}</title>
          <style>
            @page { size: A4 portrait; margin: 14mm; }
            * { box-sizing: border-box; }
            body { margin: 0; color: #202124; font: 12px Arial, Helvetica, sans-serif; }
            main { width: 100%; max-width: 182mm; margin: 0 auto; }
            header { display: flex; align-items: center; gap: 12px; padding-bottom: 14px; border-bottom: 2px solid #d7191f; }
            header .marca { flex: 1; }
            header h1 { margin: 0; font-size: 19px; }
            header p { margin: 4px 0 0; color: #5f6368; }
            header .numero { font-size: 14px; font-weight: 700; text-align: right; }
            h2 { margin: 18px 0 10px; font-size: 16px; }
            .datos { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; margin: 0 0 20px; }
            .dato { min-width: 0; padding: 8px 0; border-bottom: 1px solid #dadce0; overflow-wrap: anywhere; }
            .dato.ancho { grid-column: 1 / -1; }
            .dato span { display: block; margin-bottom: 3px; color: #5f6368; font-size: 10px; text-transform: uppercase; }
            .dato strong { font-weight: 600; }
            table { width: 100%; border-collapse: collapse; table-layout: fixed; }
            thead { display: table-header-group; }
            tfoot { display: table-row-group; }
            tr { break-inside: avoid; page-break-inside: avoid; }
            th, td { padding: 9px 7px; border-bottom: 1px solid #dadce0; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
            th { background: #f1f3f4; font-size: 10px; text-transform: uppercase; }
            th:first-child, td:first-child { width: 46%; }
            th:nth-child(2), td:nth-child(2) { width: 10%; }
            th:nth-child(3), td:nth-child(3) { width: 22%; }
            th:nth-child(4), td:nth-child(4) { width: 22%; }
            .cantidad { text-align: center; }
            .importe { text-align: right; white-space: nowrap; overflow-wrap: normal; }
            tfoot th { background: #fff; border-top: 2px solid #202124; border-bottom: 0; font-size: 13px; text-transform: none; }
            tfoot th:last-child { text-align: right; white-space: nowrap; }
            footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #dadce0; color: #5f6368; font-size: 10px; }
            @media screen {
              body { padding: 24px; background: #f1f3f4; }
              main { max-width: 800px; padding: 32px; background: #fff; box-shadow: 0 2px 12px #0002; }
            }
          </style>
        </head>
        <body>
          <main>
            <header>
              <div class="marca"><h1>Taller Mecánico</h1><p>Comprobante de servicio</p></div>
              <div class="numero">ORDEN #${escaparHtml(orden.id)}</div>
            </header>
            <h2>Ticket de trabajo</h2>
            <section class="datos">
              <div class="dato"><span>Fecha de ingreso</span><strong>${escaparHtml(fecha(orden.fechaIngreso))}</strong></div>
              <div class="dato"><span>Estado</span><strong>${escaparHtml(estado)}</strong></div>
              <div class="dato"><span>Cliente</span><strong>${escaparHtml(cliente?.nombreCompleto ?? 'No disponible')}</strong></div>
              <div class="dato"><span>Teléfono</span><strong>${escaparHtml(cliente?.telefono || 'No registrado')}</strong></div>
              <div class="dato"><span>Vehículo</span><strong>${escaparHtml(vehiculoTexto || 'No disponible')}</strong></div>
              <div class="dato"><span>Año</span><strong>${escaparHtml(vehiculo?.anioFabricacion ?? 'No disponible')}</strong></div>
              <div class="dato ancho"><span>Problema reportado</span><strong>${escaparHtml(problema ?? 'No disponible')}</strong></div>
            </section>
            <table>
              <thead><tr><th>Servicio</th><th>Cant.</th><th>Precio unit.</th><th>Subtotal</th></tr></thead>
              <tbody>${filas}</tbody>
              <tfoot><tr><th colspan="3">Total</th><th>${escaparHtml(dinero(orden.total))}</th></tr></tfoot>
            </table>
            <footer>Este comprobante detalla los servicios asociados a la orden. El total corresponde al registrado por el taller.</footer>
          </main>
        </body>
      </html>`)
    ventana.document.close()
    ventana.onafterprint = () => ventana.close()
    ventana.focus()
    ventana.print()
  }

  return (
    <div className="ticket-fondo">
      <section className="ticket-imprimir caja" role="dialog" aria-modal="true" aria-labelledby="ticket-titulo">
        <header className="ticket-cabecera">
          <img src="/engrane.svg" alt="" />
          <div><b>Taller Mecánico</b><small>Comprobante de servicio</small></div>
          <strong>ORDEN #{orden.id}</strong>
        </header>
        <hr />
        <h2 id="ticket-titulo">Ticket de trabajo</h2>
        <div className="ticket-datos">
          <p><small>Fecha de ingreso</small><b>{fecha(orden.fechaIngreso)}</b></p>
          <p><small>Estado</small><b>{estado}</b></p>
          <p><small>Cliente</small><b>{cliente?.nombreCompleto ?? 'No disponible'}</b></p>
          <p><small>Teléfono</small><b>{cliente?.telefono || 'No registrado'}</b></p>
          <p><small>Vehículo</small><b>{vehiculo?.placa ?? 'No disponible'} · {marca?.nombre ?? ''} {modelo?.nombre ?? ''}</b></p>
          <p><small>Año</small><b>{vehiculo?.anioFabricacion ?? 'No disponible'}</b></p>
          <p className="ticket-ancho"><small>Problema reportado</small><b>{problema ?? 'No disponible'}</b></p>
        </div>
        <div className="table-responsive">
          <table className="table table-sm ticket-lineas">
            <thead><tr><th>Servicio</th><th>Cant.</th><th>Precio unit.</th><th>Subtotal</th></tr></thead>
            <tbody>
              {orden.detalles.map((detalle) => (
                <tr key={detalle.id ?? detalle.servicioId}>
                  <td>{nombreServicio(detalle.servicioId)}</td>
                  <td>{detalle.cantidad}</td>
                  <td>{dinero(detalle.precioUnitarioAplicado)}</td>
                  <td>{dinero(detalle.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><th colSpan="3">Total</th><th>{dinero(orden.total)}</th></tr></tfoot>
          </table>
        </div>
        <p className="ticket-nota">Este comprobante detalla los servicios asociados a la orden. El total corresponde al registrado por el taller.</p>
        <div className="ticket-acciones">
          <button type="button" className="btn btn-rojo" onClick={exportarPdf}>Imprimir / Guardar como PDF</button>
          {onCerrar && <button type="button" className="btn btn-outline-dark" onClick={onCerrar}>Cerrar</button>}
        </div>
        {errorExportacion && <div className="alert alert-danger mt-3 mb-0" role="alert">{errorExportacion}</div>}
      </section>
    </div>
  )
}
