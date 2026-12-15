---
paths:
  - "**/*.html"
  - "**/*.css"
  - "**/*.js"
  - "**/*.jsx"
---
# Antes de dar la web por buena
- Míralo con capturas a 360, 414, 768, 1280 y 1920 (`config-claude/skills/web-nueva/verificar-tamanos.mjs`) y recórrela entera. Cargar no basta.
- ¿Se corta algo? ¿Hay contenido de verdad (imágenes)? ¿Se ve alguna nota de desarrollo? ¿Algo se solapa al bajar? ¿Se mueve demasiado a la vez?
- Si la ve gente de fuera, pasa la skill `web-auditoria` (accesibilidad, rendimiento, SEO).
- Dato que no se tiene (horario, precio, dirección, fecha): hueco visible `[HUECO: ...]`, no inventado. Botón sin destino: enlace real o hueco visible, no `href="#"` callado.
- No digas que has probado lo que no has ejecutado; di qué no se comprobó.
