---
name: web-auditoria
description: Auditoria obligatoria antes de dar por terminada una web, pagina, landing, panel o app de Pol que vaya a ver alguien que no sea el. Comprueba estructura, cortes de contenido, accesibilidad, rendimiento, SEO y datos estructurados, midiendo en el navegador en vez de opinando. Usalo cuando una web este acabada, cuando Pol pida revisar o auditar una pagina, o antes de publicar nada.
model: sonnet
---

# Auditar una web de Pol antes de darla por buena

Servirla y ver que carga **no basta**. La web de GTA 6 cargaba perfecta y
estaba descosida. Esto se pasa **mirando la página en el navegador**, no
leyendo el código.

## Antes de empezar: ¿para quién es?

- **Solo para Pol** → pasa los bloques 1, 2 y 3. Los demás no aplican:
  perder tiempo en SEO de una herramienta personal es hacer de más.
- **Para gente de fuera** → todos.

Sírvela y ábrela a **1280** y a **390** de ancho. Recórrela entera las dos
veces.

## 1 · Estructura

- [ ] Hay `header`, `main`, `section` y `footer` de verdad, no solo `div`.
      En la consola: `['header','nav','main','section','footer'].map(t=>t+':'+document.querySelectorAll(t).length)`
- [ ] Un solo `h1`, y los `h2` por debajo sin saltarse niveles.
- [ ] El título de sección pesa más que su contenido.
- [ ] El espacio entre secciones es el mismo en todas.
- [ ] No hay dos piezas haciendo el mismo trabajo.

## 2 · Nada cortado ni solapado

Esto tiene que devolver una lista **vacía**:

```js
[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);
  return /hidden|auto|scroll/.test(s.overflow+s.overflowX+s.overflowY) &&
    (e.scrollWidth-e.clientWidth>8 || e.scrollHeight-e.clientHeight>8)})
```

- [ ] Sin scroll horizontal en la página: `document.documentElement.scrollWidth <= innerWidth`
- [ ] Con la barra fija, nada tapado al saltar a un ancla (`scroll-margin-top`).
- [ ] A 390 de ancho no se sale nada ni se amontona.

## 3 · Lo que ve el visitante

- [ ] Hay imágenes de verdad, no rellenos de color: `document.querySelectorAll('img').length`
- [ ] Ninguna nota de desarrollo a la vista («datos de ejemplo», «TODO», rutas de ficheros).
- [ ] Los textos son de verdad, no relleno.
- [ ] Si al pasar el ratón late media pantalla, sobra movimiento. Las
      animaciones que se repiten solas son para **un** acento.
- [ ] Consola sin errores.
- [ ] Ninguna entrada con fundido y subida **en cada sección**: es el
      movimiento por defecto de una página generada. Un solo momento de
      entrada, bien pensado, pesa más que veinte.
- [ ] Numeración tipo `01 / 02 / 03` solo si el contenido **es** una
      secuencia (pasos, una cronología). Si no lo es, sobra.
- [ ] Líneas de texto de menos de ~80 caracteres. En la consola, el ancho
      de los párrafos en caracteres:
      `[...document.querySelectorAll('main p')].map(p=>Math.round(p.clientWidth/parseFloat(getComputedStyle(p).fontSize)*1.9)).filter(c=>c>80)`
      (estimado: 1,9 caracteres por cada «em» de ancho) tiene que salir vacío.

**Lo que NO se marca aquí aunque otras guías lo llamen "diseño de IA":** el
negro neutro, una palabra del título en cursiva serif, la pastilla encima del
título, los separadores `·`, las tarjetas con icono, recuento y flecha. Son
el estilo de Pol (`D:/Claude/cerebro/LENGUAJE-VISUAL.md`), elegido a
proposito. Fuera de eso, donde el encargo deja libertad, no se gasta en los
looks por defecto (crema con acento terracota, tarjetas todas iguales con la
misma sombra gris, degradados de relleno).

## 3a · Los textos de la interfaz

- [ ] Cada botón dice **lo que pasa** al pulsarlo: «Guardar cambios», no
      «Enviar» ni «Aceptar». Esto devuelve los sospechosos:
      `[...document.querySelectorAll('button,[role=button],input[type=submit]')].map(b=>(b.innerText||b.value||'').trim()).filter(t=>/^(enviar|aceptar|ok|submit|click aquí|haz clic aquí|continuar)$/i.test(t))`
