import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { CIUDADES_MISIONES } from '../lib/ciudades'
import { calcularPrecioMaximo } from '../lib/distancias'
import { traducirError } from '../lib/errors'

const HOY = new Date().toISOString().slice(0, 10)

export default function Publicar() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    origen: '',
    destino: '',
    fecha: '',
    hora: '',
    asientos_disponibles: '1',
    precio_por_persona: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const precioMaximo = calcularPrecioMaximo(form.origen, form.destino)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!form.origen || !form.destino) {
      setError('Elegí origen y destino.')
      return
    }
    if (form.origen === form.destino) {
      setError('El origen y el destino deben ser distintos.')
      return
    }

    const precioPorPersona = Number(form.precio_por_persona)
    if (!precioPorPersona || precioPorPersona <= 0) {
      setError('Ingresá un precio válido.')
      return
    }
    if (precioPorPersona > precioMaximo) {
      setError(`El precio por persona no puede superar $${precioMaximo.toLocaleString('es-AR')}.`)
      return
    }

    const asientosDisponibles = Number(form.asientos_disponibles)

    setLoading(true)

    const { error } = await supabase.from('viajes').insert({
      conductor_id: user.id,
      origen: form.origen,
      destino: form.destino,
      fecha: form.fecha,
      hora: form.hora,
      asientos_disponibles: asientosDisponibles,
      precio_por_persona: precioPorPersona,
    })

    setLoading(false)

    if (error) {
      setError(traducirError(error))
      return
    }

    navigate('/mis-viajes')
  }

  return (
    <div className="page publicar-page">
      <h1>Publicar un viaje</h1>

      <form className="card form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="origen">Origen</label>
          <select id="origen" name="origen" value={form.origen} onChange={handleChange} required>
            <option value="">Seleccionar ciudad...</option>
            {CIUDADES_MISIONES.map((ciudad) => (
              <option key={ciudad} value={ciudad}>
                {ciudad}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="destino">Destino</label>
          <select
            id="destino"
            name="destino"
            value={form.destino}
            onChange={handleChange}
            required
          >
            <option value="">Seleccionar ciudad...</option>
            {CIUDADES_MISIONES.map((ciudad) => (
              <option key={ciudad} value={ciudad}>
                {ciudad}
              </option>
            ))}
          </select>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="fecha">Fecha</label>
            <input
              id="fecha"
              name="fecha"
              type="date"
              value={form.fecha}
              onChange={handleChange}
              min={HOY}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="hora">Hora</label>
            <input
              id="hora"
              name="hora"
              type="time"
              value={form.hora}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="asientos_disponibles">Asientos disponibles</label>
          <select
            id="asientos_disponibles"
            name="asientos_disponibles"
            value={form.asientos_disponibles}
            onChange={handleChange}
          >
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="precio_por_persona">
            Precio por persona (máx. ${precioMaximo.toLocaleString('es-AR')})
          </label>
          <input
            id="precio_por_persona"
            name="precio_por_persona"
            type="number"
            inputMode="numeric"
            min="0"
            max={precioMaximo}
            step="100"
            placeholder="Ej: 5000"
            value={form.precio_por_persona}
            onChange={handleChange}
            required
          />
          <small className="hint">
            El precio sugerido no puede superar ${precioMaximo.toLocaleString('es-AR')} por
            pasajero.
          </small>
        </div>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Publicando...' : 'Publicar viaje'}
        </button>
      </form>
    </div>
  )
}
