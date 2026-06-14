import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { CIUDADES_MISIONES } from '../lib/ciudades'
import { formatFecha, formatHora, formatPrecio } from '../lib/format'
import { traducirError } from '../lib/errors'

export default function Viajes() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [viajes, setViajes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState(null)
  const [solicitandoId, setSolicitandoId] = useState(null)

  const origen = searchParams.get('origen') || ''
  const destino = searchParams.get('destino') || ''
  const fecha = searchParams.get('fecha') || ''

  useEffect(() => {
    const fetchViajes = async () => {
      setLoading(true)
      setError(null)

      let query = supabase
        .from('viajes')
        .select('*, conductor:usuarios(nombre, telefono)')
        .gt('asientos_disponibles', 0)
        .order('fecha', { ascending: true })
        .order('hora', { ascending: true })

      if (origen) query = query.eq('origen', origen)
      if (destino) query = query.eq('destino', destino)
      if (fecha) query = query.eq('fecha', fecha)
      else query = query.gte('fecha', new Date().toISOString().slice(0, 10))

      const { data, error } = await query

      if (error) setError(traducirError(error))
      else setViajes(data || [])
      setLoading(false)
    }

    fetchViajes()
  }, [origen, destino, fecha])

  const actualizarFiltro = (campo, valor) => {
    const next = new URLSearchParams(searchParams)
    if (valor) next.set(campo, valor)
    else next.delete(campo)
    setSearchParams(next)
  }

  const solicitarLugar = async (viaje) => {
    if (!user) {
      navigate('/login')
      return
    }

    setSolicitandoId(viaje.id)
    setMensaje(null)
    setError(null)

    const { error } = await supabase.from('reservas').insert({
      viaje_id: viaje.id,
      pasajero_id: user.id,
      estado: 'pendiente',
    })

    setSolicitandoId(null)

    if (error) setError(traducirError(error))
    else setMensaje('Solicitud enviada. Podés ver el estado en "Mis viajes".')
  }

  return (
    <div className="page viajes-page">
      <h1>Viajes disponibles</h1>

      <div className="card filtros">
        <div className="field">
          <label htmlFor="f-origen">Origen</label>
          <select
            id="f-origen"
            value={origen}
            onChange={(e) => actualizarFiltro('origen', e.target.value)}
          >
            <option value="">Cualquier ciudad</option>
            {CIUDADES_MISIONES.map((ciudad) => (
              <option key={ciudad} value={ciudad}>
                {ciudad}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="f-destino">Destino</label>
          <select
            id="f-destino"
            value={destino}
            onChange={(e) => actualizarFiltro('destino', e.target.value)}
          >
            <option value="">Cualquier ciudad</option>
            {CIUDADES_MISIONES.map((ciudad) => (
              <option key={ciudad} value={ciudad}>
                {ciudad}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="f-fecha">Fecha</label>
          <input
            id="f-fecha"
            type="date"
            value={fecha}
            onChange={(e) => actualizarFiltro('fecha', e.target.value)}
          />
        </div>
      </div>

      {mensaje && <p className="success">{mensaje}</p>}
      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="loading">Cargando viajes...</p>
      ) : viajes.length === 0 ? (
        <p className="muted">No se encontraron viajes con esos criterios.</p>
      ) : (
        <div className="viajes-list">
          {viajes.map((viaje) => (
            <div className="card viaje-card" key={viaje.id}>
              <div className="viaje-ruta">
                {viaje.origen} <span aria-hidden="true">→</span> {viaje.destino}
              </div>
              <div className="viaje-info">
                <span>📅 {formatFecha(viaje.fecha)}</span>
                <span>🕒 {formatHora(viaje.hora)}</span>
              </div>
              <div className="viaje-info">
                <span>💰 ${formatPrecio(viaje.precio_por_persona)}</span>
                <span>💺 {viaje.asientos_disponibles} lugar(es)</span>
              </div>
              <div className="viaje-conductor">Conductor: {viaje.conductor?.nombre || 'N/D'}</div>
              <button
                className="btn btn-primary btn-block"
                onClick={() => solicitarLugar(viaje)}
                disabled={solicitandoId === viaje.id || user?.id === viaje.conductor_id}
              >
                {user?.id === viaje.conductor_id
                  ? 'Es tu viaje'
                  : solicitandoId === viaje.id
                    ? 'Enviando...'
                    : 'Solicitar lugar'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
