// DIBUJO Y ANIMACIÓN · p5 se ocupa del lienzo. Los niveles cambian en estado.js.
import p5 from 'p5'

// El dibujo usa coordenadas fijas. CSS adapta el lienzo al ancho del móvil.
// estado y acariciar son funciones de main.js. La primera consulta el ánimo
// y la segunda se ejecuta al tocar cualquier punto del lienzo.
export function dibujar(estado, acariciar) {
  // En el modo instancia, p agrupa las herramientas de p5. Aquí p representa
  // al dibujante, mientras que en estado.js representa la partida.
  new p5(p => {
    const tinta = '#2b2921'
    // p5 llama a setup una vez y después repite draw para formar la animación.
    p.setup = () => {
      // El origen está arriba a la izquierda. X crece hacia la derecha e Y hacia abajo.
      // El centro horizontal está en 360 / 2 = 180.
      const lienzo = p.createCanvas(360, 280)
      // parent coloca el canvas dentro del div con id escena.
      lienzo.parent('escena')
      // elt permite acceder al elemento HTML real para darle nombre y asignarle un clic.
      lienzo.elt.setAttribute('aria-label', 'Rockie, una piedra con una plantita')
      lienzo.elt.onclick = acariciar
      // Apuntamos a 24 fotogramas por segundo. El reloj de la animación es independiente.
      p.frameRate(24)
      // Redondeamos las uniones del trazo para suavizar las esquinas de los destellos.
      p.strokeJoin(p.ROUND)
    }

    // Estrellas de cuatro puntas con un pequeño cambio de tamaño.
    function brillo(x, y, tam) {
      // push guarda el estilo y las coordenadas. pop los recupera al terminar.
      p.push()
      // Movemos el origen al centro de la estrella. tam = 1 mantiene su tamaño original.
      p.translate(x, y)
      p.scale(tam)
      p.strokeWeight(2)
      p.fill('#ffc54f')
      // Entre beginShape y endShape definimos un contorno punto a punto.
      p.beginShape()
      for (let i = 0; i < 8; i++) {
        // Alternamos cuatro puntas largas con cuatro entrantes cortos.
        // El resto de dividir i por 2 vale cero en las posiciones pares.
        const radio = i % 2 === 0 ? 13 : 4
        // Una vuelta mide 2π radianes. Entre ocho puntos hay π/4, es decir, 45 grados.
        const angulo = i * Math.PI / 4
        // Coseno proyecta el radio sobre X y seno sobre Y. El factor 1,25 alarga la figura.
        p.vertex(radio * Math.cos(angulo), radio * Math.sin(angulo) * 1.25)
      }
      // CLOSE une la última esquina con la primera.
      p.endShape(p.CLOSE)
      p.pop()
    }

    // draw sitúa el origen en la base de Rockie. Las alturas hacia la cabeza
    // tienen coordenadas Y negativas. Todas las medidas son locales al personaje.
    function piedra() {
      // El contexto 2D de p5 permite trazar curvas cúbicas con dos puntos de control.
      const ctx = p.drawingContext
      // Usamos curvas irregulares para que parezca una roca redondeada.
      p.strokeWeight(4)
      p.fill('#b6b3a5')
      // beginPath inicia un contorno nuevo. moveTo coloca el lápiz sin dejar una línea.
      ctx.beginPath()
      ctx.moveTo(-109, -17)
      // Cada curva usa tres pares (x, y). Los dos primeros guían la curvatura
      // y el último fija el destino. El inicio es el final del tramo anterior.
      ctx.bezierCurveTo(-111,-44,-80,-110,-54,-127)
      // Recorremos la parte superior de izquierda a derecha.
      ctx.bezierCurveTo(-35,-140,16,-142,42,-134)
      // Bajamos por el costado derecho y volvemos por la base en dos tramos.
      ctx.bezierCurveTo(72,-124,116,-48,107,-20)
      ctx.bezierCurveTo(102,6,54,1,7,3)
      ctx.bezierCurveTo(-42,4,-106,8,-109,-17)
      // Cerramos el camino, pintamos el interior y repasamos el borde por encima.
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      // Sombra y reflejos planos para dar volumen.
      p.noStroke()
      p.fill('#918f84')
      // Un segundo camino cubre la base y el lateral derecho. Al rellenar sin
      // repasar el borde, el cambio de gris parece una sombra sobre la roca.
      ctx.beginPath()
      ctx.moveTo(-105,-14)
      ctx.bezierCurveTo(-18,-5,96,-10,70,-108)
      ctx.bezierCurveTo(90,-82,111,-40,105,-20)
      ctx.bezierCurveTo(100,5,39,-1,7,1)
      ctx.bezierCurveTo(-51,2,-99,5,-105,-14)
      ctx.fill()
      // Dos trazos claros sugieren que la luz viene de arriba a la izquierda.
      p.stroke('#e1ded0')
      p.strokeWeight(7)
      p.line(-68,-95,-54,-111)
      p.line(-43,-117,-39,-119)
      // Quitamos el contorno para que los tres círculos parezcan motas de piedra.
      p.noStroke()
      p.fill('#827f74')
      p.circle(-84,-29,7)
      p.circle(-74,-34,4)
      p.circle(59,-96,6)

      // El brote identifica a Rockie incluso cuando está dormido.
      p.stroke(tinta)
      p.strokeWeight(3)
      p.fill('#95b566')
      // El tallo parte del borde superior. Cada p.bezier incluye el punto de inicio,
      // los dos de control y el final. Las dos curvas forman la hoja izquierda.
      p.line(0,-140,0,-154)
      p.bezier(0,-149,-21,-144,-28,-159,-29,-166)
      p.bezier(-29,-166,-10,-170,0,-159,0,-149)
      // La hoja derecha se rellena con el verde actual del contexto.
      ctx.beginPath()
      ctx.moveTo(0,-153)
      ctx.bezierCurveTo(1,-172,18,-180,34,-179)
      ctx.bezierCurveTo(32,-163,21,-151,0,-153)
      ctx.fill()
    }

    // modo es el ánimo del fotograma y t son segundos desde el inicio del dibujo.
    function cara(modo, t) {
      // Cansancio y sueño comparten ojos cerrados. Tristeza y enfado comparten boca.
      const duerme = modo === 'dormido' || modo === 'cansado'
      const feliz = modo === 'feliz'
      const triste = modo === 'triste' || modo === 'enfadado'
      // Reflejamos las coordenadas para dibujar ambos lados de la cara.
      for (const lado of [-1, 1]) {
        // lado vale −1 o 1. Solo invertimos X para poner una mejilla a cada lado.
        p.noStroke()
        p.fill('#ed9980')
        p.ellipse(50*lado,-47,23,11)
        // Volvemos a activar el trazo oscuro para los ojos.
        p.stroke(tinta)
        p.strokeWeight(4)
        p.noFill()
        const x = 35 * lado
        // Los arcos se indican en radianes. De π a 2π se dibuja la mitad superior.
        if (feliz) p.arc(x,-61,17,17,p.PI,p.TWO_PI)
        // El resto de t entre 4 vuelve a cero cada cuatro segundos. Durante los
        // primeros 0,14 segundos se cierran los ojos para simular el parpadeo.
        else if (duerme || t % 4 < 0.14) p.arc(x,-63,16,8,0,p.PI)
        else {
          p.fill(tinta)
          // Un óvalo oscuro y un círculo blanco desplazado forman el ojo y su reflejo.
          p.ellipse(x,-64,9,15)
          p.noStroke()
          p.fill('white')
          p.circle(x-2,-68,4)
        }
        // Restauramos la tinta después del reflejo. Las cejas se inclinan hacia el centro.
        p.stroke(tinta)
        if (modo === 'enfadado') p.line(x+lado*9,-84,x-lado*7,-76)
      }

      // La boca y los símbolos cambian según el estado.
      p.noFill()
      // El hambre abre la boca. Invertir el semicírculo cambia sonrisa por tristeza.
      if (modo === 'hambre') p.ellipse(0,-49,14,18)
      else if (triste) p.arc(0,-43,23,14,p.PI,p.TWO_PI)
      else p.arc(0,-55,23,17,0,p.PI)
      // Los símbolos se rellenan sin perfil para que se lean a este tamaño.
      p.noStroke()
      p.fill(tinta)
      p.textSize(24)
      // El seno oscila entre −1 y 1. Las letras flotan seis unidades arriba y abajo.
      if (duerme) p.text('z Z',67,-127-6*Math.sin(t*2))
      if (feliz) {
        p.fill('#b6412b')
        p.text('♥',62,-134)
      }
    }

    // Orden de las capas en cada fotograma. Primero el suelo y los adornos,
    // después la silueta y finalmente la cara.
    p.draw = () => {
      // Convertimos milisegundos en segundos para animar con tiempo real incluso
      // cuando el dispositivo dibuja menos de 24 fotogramas por segundo.
      const t = p.millis() / 1000
      // Consultamos el estado una sola vez para que todos los gestos coincidan.
      const modo = estado()
      // Borramos el fotograma anterior dejando ver el papel de fondo de la página.
      p.clear()
      p.noStroke()
      p.fill('#dcd1af')
      // Esta sombra permanece quieta aunque la mascota salte.
      p.ellipse(180,237,269,29)
      p.stroke(tinta)
      // La primera estrella varía entre 90 % y 110 %. Las otras mantienen el tamaño.
      brillo(53,115,1 + 0.1*Math.sin(t*3))
      brillo(306,86,0.8)
      brillo(323,112,0.45)

      // Unas hierbas y pequeñas marcas a ras del suelo.
      p.strokeWeight(2.5)
      // Repetimos tres briznas y una línea horizontal a ambos lados de la sombra.
      for (const x of [49, 313]) {
        p.line(x,226,x-7,217)
        p.line(x,226,x+2,211)
        p.line(x,226,x+9,220)
        p.line(x-13,237,x+5,237)
      }
      p.line(81,254,106,254)
      p.line(251,259,264,259)

      // El origen se sitúa en la base. Así la respiración no mueve el suelo.
      // El valor absoluto impide que el salto atraviese el suelo. Su altura máxima es 16.
      const salto = modo === 'feliz' ? 16*Math.abs(Math.sin(t*6)) : 0
      // El temblor alterna cinco unidades a cada lado. El 40 controla la rapidez.
      const temblor = modo === 'enfadado' ? 5*Math.sin(t*40) : 0
      p.push()
      // Sumar el temblor mueve la roca de lado. Restar el salto la hace subir.
      p.translate(180+temblor,234-salto)
      // Mantenemos el ancho y variamos la altura un 1,8 % alrededor de la base.
      p.scale(1,1+0.018*Math.sin(t*2))
      // La cara comparte las transformaciones de la piedra para moverse con ella.
      piedra()
      cara(modo,t)
      // Recuperamos el sistema de coordenadas del escenario.
      p.pop()
    }
  })
}

