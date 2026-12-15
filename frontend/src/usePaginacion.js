import { useState } from 'react'

export default function usePaginacion(elementos, tamanoInicial = 10) {
  const [pagina, setPagina] = useState(1)
  const [tamano, setTamano] = useState(tamanoInicial)
  const total = elementos.length
  const totalPaginas = Math.max(1, Math.ceil(total / tamano))
  const paginaActual = Math.min(pagina, totalPaginas)
  const inicio = (paginaActual - 1) * tamano

  return {
    elementos: elementos.slice(inicio, inicio + tamano),
    pagina: paginaActual,
    tamano,
    total,
    totalPaginas,
    desde: total ? inicio + 1 : 0,
    hasta: Math.min(inicio + tamano, total),
    cambiarPagina: setPagina,
    cambiarTamano: (nuevoTamano) => {
      setTamano(Number(nuevoTamano))
      setPagina(1)
    },
  }
}
