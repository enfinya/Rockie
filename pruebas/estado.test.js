// PRUEBAS · Ejecutar con npm test. Node incluye el ejecutor y las comprobaciones
// estrictas. Cada test crea su propia partida para no depender del orden.
import test from 'node:test'
import assert from 'node:assert/strict'
// Importamos las mismas reglas que usa main.js. No se necesita un emulador aquí.
import { nueva, avanzar, actuar, animo, validar } from '../src/estado.js'

// Usamos un reloj fijo para simular minutos sin esperar en tiempo real.
const inicio = 1000000

test('Los valores nunca superan los límites', () => {
  const p = nueva(inicio)
  // Diez repeticiones bastan para sobrepasar ambos extremos si falta el límite.
  for (let i = 0; i < 10; i++) {
    actuar(p, 'comer')
    actuar(p, 'mimo')
  }
  // equal compara tanto el valor como el tipo. El texto '0' no pasaría.
  assert.equal(p.hambre, 0)
  assert.equal(p.felicidad, 100)
})

test('Se conservan los segundos sobrantes entre actualizaciones', () => {
  const p = nueva(inicio)
  // A los 99 segundos se aplica un minuto y sobran 39 segundos.
  avanzar(p, inicio + 99000)
  // A los 120 solo han pasado 21 segundos más. Con el resto anterior suman 60.
  avanzar(p, inicio + 120000)
  // deepEqual compara las tres posiciones. Esperamos 25+2, 65−2 y 80−2.
  assert.deepEqual([p.hambre, p.energia, p.felicidad], [27, 63, 78])
})

test('Dormir recupera energía y agitar despierta a Rockie', () => {
  const p = nueva(inicio)
  actuar(p, 'dormir')
  // 600 000 ms son diez minutos. La energía subiría de 65 a 115 sin el tope.
  avanzar(p, inicio + 600000)
  assert.equal(p.energia, 100)
  assert.equal(animo(p), 'dormido')
  // El gesto debe despertarlo, bajar la felicidad de 80 a 70 y cambiar la cara.
  actuar(p, 'agitar')
  assert.equal(p.dormido, false)
  assert.equal(p.felicidad, 70)
  assert.equal(animo(p, 'agitar'), 'enfadado')
})

test('La partida sobrevive al guardado y se rechazan datos inválidos', () => {
  const p = nueva(inicio)
  // Simulamos el viaje a texto y de vuelta. Aquí probamos el formato JSON,
  // el almacenamiento real se comprueba por separado en Android.
  assert.ok(validar(JSON.parse(JSON.stringify(p))))
  // Los tres puntos copian la partida. Sustituimos un campo por cada prueba
  // para aislar qué dato causa el rechazo.
  assert.ok(!validar({ ...p, energia: -2 }))
  assert.ok(!validar({ ...p, sensor: 'sí' }))
  // También contemplamos la ausencia completa del objeto.
  assert.ok(!validar(null))
})

test('Una ausencia larga no produce valores fuera de rango', () => {
  const p = nueva(inicio)
  // Simulamos un día entero sin abrir la aplicación.
  avanzar(p, inicio + 86400000)
  // El hambre tiene prioridad aunque la energía y la felicidad también sean bajas.
  assert.equal(animo(p), 'hambre')
  // validar comprueba todos los rangos y tipos. Después verificamos el mínimo de energía.
  assert.ok(validar(p))
  assert.equal(p.energia, 0)
})
