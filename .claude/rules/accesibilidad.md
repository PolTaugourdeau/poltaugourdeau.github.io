---
paths:
  - "**/*.html"
  - "**/*.css"
  - "**/*.jsx"
  - "**/*.js"
---
# Accesibilidad (WCAG 2.2 AA)
- HTML semántico: `header`, `nav`, `main`, `footer`, un solo `h1`, encabezados en orden. Un botón es `button`; un enlace, `a`.
- Contraste mínimo 4,5:1 en texto normal y 3:1 en grande. Un aviso importante no se atenúa con `opacity`.
- Foco visible en todo lo interactivo y todo usable con teclado. Skip link que mueva el foco.
- El menú sigue accesible en móvil; no se oculta. `aria-live` nunca dentro de `display:none`.
- `scroll-padding` si hay barra fija. `prefers-reduced-motion` gana en especificidad a las animaciones.
- Imágenes con `alt` útil (vacío si son decoración). Formularios con `label` y validación con mensaje claro.
