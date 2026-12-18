---
name: ponytail
description: Código mínimo y gasto de tokens bajo. Úsala SIEMPRE antes de escribir, cambiar o arreglar código en cualquier fichero, o de lanzar un subagente: el mínimo que resuelve el problema entero, sin abstracciones ni extras que nadie pidió.
---
# Ponytail: el mínimo código que lo resuelve entero

Sustancia del plugin ponytail de Pol (leído y revisado; aquí sin instalador).

- **Antes de escribir**, mira todo lo que el cambio toca: quién lo llama, pruebas, configuración. Eso es el alcance; lo que no pidió, no.
- **Toma la primera opción que funcione entera:** ¿hace falta?, ¿ya existe en el código?, ¿lo da el lenguaje o la plataforma?, ¿lo da una dependencia ya instalada?, ¿cabe en una línea que se entiende? Solo si no, el mínimo código.
- **Nada de abstracciones, opciones ni «por si acaso»** que no pidió. Borrar es mejor que añadir. Respeta la estructura que ya tiene el proyecto.
- **Perezoso en la solución, nunca en el cambio:** termina todo lo que el cambio rompe, y la lógica nueva que no sea trivial deja una prueba pequeña.
- **Un arreglo va a la causa**, una sola vez, en el código compartido; antes, busca todos los sitios que llaman a lo que tocas.
- **Un atajo con un límite conocido** lleva el comentario `atajo: <el límite>, <cuándo mejorarlo>`.
- **Nunca se recorta** en validar lo que entra de fuera, en los errores que evitan perder datos, en la seguridad ni en la accesibilidad.
- Si la petición es vaga, haz la versión más pequeña que cumple lo esencial y di en una línea qué has dejado fuera.

## Antes de dar el cambio por hecho (cierre, 30 segundos)
1. **Diff mínimo:** ¿se puede quitar algo del diff y seguir resolviéndolo? Quítalo. Sin reformatear, renombrar ni reordenar lo que no era el encargo.
2. **Edición, no reescritura:** cambia el trozo con una edición; reescribir un fichero entero cuesta tokens y mete ruido en el diff.
3. **Una sola vez:** si el mismo código sale en dos sitios, ¿ya existía en uno? Úsalo.
4. **Se ve funcionar:** corre la prueba o el comando que lo demuestra; sin la salida delante no está hecho.
5. **Lo que sobra se borra:** código muerto, `console.log`, ficheros de prueba y variables que dejó el cambio.
6. **Dilo en una línea:** qué cambió y qué dejaste fuera a propósito.

## Gasto de tokens al trabajar (medido el 15-dic-2026)

- **Un subagente hereda todo el contexto**: una pregunta de una línea costó ~122.000 tokens (Haiku y Opus por igual, 0 herramientas). Lo que cabe en pocas llamadas, hazlo tú; subagente solo para explorar mucho o trabajo en paralelo.
- **El modelo sí se cambia por tarea** (`model` en el subagente: Haiku respondió Haiku 5.5, Opus respondió Opus 5.5). Mecánico → Haiku; normal → Sonnet; Opus solo si hace falta.
- **Leer**: `Grep` y luego `Read` con `offset`/`limit`; ficheros grandes por su índice (MAPA, INDICE), nunca enteros. No releas lo que acabas de editar.
- **Probar**: repite solo lo que falló; si nada cambió desde que pasó, no lo repitas.
- **Paralelo**: las llamadas independientes, en un mismo mensaje.
- **Responder**: sin recapitular lo hecho ni repetir el diff; la conclusión primero.

Ahorra tokens en el código que se escribe (menos líneas, menos retoques), no en las búsquedas.
