export function obtenerSesion() {
  const sesion = JSON.parse(localStorage.getItem('sesion'))
  return sesion && new Date(sesion.expira) > new Date() ? sesion : null
}

export async function api(ruta, { method = 'GET', body } = {}) {
  const sesion = obtenerSesion()
  const headers = { 'Content-Type': 'application/json' }
  if (sesion) headers.Authorization = `Bearer ${sesion.token}`

  const res = await fetch(`/api${ruta}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  // Token vencido o inválido: volver al login
  if (res.status === 401 && sesion) {
    localStorage.removeItem('sesion')
    window.location.assign('/login')
  }

  const datos = await res.json().catch(() => null)
  if (!res.ok) {
    const mensaje = datos?.detail ?? datos?.title ?? (
      res.status === 403
        ? 'No tienes permiso para realizar esta acción.'
        : res.status === 404
          ? 'No se encontró el registro solicitado.'
          : 'No se pudo conectar con la API. Revisa que esté corriendo.'
    )
    throw new Error(mensaje)
  }
  return datos
}
