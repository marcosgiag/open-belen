# Cómo contribuir a Open Belén

Podés colaborar desde el navegador, con una cuenta de GitHub si querés proponer cambios en el repositorio. Elegí un cambio chico por vez y cuidá el sentido católico del pesebre.

## 1. Sumar una figura sin programar

1. Abrí el [pesebre](https://marcosgiag.github.io/open-belen/) y tocá **Aportar**.
2. Elegí una estrella con intención, una casita, una oveja, una palmera o un pastor. Usá un nombre que quieras hacer público. Si escribís una intención, evitá incluir datos privados tuyos o de otras personas.
3. Tocá **Sumar al pesebre**. Para una figura de suelo, tocá el lugar donde querés colocarla. Tocá **Copiar mi línea** cuando la posición esté lista.
4. Abrí [index.html en GitHub](https://github.com/marcosgiag/open-belen/blob/main/index.html) y elegí el lápiz de edición. Si GitHub te ofrece crear un *fork* (una copia en tu cuenta), aceptá.
5. Buscá `const APORTES = [` y pegá tu línea arriba del `];` que cierra la lista. Revisá que el cambio agregue una sola línea.
6. Guardá con **Commit changes** o **Propose changes**, según lo que muestre GitHub. Si podés elegir, guardá el cambio en una rama nueva. Abrí un **pull request**, la propuesta para incorporar tu cambio al repositorio, y completá la plantilla.

Para probar el archivo modificado, descargalo desde tu rama y abrilo con conexión a internet. Buscá tu figura y tocala para corroborar la autoría. Si ya la habías guardado localmente desde el formulario, usá una ventana privada para identificar con claridad el aporte del archivo.

La revisión del pull request se aplica a los cambios del repositorio. Cuando esté habilitado Firebase, los aportes válidos que se envíen desde el formulario se publicarán directamente.

## 2. Crear una figura nueva con IA

Abrí **Guía** en el pesebre y copiá el pedido del nivel 2. Adjuntá el `index.html` actual a la IA, describí tu figura y pedile un cambio acotado que puedas explicar y probar.

Pedile un constructor que reciba los datos del aporte, use las geometrías y los helpers existentes, y devuelva un `THREE.Group` apoyado en `y = 0` y orientado hacia `+z`. Probá la figura antes de abrir el pull request. Indicá cómo reproducir la prueba y cuáles de los cuatro modos de sombreado revisaste.

## 3. Proponer un cambio técnico

Trabajá en una rama o en tu *fork*. Explicá qué problema resuelve el cambio, mantené el sitio en un único `index.html` con Three.js r128 y usá la plantilla de pull request para registrar las pruebas y lo que quedó pendiente. Probá en un celular si el cambio afecta los toques, la cámara o el rendimiento.
