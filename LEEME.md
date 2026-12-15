# Respaldo de poltaugourdeau.com

Copia de `WebPestanaIA/` (repo Porfolio-Page, rama copia-web-2026-12-14) servida por GitHub Pages.
La web principal sigue en Netlify. Si Netlify deja de servirla (sin créditos o caída),
`.github/workflows/vigilar-netlify.yml` cambia el DNS de Cloudflare a esta copia, siempre en gris,
y la devuelve cuando Netlify vuelve. Avisa abriendo una issue.

- Necesita el secreto `CF_API_TOKEN`: clave de Cloudflare con permiso Zone · DNS · Edit y Zone · Zone · Read, solo para poltaugourdeau.com.
- Al publicar en Netlify, copiar también aquí `WebPestanaIA/` para que no se quede vieja.
- Nada de `demos-fuente/` aquí: este repositorio es público.
