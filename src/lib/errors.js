const TRADUCCIONES = [
  ['Invalid login credentials', 'El email o la contraseña son incorrectos.'],
  ['User already registered', 'Ya existe una cuenta registrada con ese email.'],
  ['Email not confirmed', 'Tenés que confirmar tu email antes de iniciar sesión.'],
  ['Password should be at least', 'La contraseña debe tener al menos 6 caracteres.'],
  ['Unable to validate email address', 'El email ingresado no es válido.'],
  ['Email rate limit exceeded', 'Se superó el límite de envío de emails. Probá de nuevo más tarde.'],
  ['For security purposes', 'Por seguridad, esperá unos segundos antes de volver a intentarlo.'],
  ['duplicate key value violates unique constraint', 'Ya existe un registro con esos datos.'],
  ['violates row-level security policy', 'No tenés permiso para realizar esta acción.'],
  ['violates foreign key constraint', 'Los datos ingresados no son válidos.'],
  ['violates check constraint', 'Los datos ingresados no cumplen con los valores permitidos.'],
  ['Failed to fetch', 'No se pudo conectar con el servidor. Revisá tu conexión a internet.'],
]

export function traducirError(error) {
  const mensaje = typeof error === 'string' ? error : error?.message

  if (!mensaje) return 'Ocurrió un error inesperado. Intentá nuevamente.'

  const encontrada = TRADUCCIONES.find(([clave]) =>
    mensaje.toLowerCase().includes(clave.toLowerCase()),
  )

  return encontrada ? encontrada[1] : 'Ocurrió un error. Intentá nuevamente.'
}