- [ ] Una acción se llama igual en todo el recorrido: si el botón dice
      «Publicar», el aviso dice «Publicado».
- [ ] Las cosas se nombran como las entiende quien usa la web, no como
      están hechas por dentro.
- [ ] Los errores dicen **qué ha pasado y cómo arreglarlo**, sin pedir
      perdón y sin vaguedades («Algo salió mal» no vale).
- [ ] Una pantalla vacía invita a hacer algo, no se queda en blanco.

## 3b · Que no se parezca a las referencias

Si para montarla se miraron otras webs del sector —paso 0b de
`web-nueva`—, ábrelas al lado y compara:

- [ ] Ningún texto, titular o descripción sale de ellas.
- [ ] Ninguna imagen, icono ni logotipo sale de ellas.
- [ ] No se reconoce de quién es el diseño: los colores y la tipografía
      son los tokens `--sp-*` de la biblioteca de Pol.
- [ ] Si el parecido es tanto que se podría confundir con esa marca, está
      mal aunque el código sea distinto. Cámbialo.

Coincidir en **el orden de las secciones** no es copiar: eso es que el
sector ya resolvió qué va primero. Coincidir en cómo se ve, sí lo es.

## 3c · Licencias del material

- [ ] Cada imagen, vídeo o sonido viene de una fuente con licencia leída,
      no de un buscador.
- [ ] Las que la piden llevan su atribución visible: qué, de quién, de
      dónde y con qué licencia.
- [ ] Hay un `ORIGEN.txt` junto a los archivos con el enlace de cada uno.
- [ ] Ninguna imagen se carga desde el servidor de otro.
- [ ] Ningún logotipo de marca usado de forma que parezca un respaldo.
- [ ] Las fuentes tipográficas se sirven desde la propia carpeta, no por CDN.

Si algo de esto falta, la skill `material-libre` tiene de dónde sacarlo.

## 4 · Accesibilidad

Referencia: **WCAG 2.2 AA**. Los tres criterios **nuevos en 2.2** que más
se incumplen, comprobados en la web del W3C:

- **2.4.11 El foco no queda tapado.** Con barra fija, tabular hasta un
  elemento que quede debajo de ella lo esconde. Es exactamente lo que pasa
  con una cabecera `sticky` sin `scroll-margin-top`.
- **2.5.7 Arrastrar siempre tiene alternativa.** Todo lo que se mueva
  arrastrando —un asa, una barra de progreso, un mapa, un visor 3D— tiene
  que poder usarse **sin arrastrar**: flechas del teclado o botones.
- **2.5.8 Objetivo de 24×24 px** como mínimo para lo que se pulsa.

Y lo que se comprueba a mano:

- [ ] Recorrer la página entera con el tabulador: se ve dónde está el foco
      y se llega a todo.
- [ ] Toda imagen con `alt`; vacío (`alt=""`) si es decorativa.
- [ ] Los iconos que son botones tienen `aria-label`.
- [ ] Contraste del texto pequeño ≥ 4,5:1. Los tokens `--sp-*` ya vienen
      medidos; si has metido un color a mano, mídelo.
- [ ] Con «reducir movimiento» activado, la página se queda quieta.
- [ ] Objetivos táctiles de 44 px bajo `(pointer: coarse)`.

**Formularios** (WCAG 1.3.1, 1.3.5, 3.3.1, 3.3.2 y 3.3.3):

- [ ] Todo campo tiene su etiqueta asociada; el `placeholder` no cuenta.
      Esto tiene que salir vacío:
      `[...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')].filter(c=>!(c.labels&&c.labels.length)&&!c.getAttribute('aria-label')&&!c.getAttribute('aria-labelledby')).map(c=>c.name||c.id||c.outerHTML.slice(0,60))`
- [ ] Los campos de datos personales llevan `autocomplete` (`email`,
      `name`, `tel`…) y el `type` que toca (`email`, `tel`): el móvil saca
      el teclado correcto y el navegador puede rellenarlos.
- [ ] Un error se ve **junto al campo**, en texto (no solo en rojo), y dice
      cómo arreglarlo. Envía el formulario mal a propósito y míralo.

