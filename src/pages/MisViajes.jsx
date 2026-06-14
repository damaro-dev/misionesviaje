import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { formatFecha, formatHora, formatPrecio } from '../lib/format'
import { traducirError } from '../lib/errors'

const ESTADOS = {
  pendiente: 'Pendiente',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
}

export default function MisViajes() {
  const { user } = useAuth()
  const [misViajes, setMisViajes] = useState([])
  const [misReservas, setMisReservas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const cargar = async () => {
      setLoading(true)
      setError(null)

      const [viajesRes, reservasRes] = await Promise.all([
        supabase
          .from('viajes')
          .select('*, reservas(id, estado, pasajero:usuarios(nombre, telefono))')
          .eq('conductor_id', user.id)
          .order('fecha', { ascending: true }),
        supabase
          .from('reservas')
          .select('*, viaje:viajes(*, conductor:usuarios(nombre, telefono))')
          .eq('pasajero_id', user.id)
          .order('created_at', { ascending: false }),
      ])

      if (viajesRes.error) setError(traducirError(viajesRes.error))
      else setMisViajes(viajesRes.data || [])

      if (reservasRes.error) setError(traducirError(reservasRes.error))
      else setMisReservas(reservasRes.data || [])

      setLoading(false)
    }

    cargar()
  }, [user.id])

  const responderReserva = async (reservaId, estado) => {
    setError(null)
    const { error } = await supabase.from('reservas').update({ estado }).eq('id', reservaId)

    if (error) {
      setError(traducirError(error))
      return
    }

    setMisViajes((prev) =>
      prev.map((viaje) => ({
        ...viaje,
        reservas: viaje.reservas?.map((reserva) =>
          reserva.id === reservaId ? { ...reserva, estado } : reserva,
        ),
      })),
    )

    if (estado === 'aceptada') {
      const viaje = misViajes.find((v) => v.reservas?.some((r) => r.id === reservaId))
      if (viaje && viaje.asientos_disponibles > 0) {
        const nuevosAsientos = viaje.asientos_disponibles - 1
        const { error: viajeError } = await supabase
          .from('viajes')
          .update({ asientos_disponibles: nuevosAsientos })
          .eq('id', viaje.id)

        if (!viajeError) {
          setMisViajes((prev) =>
            prev.map((v) =>
              v.id === viaje.id ? { ...v, asientos_disponibles: nuevosAsientos } : v,
            ),
          )
        }
      }
    }
  }

  if (loading) {
    return (
      <div className="page">
        <p className="loading">Cargando tus viajes...</p>
      </div>
    )
  }

  return (
    <div className="page mis-viajes-page">
      <h1>Mis viajes</h1>

      {error && <p className="error">{error}</p>}

      <section>
        <h2>Viajes que publicaste</h2>
        {misViajes.length === 0 ? (
          <p className="muted">Todavía no publicaste ningún viaje.</p>
        ) : (
          <div className="viajes-list">
            {misViajes.map((viaje) => (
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
                  <span>💺 {viaje.asientos_disponibles} disponible(s)</span>
                </div>

                {viaje.reservas && viaje.reservas.length > 0 ? (
                  <ul className="reservas-list">
                    {viaje.reservas.map((reserva) => (
                      <li key={reserva.id}>
                        <div className="reserva-info">
                          <span>{reserva.pasajero?.nombre || 'Pasajero'}</span>
                          <span className={`badge badge-${reserva.estado}`}>
                            {ESTADOS[reserva.estado] || reserva.estado}
                          </span>
                        </div>
                        <div className="reserva-acciones">
                          {reserva.estado === 'pendiente' && (
                            <>
                              <button
                                className="btn btn-small btn-primary"
                                onClick={() => responderReserva(reserva.id, 'aceptada')}
                              >
                                Aceptar
                              </button>
                              <button
                                className="btn btn-small btn-secondary"
                                onClick={() => responderReserva(reserva.id, 'rechazada')}
                              >
                                Rechazar
                              </button>
                            </>
                          )}
                          <Link className="btn btn-small btn-secondary" to={`/chat/${reserva.id}`}>
                            Chat
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Sin solicitudes todavía.</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>Tus reservas como pasajero</h2>
        {misReservas.length === 0 ? (
          <p className="muted">No solicitaste ningún viaje todavía.</p>
        ) : (
          <div className="viajes-list">
            {misReservas.map((reserva) => (
              <div className="card viaje-card" key={reserva.id}>
                <div className="viaje-ruta">
                  {reserva.viaje?.origen} <span aria-hidden="true">→</span> {reserva.viaje?.destino}
                </div>
                <div className="viaje-info">
                  <span>📅 {formatFecha(reserva.viaje?.fecha)}</span>
                  <span>🕒 {formatHora(reserva.viaje?.hora)}</span>
                </div>
                <div className="viaje-info">
                  <span>💰 ${formatPrecio(reserva.viaje?.precio_por_persona)}</span>
                  <span className={`badge badge-${reserva.estado}`}>
                    {ESTADOS[reserva.estado] || reserva.estado}
                  </span>
                </div>
                <div className="viaje-conductor">
                  Conductor: {reserva.viaje?.conductor?.nombre || 'N/D'}
                </div>
                <Link className="btn btn-secondary btn-block" to={`/chat/${reserva.id}`}>
                  Abrir chat
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
