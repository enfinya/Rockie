// PUNTO DE ENTRADA · Conecta la pantalla con la partida.
// Preferences guarda texto, Haptics solicita vibraciones y Motion entrega
// muestras del acelerómetro. Cada módulo se importa por su nombre.
import { Preferences } from '@capacitor/preferences'
import { Haptics } from '@capacitor/haptics'
import { Motion } from '@capacitor/motion'
// Las reglas se pueden ejecutar sin pantalla. El dibujo recibe el ánimo y la acción de tocar.
import { actuar, avanzar, animo, nueva, validar } from './estado.js'
import { dibujar } from './sketch.js'

// El selector sigue la sintaxis CSS. buscar('#dia') devuelve el elemento con id dia.
const buscar = selector => document.querySelector(selector)
// Una sola clave identifica la partida. v1 distingue la versión del formato guardado.
const clave = 'rockie.v1'
// Date.now() devuelve milisegundos. La partida inicial se sustituye si hay otra válida.
let mascota = nueva(Date.now())
// El gesto y su temporizador viven solo en esta sesión. Así no se repite
// la última animación cuando el usuario vuelve a abrir la aplicación.
let gesto = ''
let temporizador
// Este indicador interno protege los datos. Es independiente de los permisos de Android.
let guardarPermitido = true

// Si la lectura falla, evitamos sobrescribir la partida anterior.
async function cargar() {
  try {
    // await espera la respuesta sin bloquear la interfaz. Las llaves extraen
    // la propiedad value del objeto recibido.
    const { value } = await Preferences.get({ key: clave })
    // En el primer arranque no hay clave. Mantenemos los valores iniciales.
    if (value === null) return
    // JSON.parse reconstruye el objeto. Un texto mal formado salta al catch.
    const partida = JSON.parse(value)
    // Aunque sea JSON válido podría faltar un nivel o tener un tipo incorrecto.
    if (!validar(partida)) throw new Error('Partida inválida')
    mascota = partida
  } catch {
    // Seguimos jugando en memoria. Al reiniciar volveremos a intentar la lectura.
    guardarPermitido = false
    buscar('#aviso').textContent = 'Error de lectura. Juegas sin guardar. Vuelve a abrir la app.'
  }
}

// Encadenamos escrituras para que varios toques rápidos se guarden en orden.
// La promesa ya resuelta permite tratar el primer guardado igual que los siguientes.
let pendiente = Promise.resolve()
function guardar() {
  if (!guardarPermitido) return
  // Tomamos una copia en texto antes de esperar. Si se pulsa otro botón
  // mientras tanto, ese segundo cambio tendrá su propia copia en la cola.
  const value = JSON.stringify(mascota)
  // then espera al paso anterior. Devolver la promesa de set hace que
  // la siguiente escritura espere también a esta.
  pendiente = pendiente.then(() => Preferences.set({ key: clave, value }))
    // Capturar el fallo permite que la cola continúe con el próximo guardado.
    .catch(() => { buscar('#aviso').textContent = 'No se pudo guardar el último cambio.' })
}

// Cada clave coincide con un resultado de animo() en estado.js.
const frases = {
  normal: '¡Hola! Soy Rockie.',
  feliz: '¡La vida es dura. Yo también!',
  dormido: 'Zzz…',
  cansado: 'Hoy he sido una piedra muy ocupada.',
  triste: '¿Me das una caricia?',
  hambre: 'Me comería una montaña.',
  enfadado: '¡Deja de agitarme!'
}

// El DOM y el dibujo consultan el mismo estado de ánimo.
function mostrar() {
  // Esta función actualiza el HTML. p5 vuelve a dibujar la cara por su cuenta.
  const estado = animo(mascota, gesto)
  // Comer y acariciar comparten sonrisa, pero al comer hay un mensaje especial.
  // textContent escribe texto literal sin interpretarlo como HTML.
  buscar('#frase').textContent = gesto === 'comer' ? '¡Ñam, ñam!' : frases[estado]
  // 24 × 60 × 60 × 1000 = 86 400 000 ms. Solo contamos jornadas completas.
  const dias = Math.floor((Date.now() - mascota.nacimiento) / 86400000)
  // La partida empieza en el día 1. Si el reloj retrocede evitamos mostrar un día negativo.
  buscar('#dia').textContent = 'Día ' + Math.max(1, dias + 1)
  // El orden del array debe coincidir con las tres filas de index.html.
  const valores = [mascota.hambre, mascota.felicidad, mascota.energia]
  document.querySelectorAll('#barras label').forEach((fila, i) => {
    // i empieza en 0. La misma cifra alimenta la barra y su porcentaje escrito.
    fila.querySelector('progress').value = valores[i]
    fila.querySelector('output').value = valores[i] + '%'
  })
  // Solo sustituimos el span para conservar el icono de la luna.
  buscar('#dormir span').textContent = mascota.dormido ? 'Despertar' : 'Dormir'
  // disabled impide tanto pulsar el botón como activarlo mediante su método click().
  buscar('#comer').disabled = mascota.dormido || mascota.hambre === 0
  buscar('#mimo').disabled = mascota.dormido
}

