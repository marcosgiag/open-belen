# Open Belén

**Hagamos Belén juntos.**

Open Belén es un pesebre 3D colaborativo para un concurso universitario. La escena nocturna invita a contemplar el nacimiento de Jesús y a sumar una figura o una estrella con una intención.

[Abrí el prototipo en GitHub Pages](https://marcosgiag.github.io/open-belen/).

- Usá **Recorrido** para seguir el relato y tocá un aporte para ver su autor.
- Cambiá el sombreado entre **Realista**, **Suave**, **Facetado** y **Dibujo**.
- Con **Aportar** podés probar una estrella con intención, una casita, una oveja, una palmera o un pastor. En esta versión el aporte se guarda en el navegador. La publicación compartida mediante Firebase Realtime Database corresponde a una etapa posterior.

## Cómo participar

La [guía de contribución](CONTRIBUTING.md) explica cómo sumar un aporte sin programar, pedirle a una IA que cree una figura nueva y proponer cambios técnicos. Podés preparar y enviar un cambio desde el navegador.

## Cómo está hecho

La aplicación vive en [index.html](index.html) y usa Three.js r128 desde CDN. La escena se genera con geometrías y materiales en código. Para probar el archivo con conexión a internet, descargalo y abrilo en el navegador.

- `APORTES` contiene los datos versionados, con una línea por aporte.
- `CONSTRUCTORES` contiene una función por tipo. Cada función recibe el aporte y devuelve un `THREE.Group` apoyado en `y = 0` y orientado hacia `+z`. El motor lo ubica en la escena.

GitHub Pages sirve la raíz de la rama `main` como sitio estático.

## Servicio de aportes en Convex

Las funciones de `convex/` prueban y guardan los aportes compartidos. El formulario del sitio todavía usa el guardado local. El proceso de Convex es independiente de GitHub Pages.

- Con `npm ci` y `npm test` podés probar la publicación, el retiro administrativo, el límite de 30 segundos y la validación de entradas. Las pruebas simulan la respuesta de Turnstile.
- La acción `aportes:publicar` espera un token de Turnstile con la acción `aportar` y el identificador anónimo en `cData`. En el panel de Convex se configuran `TURNSTILE_SECRET_KEY` y `TURNSTILE_HOSTNAME`. Las claves privadas de Turnstile y de despliegue se configuran en sus entornos correspondientes.
- Desde el panel de Convex se puede retirar un aporte borrando su registro de la tabla `aportes`.
