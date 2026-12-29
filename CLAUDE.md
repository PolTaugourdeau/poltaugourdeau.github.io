# poltaugourdeau.github.io

Web publicada en GitHub Pages (páginas estáticas, demos y visores 3D).

## Reglas
Las reglas de `.claude/rules/` (estilo visual, accesibilidad, JavaScript, verificación) son vinculantes: cúmplelas y no las rehagas. Se cargan solas al leer o editar un fichero de ese tipo (llevan `paths`); si vas a crear un fichero nuevo, léelas antes. Las generales viven en el cerebro, `config-claude/plantillas/reglas-web/`; las propias de esta web, en otro fichero de `.claude/rules/`.

## Por dentro y qué no se toca
- Sin build. Es el respaldo de poltaugourdeau.com (`CNAME`): la principal está en Netlify y `vigilar-netlify.yml` cambia el DNS si cae. Ver `LEEME.md`.
- El repo es público: nada de claves, datos privados ni `demos-fuente/`.
- Para verla, sirve la carpeta: `python -m http.server`; se cumple `.claude/rules/verificacion.md`.

## Idioma
Habla y escribe en español.
