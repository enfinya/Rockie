# Rockie · PR1

Mascota de bolsillo para Android. El dibujo se genera en p5.js y los controles son HTML y CSS. No necesita cuenta ni un servidor para jugar.

## Cómo usarla

- Pulsa Comer para bajar 20 puntos de hambre. Con el estómago lleno se desactiva.
- Toca el dibujo o Acariciar para ganar 10 puntos de felicidad.
- Pulsa Dormir y luego Despertar. Mientras duerme no come ni acepta caricias.
- Una sacudida detectada despierta a Rockie y resta 10 puntos de felicidad. Los ajustes permiten desactivar el sensor o la vibración por separado.
- Por minuto aumenta un punto el hambre. Despierto pierde un punto de energía y otro de felicidad. Dormido recupera cinco de energía. Los valores se mantienen entre 0 y 100. Un día equivale a 24 horas desde la creación de la partida.

## Instalación desde el ZIP

Extraer en una carpeta con permisos de escritura. Usar Node 24 (probado con 24.24.0), npm, Android Studio con JDK 21 y Android SDK Platform 37. Se necesita conexión para descargar dependencias en la primera compilación. Desde la raíz ejecutar en orden

```sh
npm ci
npm test
npm run build
npx cap sync android
npx cap open android
```

En Android Studio esperar la sincronización de Gradle, seleccionar app y un emulador o teléfono Android API 26 o posterior y pulsar Run. Repetir build y sync después de cambiar la web. En Windows se puede compilar desde android con .\\gradlew.bat assembleDebug. El APK de depuración se genera en app/build/outputs/apk/debug.

Para probar solamente la web usar npm run dev. El navegador puede carecer de sensores y vibración. La partida del navegador es independiente de la de Android.

## Organización

- src/main.js conecta botones, sensores, vibración y guardado.
- src/estado.js contiene las reglas y el cálculo de tiempo.
- src/sketch.js dibuja y anima la mascota.
- index.html y src/style.css definen la pantalla.
- pruebas/estado.test.js contiene las pruebas de las reglas.
- android contiene el proyecto nativo de Capacitor. Los archivos generados y las dependencias se reconstruyen con los comandos anteriores.

Preferences guarda la partida y los ajustes con la clave rockie.v1. Si la lectura falla se muestra un aviso y se evita sobrescribir esos datos. Borrar los datos de la aplicación elimina la partida. No se piden datos personales.


## Guía de lectura del código comentado

1. Abrir `index.html` y localizar el botón con id `mimo`. El texto que ve el jugador es Acariciar. El identificador interno permite conectar el botón con su acción.
2. Seguir `iniciar()` en `src/main.js`. Al tocar el corazón se ejecuta `jugar('mimo')`. Tocar el lienzo activa el mismo botón.
3. En `src/estado.js`, `avanzar()` aplica los minutos pendientes y `actuar()` suma diez puntos de felicidad. Si partimos de 95, `limitar()` deja el resultado en 100.
4. Volver a `mostrar()` para localizar el porcentaje y la frase. En paralelo, `draw()` de `src/sketch.js` consulta el ánimo, dibuja el salto y coloca el corazón. A los dos segundos desaparece el gesto, pero los puntos se conservan.
5. Seguir `guardar()` y `cargar()` para ver cómo se transforma el objeto a texto JSON y se recupera. Al reabrir, el tiempo transcurrido puede volver a modificar las barras.
6. Para comprobar los cálculos sin esperar, leer `pruebas/estado.test.js`. Las fechas se pasan como números y cada prueba crea una mascota independiente.

## Cómo leer la configuración

JSON no admite comentarios. Aquí se explican sus campos para conservar los archivos válidos.

| Archivo y campo | Función en Rockie |
| --- | --- |
| `capacitor.config.json` · `appId` | `es.uoc.rockie` identifica la aplicación. Coincide con el paquete de MainActivity. |
| `appName` | Nombre que se eligió al crear el proyecto nativo. Android tiene también el nombre en sus recursos. |
| `webDir` | `dist` contiene la web compilada que Capacitor copia a Android durante la sincronización. |
| `package.json` · `name`, `version`, `private` | Identifican el proyecto npm y evitan publicarlo accidentalmente en el registro. La versión Android se configura por separado en Gradle. |
| `type` | `module` permite usar import y export en los archivos JS que ejecuta Node. |
| `scripts` | `dev` inicia Vite, `build` genera la web distribuible y `test` ejecuta las pruebas de Node. |
| `engines` | Indica que el proyecto requiere Node 24 o posterior. |
| `dependencies` | p5 dibuja la mascota. Capacitor core conecta JavaScript con la plataforma Android. Haptics, Motion y Preferences gestionan vibración, movimiento y guardado. |
| `devDependencies` | Vite compila la web y la CLI de Capacitor sincroniza y abre el proyecto nativo. |
| `package-lock.json` | npm registra las versiones concretas de las dependencias y sus dependencias indirectas. `npm ci` usa este archivo para repetir la instalación. |

### Del código web al teléfono

El orden de compilación importa. Vite empieza en `index.html`, sigue las importaciones y crea `dist`. Después, `cap sync android` copia los recursos web y actualiza la integración de plugins. Si se omite este paso, Android puede seguir mostrando el dibujo anterior.

En `android`, los lanzadores `gradlew` y `gradlew.bat` usan la versión de Gradle definida por el wrapper. `settings.gradle` reúne los módulos, `variables.gradle` centraliza versiones y `app/build.gradle` configura la aplicación. Capacitor puede regenerar los archivos de integración durante la sincronización.

Al tocar el icono, Android busca la actividad indicada por `app/src/main/AndroidManifest.xml`. La clase `MainActivity.java` hereda de `BridgeActivity`, que prepara la vista web y el acceso a los plugins. El estado del juego pertenece a los módulos JavaScript.
