---
name: buscar-contexto
description: Traer lo que Pol ya hizo, decidio, midio o dejo pendiente en otro proyecto o en otra conversacion, buscandolo en el cerebro (repo cerebro-claude) y sus repositorios. Usala ANTES de contestar, y nunca le pidas que te lo pegue, en cuanto Pol de algo por sabido que no esta delante, aunque no diga "busca": "ya sabes lo que tienes que hacer", "ya tienes la lista", "lo pendiente", "lo del cerebro", "lo que hicimos en el trading", "eso ya lo hablamos", "acuerdate de", "lo del otro dia", "lo del otro chat", "ya lo decidimos", "seguimos con lo de", "como quedamos", o pida algo de uno de sus proyectos (bot de trading, F1 Game, JARVIS, biblioteca, portfolio, cerebro) desde otro sitio. Si no sabes algo de su trabajo, busca antes de preguntar. No es para internet (agente investigador), ideas futuras y reels (coordinar-ideas) ni piezas de codigo (piezas).
---

# Buscar contexto

Ningun Claude puede leer los chats de otras conversaciones ni de otros
proyectos. Lo que se sabe de ellos esta escrito en el cerebro
(`D:/Claude/cerebro`, repo `PolTaugourdeau/cerebro-claude`) y en los
repositorios de cada proyecto. Esta skill decide **cuando** ir a buscarlo y
**como encargarlo** para que el buscador vaya directo al sitio.

## Cuando buscar y cuando no

**Busca** si Pol se refiere a algo que no esta delante: otro proyecto, otra
conversacion, una decision o una medida "que ya hicimos". Mejor buscar que
suponer: inventarse lo que se hizo en otro chat es justo el fallo que esto
evita.

**No busques** si la respuesta ya esta en esta conversacion, en el repo que
tienes abierto y su `CLAUDE.md`, o en una skill que ya cargo. Ni para
preguntas generales que no dependen de lo de Pol.

**Nunca contestes "no tengo esa lista" ni "pegamela".** Si Pol da por sabida
una lista, una tarea o un acuerdo, esta escrito en algun sitio: mira primero
`proyectos/BUZON.md` (encargos de un proyecto a otro), las fichas de
`bitacora/` de ese proyecto (`Pendiente:`), `IDEAS.md` (apartado 2),
`proyectos/` (instrucciones y propuestas) y el pendiente del repo del
proyecto. Solo si no aparece, dilo con donde has mirado y pregunta.

## Como se lanza

Lanza el agente `buscador` (herramienta Agent, `subagent_type: buscador`) con
un encargo corto y concreto. Va en un subagente porque explorar llena el
contexto de ficheros y solo vuelve la conclusion. El encargo lleva:

1. **Que quiere saber Pol**, en una frase, con sus palabras y las tuyas
   (el nombre que tendria en el codigo o en un documento).
2. **El proyecto** si se deduce (trading, F1, JARVIS, biblioteca, portfolio,
   cerebro) y desde cuando, si Pol lo dijo ("la semana pasada").
3. **Para que lo necesitas**, para que pare en cuanto lo tenga.

Ejemplo: "Pol pregunta por que el stop del colchon del bot de trading paso
del 8 % al 20 %. Proyecto: agente-trading. Necesito el motivo y la cifra que
lo justifico, para explicarselo."

Si hay dos preguntas independientes (de dos proyectos distintos), lanza dos
buscadores a la vez en el mismo mensaje.

**Si el agente `buscador` no existe en esta sesion** (por ejemplo en la nube
sin `bajar-skills`), lanza un subagente general y pon en el encargo que siga
el metodo de `config-claude/agents/buscador.md` del cerebro, que lo lea
primero. Si tampoco hay subagentes, sigue tu ese metodo: indice antes que
fichero.

## Con lo que vuelve

- Cuentale a Pol la conclusion con la fuente, y separa lo que el buscador
  **leyo** de lo que **dedujo**.
- Si no lo encontro, dilo con donde se busco. No rellenes con suposiciones.
- **Si el buscador devuelve un "Atajo"**, apuntalo en
  `bitacora/_ATAJOS.md` del cerebro: una linea, con la fecha, en la seccion
  del proyecto. Commit de ese fichero solo y push. Si devuelve que **una
  puerta no existe**, apuntalo igual y diselo a Pol: la tabla del agente
  miente y hay que corregirla en `config-claude/agents/buscador.md`.
  Asi el buscador acierta mas a la siguiente sin coste en las vueltas en que
  la tabla ya funciona.
- Si `_ATAJOS.md` pasa de unas 80 lineas, propon a Pol subir los atajos que
  se repiten a la tabla del agente y borrarlos de ahi.
