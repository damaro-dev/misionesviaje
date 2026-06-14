import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CIUDADES_MISIONES } from '../lib/ciudades'

export default function Home() {
  const navigate = useNavigate()
  const [origen, setOrigen] = useState('')
  const [destino, setDestino] = useState('')
  const [fecha, setFecha] = useState('')

  const buscar = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (origen) params.set('origen', origen)
    if (destino) params.set('destino', destino)
    if (fecha) params.set('fecha', fecha)
    navigate(`/viajes?${params.toString()}`)
  }

  return (
    <div className="page home-page">
      <section className="hero">
        <h1>Viajá por Misiones, compartiendo</h1>
        <p>Encontrá conductores que ya hacen tu recorrido o publicá tu propio viaje.</p>
      </section>

      <form className="card search-form" onSubmit={buscar}>
        <div className="field">
          <label htmlFor="origen">Origen</label>
          <select id="origen" value={origen} onChange={(e) => setOrigen(e.target.value)}>
            <option value="">Cualquier ciudad</option>
            {CIUDADES_MISIONES.map((ciudad) => (
              <option key={ciudad} value={ciudad}>
                {ciudad}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="destino">Destino</label>
          <select id="destino" value={destino} onChange={(e) => setDestino(e.target.value)}>
            <option value="">Cualquier ciudad</option>
            {CIUDADES_MISIONES.map((ciudad) => (
              <option key={ciudad} value={ciudad}>
                {ciudad}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="fecha">Fecha</label>
          <input
            id="fecha"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Buscar viajes
        </button>
      </form>

      <section className="cta-publicar">
        <p>¿Vas a hacer este viaje en tu auto?</p>
        <Link to="/publicar" className="btn btn-secondary btn-block">
          Publicar un viaje
        </Link>
      </section>
    </div>
  )
}
