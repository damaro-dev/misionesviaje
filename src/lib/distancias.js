// Tarifa de referencia para limitar el precio por persona en viajes en auto
// (sin el adicional de terminal que se cobra en colectivo).
const TARIFA_POR_KM = 107

const DISTANCIAS_DESDE_POSADAS = {
  'Santa Ana': 30,
  Apóstoles: 65,
  Oberá: 90,
  'Leandro N. Alem': 100,
  'Jardín América': 120,
  'Aristóbulo del Valle': 150,
  Eldorado: 185,
  'San Vicente': 200,
  Montecarlo: 210,
  'Puerto Iguazú': 300,
}

const DISTANCIA_MAXIMA_KM = Math.max(...Object.values(DISTANCIAS_DESDE_POSADAS))

export function calcularPrecioMaximo(origen, destino) {
  let distanciaKm = DISTANCIA_MAXIMA_KM

  if (origen === 'Posadas' && DISTANCIAS_DESDE_POSADAS[destino]) {
    distanciaKm = DISTANCIAS_DESDE_POSADAS[destino]
  } else if (destino === 'Posadas' && DISTANCIAS_DESDE_POSADAS[origen]) {
    distanciaKm = DISTANCIAS_DESDE_POSADAS[origen]
  }

  return distanciaKm * TARIFA_POR_KM
}
