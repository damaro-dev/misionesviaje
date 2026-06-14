import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { formatHora } from '../lib/format'
import { traducirError } from '../lib/errors'

export default function Chat() {
  const { reservaId } = useParams()
  const { user } = useAuth()

  const [mensajes, setMensajes] = useState([])
  const [texto, setTexto] = useState('')
  const [loading, setLoading] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    let activo = true

    const cargarMensajes = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('mensajes')
        .select('*')
        .eq('reserva_id', reservaId)
        .order('created_at', { ascending: true })

      if (!activo) return

      if (error) setError(traducirError(error))
      else setMensajes(data || [])
      setLoading(false)
    }

    cargarMensajes()

    const channel = supabase
      .channel(`mensajes-reserva-${reservaId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensajes',
          filter: `reserva_id=eq.${reservaId}`,
        },
        (payload) => {
          setMensajes((prev) => [...prev, payload.new])
        },
      )
      .subscribe()

    return () => {
      activo = false
      supabase.removeChannel(channel)
    }
  }, [reservaId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  const enviarMensaje = async (e) => {
    e.preventDefault()
    const contenido = texto.trim()
    if (!contenido) return

    setEnviando(true)
    setError(null)

    const { error } = await supabase.from('mensajes').insert({
      reserva_id: reservaId,
      emisor_id: user.id,
      contenido,
    })

    setEnviando(false)

    if (error) setError(traducirError(error))
    else setTexto('')
  }

  return (
    <div className="page chat-page">
      <div className="chat-header">
        <Link to="/mis-viajes" className="back-link">
          ← Volver
        </Link>
        <h1>Chat del viaje</h1>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="chat-mensajes">
        {loading ? (
          <p className="loading">Cargando mensajes...</p>
        ) : mensajes.length === 0 ? (
          <p className="muted">Todavía no hay mensajes. ¡Escribí el primero!</p>
        ) : (
          mensajes.map((mensaje) => (
            <div
              key={mensaje.id}
              className={`mensaje ${mensaje.emisor_id === user.id ? 'propio' : 'ajeno'}`}
            >
              <p>{mensaje.contenido}</p>
              <span className="hora">{formatHora(mensaje.created_at)}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input" onSubmit={enviarMensaje}>
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribí un mensaje..."
          aria-label="Mensaje"
        />
        <button type="submit" className="btn btn-primary" disabled={enviando || !texto.trim()}>
          Enviar
        </button>
      </form>
    </div>
  )
}
