---
name: a-pdf
description: Convertir un documento Markdown en un PDF que Pol pueda leer. Úsala SIEMPRE que escribas para él un informe, una investigación, un análisis o cualquier documento para leer, antes de entregárselo. Pol no lee Markdown.
model: haiku
---

# Entregar un documento en PDF

**Pol no lee ficheros `.md`.** Si le dejas un documento en Markdown, no lo
abre. Un informe, una investigación, un análisis o un resumen se le entrega en
PDF, siempre, sin que lo pida.

```
python a_pdf.py documento.md --salida documento.pdf --titulo "Título bonito"
```

Imprime JSON con la ruta y el tamaño. Si falla, dice por qué.

El Markdown puedes seguir escribiéndolo: es la fuente, y es lo que se guarda en
el repositorio. Lo que **se le entrega** es el PDF.

## Cómo funciona

`pandoc` pasa el Markdown a HTML, `estilo.css` le da formato de documento (A4,
tipografía con serifa, tablas con cabecera negra, saltos de página cuidados) y
Chromium lo imprime a PDF. Todo local: no sube el documento a ningún sitio.

El título va en el `<title>` del PDF, no impreso en la página: el `# ` del
Markdown ya hace de titular. Si pones los dos, sale duplicado.

## Lo que necesita

- **pandoc**. En Windows: `winget install JohnMacFarlane.Pandoc`.
- **Chrome, Edge o Chromium**, que en Windows ya está. El script los busca solo.

Sin pandoc no funciona y lo dice; no intentes convertir el Markdown a mano.

## Si quieres cambiar el aspecto

Todo está en `estilo.css`, que son medidas de imprenta (pt y mm), no de
pantalla. Con `--css otro.css` usas otro.