## 5 · Rendimiento

Objetivos, medidos en el navegador y no en una puntuación:

| | Objetivo |
|---|---|
| LCP | ≤ 2,5 s |
| INP | ≤ 200 ms |
| CLS | ≤ 0,1 |

**El umbral es el percentil 75 de las cargas**, medido por separado en
móvil y en escritorio (web.dev). O sea: no basta con que te vaya bien a ti
en tu ordenador; tiene que irle bien a tres de cada cuatro visitas.

- [ ] Las imágenes llevan `width`/`height` o `aspect-ratio`: sin eso, salta el CLS.
- [ ] `loading="lazy"` en lo que no se ve al entrar.
- [ ] `srcset` con tamaños de verdad. Recuerda: en la GPU y en memoria una
      imagen pesa mucho más que en disco.
- [ ] Nada bloquea el primer pintado sin motivo.

Una puntuación de Lighthouse **no es** posicionamiento ni experiencia real.

**Mide como un móvil, no como tu ordenador.** Sin limitar nada, la medida en
local engaña: la FX Library daba un LCP de **396 ms** en el navegador
integrado y de **6.704 ms** con red Slow 4G y CPU 4× (2026-11-22). Si está el
MCP `chrome-devtools`, graba una traza con esa emulación: además de la cifra,
dice qué recurso la causa (bloqueo de render, `font-display`, caché).

## 6 · SEO (solo si es pública)

- [ ] `<title>` y `meta description` propios de cada página, escritos para
      la intención de quien busca.
- [ ] Una URL legible por página, sin parámetros inútiles.
- [ ] `canonical` correcto.
- [ ] `sitemap.xml` y `robots.txt` cuando haya más de un puñado de páginas.
- [ ] Open Graph e imagen para cuando se comparta.
- [ ] Enlaces internos entre páginas relacionadas.
- [ ] Si hay varios idiomas, `hreflang` y el canonical de cada versión.

**Datos estructurados:** Google solo reconoce una lista cerrada de tipos:
artículo, ruta de exploración, carrusel, lista de cursos, conjunto de
datos, foro de debate, empleo, evento, metadatos de imagen, empresa local,
película, organización, producto, página de perfil, preguntas y
respuestas, receta, fragmento de reseña, aplicación de software, vídeo,
alquiler vacacional y poco más. Inventarse otro no hace nada.

Y solo los que correspondan al contenido **real**
(`Article`, `Product`, `LocalBusiness`, `Organization`…). Nunca inventar
reseñas, valoraciones, autores, precios ni disponibilidad. Un dato
estructurado falso es peor que no tenerlo.

## 7 · Seguridad, si entra algo de fuera

- [ ] Lo que escribe el usuario se valida en la frontera.
- [ ] Nada de `innerHTML` con texto de fuera.
- [ ] Las claves no viajan en el cliente.
- [ ] Los errores se ven; nada devuelve vacío y sigue.

## 8 · Si va a publicarse

- [ ] Ninguna clave ni token en el repositorio. Si alguno llegó a estar en
      un commit, **dalo por quemado**: borrarlo del fichero no lo borra del
      historial.
- [ ] Ningún dato personal que no deba ser público.
- [ ] `robots.txt`, y `sitemap.xml` si hay varias páginas.
- [ ] Imagen de Open Graph para cuando se comparta el enlace.
- [ ] HTTPS activo.

El dónde y el cómo están en la skill `publicar-web`. Resumen: GitHub Pages
para lo personal, Cloudflare Pages si la web cobra o vende — GitHub lo
prohíbe expresamente.

## Al terminar

Di **qué has medido y qué no**. Una casilla sin ejecutar no se marca:
decir que algo pasa cuando no se ha probado es el peor fallo de todos.

Y si has aprendido algo que valga para el próximo encargo de este tipo,
escríbelo en `web-nueva/especialidades/<tipo>.md`. Si es una decisión que
no hay que volver a discutir, en `D:/Claude/cerebro/decisiones/`.

---

Las comprobaciones de movimiento, numeración, longitud de línea y textos de
la interfaz (bloques 3 y 3a) están adaptadas de `frontend-design`, de
[anthropics/skills](https://github.com/anthropics/skills) vía
`claude-plugins-official`. Copyright Anthropic, licencia Apache 2.0.
