// REGLAS DE ROCKIE · Aquí p significa partida. No dependemos de p5 ni de Capacitor.
// Las funciones exportadas se comparten entre la aplicación y las pruebas.
// Separamos las reglas del dibujo para poder probarlas sin un teléfono.
export function nueva(ahora) {
  // Cada llamada crea un objeto independiente. Los niveles van de 0 a 100.
  return {
    // Hambre alta significa que necesita comida. En energía y felicidad, más es mejor.
    hambre: 25, felicidad: 80, energia: 65,
    // Empieza despierto y con las dos interacciones del teléfono activadas.
    dormido: false, vibrar: true, sensor: true,
    // nacimiento sirve para contar días y permanece fijo. actualizado marca
    // hasta qué instante ya hemos contabilizado los cambios de las barras.
    nacimiento: ahora, actualizado: ahora
  }
}

// Comprobamos los datos antes de usarlos como tamaños o fechas.
export function validar(datos) {
  // Agrupamos los campos por tipo para aplicar a todos la misma comprobación.
  const niveles = ['hambre', 'felicidad', 'energia']
  const opciones = ['dormido', 'vibrar', 'sensor']
  // El primer && evita consultar propiedades de null. every exige que todos
  // los campos pasen la prueba. datos[k] accede a cada propiedad por su nombre.
  return datos && niveles.every(k => Number.isInteger(datos[k]) && datos[k] >= 0 && datos[k] <= 100)
    // Las opciones deben ser booleanos reales. El texto 'false' sería verdadero en un if.
    && opciones.every(k => typeof datos[k] === 'boolean')
    // Los tiempos se guardan como enteros en milisegundos. La actualización
    // puede coincidir con el nacimiento de Rockie, pero nunca ser anterior.
    && Number.isSafeInteger(datos.nacimiento) && datos.nacimiento > 0
    && Number.isSafeInteger(datos.actualizado) && datos.actualizado >= datos.nacimiento
}

// Primero recortamos por arriba con min y luego por abajo con max.
// Por ejemplo, −5 da 0 y 105 da 100. El reloj y los botones comparten este límite.
function limitar(numero) {
  return Math.max(0, Math.min(100, numero))
}

// Calculamos minutos completos incluso si Android cerró la aplicación.
// Dejamos el resto de segundos para el siguiente cálculo.
// Modificamos la partida recibida. Quien llama a avanzar ya ve los nuevos niveles.
export function avanzar(p, ahora) {
  // Restamos dos instantes en milisegundos y redondeamos hacia abajo.
  // Al cabo de 99 segundos ha pasado un minuto completo.
  const minutos = Math.floor((ahora - p.actualizado) / 60000)
  // También evitamos aplicar minutos negativos si el reloj del teléfono retrocede.
  if (minutos < 1) return
  // En el ejemplo adelantamos la marca 60 segundos. Quedan 39 acumulados
  // y bastan otros 21 segundos para que cambien las barras.
  p.actualizado += minutos * 60000
  // El hambre sube un punto por minuto, incluso durante el sueño.
  p.hambre = limitar(p.hambre + minutos)
  // El operador ? elige la tasa por minuto. Dormido recupera cinco puntos,
  // despierto pierde uno. Multiplicamos una vez aunque hayan pasado días.
  p.energia = limitar(p.energia + minutos * (p.dormido ? 5 : -1))
  // Dormir mantiene la felicidad. Estar despierto la reduce un punto por minuto.
  if (!p.dormido) p.felicidad = limitar(p.felicidad - minutos)
}

// Una sacudida despierta a Rockie. Para comer debe estar despierto.
export function actuar(p, accion) {
  // El signo ! invierte el booleano. Así el mismo botón permite dormir y despertar.
  if (accion === 'dormir') p.dormido = !p.dormido
  // La sacudida se procesa antes de comprobar el sueño porque puede despertarlo.
  if (accion === 'agitar') {
    p.dormido = false
    p.felicidad = limitar(p.felicidad - 10)
  }
  // Si sigue dormido, ignoramos los cuidados incluso si se llama desde fuera del botón.
  if (p.dormido) return
  // Comer resta hambre y una caricia suma felicidad. Ninguna acción cambia el reloj.
  if (accion === 'comer') p.hambre = limitar(p.hambre - 20)
  if (accion === 'mimo') p.felicidad = limitar(p.felicidad + 10)
}

// Primero se ve la reacción al gesto y después la necesidad más urgente.
// Esta consulta devuelve una palabra que utilizan la cara y el bocadillo.
// Cada return termina la función. El orden resuelve estados simultáneos.
export function animo(p, gesto) {
  if (p.dormido) return 'dormido'
  // Las reacciones breves se muestran aunque la mascota necesite cuidados.
  if (gesto === 'agitar') return 'enfadado'
  if (gesto === 'mimo' || gesto === 'comer') return 'feliz'
  // Si tiene hambre y poca energía a la vez, primero pide comida.
  // Los límites son inclusivos. Con 75 de hambre ya cambia de expresión.
  if (p.hambre >= 75) return 'hambre'
  if (p.energia <= 20) return 'cansado'
  if (p.felicidad <= 30) return 'triste'
  // Es la expresión de reposo cuando ninguna condición anterior se cumple.
  return 'normal'
}
