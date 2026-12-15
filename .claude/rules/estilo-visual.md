---
paths:
  - "**/*.css"
  - "**/*.html"
  - "**/*.jsx"
---
# Estilo visual
- Colores, tipografías y espacios en variables CSS (`:root`); no valores sueltos repetidos.
- La paleta sale del tema de la web (tono y público). Sin azul o morado por defecto, sin negro y dorado solo por parecer lujo, sin degradado morado/azul genérico ni sombra por defecto.
- La FX Library (`biblioteca-web`) es una caja de piezas, no un estilo obligatorio: busca primero ahí y adapta; no copies `fx-spatial`/`fx-kit` a una web que no los necesita.
- Iconos: SVG o un solo set, nunca emojis como interfaz. Imágenes reales o con licencia; nada de relleno.
- Un `:hover` no mueve la caja que lo recibe, mueve su contenido (`.x:hover > * { transform: ... }`). Si no, vibra en el borde.
- Movimiento con función; respeta `prefers-reduced-motion` y no muevas muchas cosas a la vez.
- Estados `hover`, `focus-visible`, `active` y `disabled` en todo lo interactivo.
