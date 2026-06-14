export function formatFecha(fecha) {
  if (!fecha) return ''
  const date = new Date(`${fecha}T00:00:00`)
  const texto = date.toLocaleDateString('es-AR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function formatHora(valor) {
  if (!valor) return ''
  if (valor.includes('T') || valor.includes('-')) {
    return new Date(valor).toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  return valor.slice(0, 5)
}

export function formatPrecio(precio) {
  return Number(precio || 0).toLocaleString('es-AR')
}