// Todos los controles siguen este recorrido, incluida la sacudida del móvil.
function jugar(accion) {
  // Primero aplicamos el tiempo transcurrido bajo el estado anterior.
  // Por ejemplo, los minutos dormidos recuperan energía antes de despertar.
  avanzar(mascota, Date.now())
  actuar(mascota, accion)
  // Guardamos el gesto aparte porque dura menos que el cambio de nivel.
  gesto = accion
  // La pantalla responde enseguida y la escritura continúa de forma asíncrona.
  mostrar()
  guardar()

  // Una reacción dura dos segundos. Un gesto nuevo sustituye al anterior.
  // Sin cancelar el temporizador anterior, dos caricias seguidas podrían hacer
  // que el primer temporizador cortara la segunda sonrisa antes de tiempo.
  clearTimeout(temporizador)
  temporizador = setTimeout(() => {
    // Al borrar el gesto vuelve a tener prioridad la necesidad más urgente.
    // Solo cambia la presentación, por eso aquí no hace falta volver a guardar.
    gesto = ''
    mostrar()
  }, 2000)

  // Respetamos la preferencia del usuario antes de llamar al plugin.
  if (mascota.vibrar) {
    // La duración se expresa en milisegundos. Reservamos el pulso largo para el enfado.
    Haptics.vibrate({ duration: accion === 'agitar' ? 180 : 45 })
      // Si la vibración falla, el cambio de la partida ya está hecho.
      .catch(() => { buscar('#aviso').textContent = 'Vibración no disponible.' })
  }
}

// El módulo de un vector en reposo ronda 9,8 por la gravedad.
// Exigimos un pico mayor y dejamos dos segundos entre reacciones.
// Con cero como último instante, la primera sacudida puede registrarse enseguida.
let ultimaSacudida = 0
function detectar(evento) {
  // Desactivar la opción hace que ignoremos las muestras. También evitamos
  // despertar a Rockie al mover el teléfono con los ajustes abiertos o la app oculta.
  if (!mascota.sensor || document.hidden || buscar('dialog').open) return
  const a = evento.accelerationIncludingGravity
  // Algunos dispositivos envían ejes vacíos. Los tres tienen que ser números finitos.
  if (!a || ![a.x, a.y, a.z].every(Number.isFinite)) return
  // hypot calcula √(x² + y² + z²) en m/s². Usar la longitud permite agitar
  // en cualquier dirección. El umbral 22 es experimental. Un único pico basta.
  if (Math.hypot(a.x, a.y, a.z) > 22 && Date.now() - ultimaSacudida > 2000) {
    // Anotamos el momento para descartar otros picos del mismo gesto.
    ultimaSacudida = Date.now()
    jugar('agitar')
  }
}

async function iniciar() {
  // Primero recuperamos la partida, después aplicamos el tiempo fuera de la app
  // y por último mostramos y guardamos el resultado.
  await cargar()
  avanzar(mascota, Date.now())
  mostrar()
  guardar()
  // Pasamos funciones para que el dibujo consulte el ánimo actual en cada fotograma.
  // Tocar el canvas reutiliza el botón de caricia y respeta su estado desactivado.
  dibujar(() => animo(mascota, gesto), () => buscar('#mimo').click())

  // Cada id coincide con el nombre de la acción que entiende actuar().
  for (const id of ['comer', 'mimo', 'dormir']) {
    // La flecha aplaza jugar hasta el clic. Llamarla aquí ejecutaría la acción al arrancar.
    buscar('#' + id).onclick = () => jugar(id)
  }
  // showModal abre los ajustes y bloquea la interacción con la pantalla de fondo.
  buscar('#ajustes').onclick = () => buscar('dialog').showModal()
  // Los ids de las casillas también son nombres de propiedades de la partida.
  for (const opcion of ['vibrar', 'sensor']) {
    const casilla = buscar('#' + opcion)
    // checked representa el valor booleano. Al cargar reflejamos la opción guardada.
    casilla.checked = mascota[opcion]
    casilla.onchange = () => {
      // Cada cambio se guarda inmediatamente. Cerrar solo oculta el diálogo.
      mascota[opcion] = casilla.checked
      guardar()
    }
  }

  // Al volver del segundo plano recuperamos el tiempo transcurrido.
  function actualizar() {
    // Conservamos la marca de tiempo para saber si se ha aplicado algún minuto.
    const anterior = mascota.actualizado
    avanzar(mascota, Date.now())
    // Si no pasó un minuto completo evitamos actualizar el DOM y escribir en memoria.
    if (mascota.actualizado !== anterior) {
      mostrar()
      guardar()
    }
  }
  // Revisamos cada cinco segundos. Android puede pausar el intervalo,
  // por eso medimos el tiempo de juego con Date.now().
  setInterval(actualizar, 5000)
  // El evento se dispara tanto al ocultar como al recuperar la pantalla.
  document.addEventListener('visibilitychange', actualizar)
  // Registramos una escucha durante la vida de esta página. El evento accel
  // llama a detectar por cada muestra. El registro podría funcionar sin recibir datos.
  Motion.addListener('accel', detectar).catch(() => {
    buscar('#aviso').textContent = 'No se pudo activar el sensor de movimiento.'
  })
}

// Este módulo se carga desde index.html una vez construido el documento.
iniciar()
