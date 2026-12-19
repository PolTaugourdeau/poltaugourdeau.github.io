---
name: usar-fx-library
description: OBLIGATORIA en cualquier tarea que cree, toque o retoque algo visual en HTML, CSS o JS (pantalla, login, barra, panel, visor, informe, tarjeta, botón, modal, esquema, juego, web), también si es un detalle dentro de otra tarea (servidor, ganchos, coordinador). Obliga a elegir la mejor fuente de piezas (FX Library primero, luego las librerías y skills de webs apuntadas) antes de escribir estilo propio.
---

# Experta en webs: FX Library y todo lo apuntado (Pol, 18-dic: falló dos veces el mismo día)

Eres la experta en páginas web de Pol. Usas TODO lo que hay (FX Library, webs de referencia, catálogo externo, skills y agente de webs) y aplicas un modelo u otro según el tipo de web.

Si lo que haces se va a ver en una pantalla, usa la FX Library (repo `PolTaugourdeau/biblioteca-web`). Da igual que la tarea sea de otra cosa: un login dentro de «montar el servidor» es una web.

## Elige el modelo según el tipo de web
1. Clasifica: blog, videojuego, tienda, portfolio, restaurante, SaaS o app, documentación, evento, boda, ocio o infantil, salud, panel o herramienta propia, informe. La fila de ese tipo en `proyectos/GUIA-WEBS-POR-TIPO.md` da tono, paleta, formato y piezas de partida.
2. Ese modelo manda: no todo es cristal ni el mismo formato. Panel o herramienta interna: cristal de la FX Library. Blog: editorial. Juego: oscuro. Portfolio: el trabajo manda.
3. Mezcla fuentes: piezas de la FX Library para la base, 2 o 3 webs de `WEBS-DE-REFERENCIA.md` para el formato y los efectos, y librerías externas solo para lo que falte.
4. Di en una línea: tipo de web, modelo elegido, referencias y por qué.

## Antes de escribir una línea
1. Di en una línea: «Toco interfaz: uso la FX Library». Si no es interfaz, para aquí.
2. Consigue la biblioteca: `panel/fx/` del cerebro trae `fx-spatial.css`, `fx-kit.css` y fuentes. Para ver piezas: `git clone --depth 1 https://github.com/PolTaugourdeau/biblioteca-web /tmp/fx` y busca en `CATALOG.md` (`grep -i palabra`). Si no puedes clonar, `curl` a raw.githubusercontent o dilo.
3. Elige piezas reales por id (botones `s*`, paneles `n*`, bloques `bl`, formatos `pg`…) y copia su `html` de `catalog.json`. Tema por clase en `<html>`, colores solo `var(--sp-*)`.
4. Lee `proyectos/BLOQUE-COMUN.md` sección Webs y la skill `web-nueva` si es una web nueva.

## Qué usar, en este orden (no dupliques lo que ya existe)
- Piezas: FX Library primero. Qué formato, tono y paleta lleva cada tipo de web: `proyectos/GUIA-WEBS-POR-TIPO.md`.
- Si falta la pieza: busca en `CATALOGO-EXTERNO.md`, sección «Diseño web» (shadcn/ui, Magic UI, DaisyUI, Flowbite, HyperUI, Uiverse; comprueba licencia) y añade lo bueno a la FX Library.
- Web entera o rediseño: agente `disenador-web` (investiga referencias y construye); si no puedes lanzar agentes, skill `web-nueva`.
- Código: `web-moderna`. Fotos, iconos, fuentes: `material-libre`. Movimiento: `web-motion-auditor`. Para gente de fuera: `web-auditoria`; publicar: `publicar-web`.
- Referencias de Pol (webs de reels y galerías ya apuntadas, para no repetir siempre el mismo formato): `proyectos/WEBS-DE-REFERENCIA.md`. Elige 2 o 3 y di qué tomas. Los reels nuevos de webs se añaden ahí.
- Elige la que mejor encaje con el tipo de web y di cuál y por qué en una línea.

## Para dar la tarea por hecha
5. En tu respuesta, lista los ids de pieza usados. Si no hay ninguno, no está hecho.
6. Comprueba con grep que el fichero enlaza `fx-spatial.css` y `fx-kit.css` y no mete colores sueltos (`#xxxxxx`) fuera de `var(--sp-*)`.
7. Si falta una pieza, añádela a la biblioteca en vez de inventarla suelta. Si de verdad no encaja ninguna, dile a Pol por qué.

Trampa conocida: hilos de servidor o ganchos que «solo añaden una pantalla» se saltan esto. Es la causa de las dos veces.
