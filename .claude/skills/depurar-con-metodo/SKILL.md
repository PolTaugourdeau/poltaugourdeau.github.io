---
name: depurar-con-metodo
description: Encontrar la causa de un fallo antes de tocar nada. Usalo ante cualquier error, prueba que falla, comportamiento raro, lentitud o algo que "antes funcionaba", antes de proponer ningun arreglo, y sobre todo cuando ya has probado un arreglo y no ha funcionado o cuando Pol te dice que dejes de adivinar.
---

# Depurar con metodo

**Sin causa encontrada no hay arreglo.** Arreglar el sintoma es fallar dos
veces: el error vuelve y ademas has tocado codigo que no hacia falta.

Si no has terminado la fase 1, no propongas arreglos.

Va **mas rapido** que probar a ver: adivinar un arreglo tras otro es lo lento.
Vale tambien cuando el fallo parece simple y cuando hay prisa; ahi es donde
mas tienta saltarselo.

## Fase 1 · Encontrar la causa

1. **Lee el error entero.** La traza completa, la linea, la ruta, el codigo.
   Casi siempre dice la respuesta.
2. **Reprodúcelo siempre igual.** Pasos exactos. Si no se reproduce, recoge
   mas datos; no adivines.
3. **Mira que ha cambiado.** `git diff`, commits recientes, dependencias,
   configuracion, entorno.
4. **Si hay varias piezas encadenadas** (navegador → servidor → fichero, o
   script → MCP → After Effects): antes de arreglar, **mide en cada frontera**
   que entra y que sale. Una sola ejecucion con esas trazas dice en que pieza
   se rompe. Luego investigas solo esa.
5. **Sigue el dato hacia atras.** El error salta en lo hondo, pero el valor
   malo nacio antes. Pregunta "¿quien llamo a esto con ese valor?" y sube
   hasta el origen. Se arregla **en el origen**, no donde revienta. Si no
   puedes seguirlo a mano, mete una traza (`console.error` con el valor y
   `new Error().stack`) y ejecuta una vez.

## Fase 2 · Comparar con lo que funciona

- Busca en el mismo proyecto algo parecido que **si** funciona (la skill
  `piezas` te da donde).
- Si copias un patron, **leelo entero**, no por encima.
- Haz la lista de **todas** las diferencias entre lo que va y lo que no, por
  pequenas que sean. "Eso no puede importar" es justo lo que importa.

## Fase 3 · Una hipotesis, una prueba

- Escribela: "creo que la causa es X porque Y".
- Comprueba con **el cambio mas pequeno posible**, una variable cada vez.
- ¿Funciono? A la fase 4. ¿No? Hipotesis **nueva**, no otro parche encima.
- Si no lo entiendes, **dilo**: "no entiendo X". No finjas.

## Fase 4 · Arreglar

1. **Primero una prueba que falle** y reproduzca el fallo. **Mirala fallar**:
   una prueba que nunca has visto en rojo no prueba nada.
2. **Un solo arreglo**, en la causa. Nada de "ya que estoy" ni de reordenar
   codigo de paso.
3. **Comprueba** con la skill `comprobar-antes-de-afirmar`: la prueba pasa,
   no se ha roto otra, y el sintoma original ha desaparecido.

**Si el arreglo no funciona:** cuenta cuantos llevas.
- Menos de 3: vuelve a la fase 1 con lo que ahora sabes.
- **3 o mas: para.** Ya no es un fallo, es la forma del sistema: cada arreglo
  destapa otro problema en otro sitio. Planteale a Pol si el diseño es el
  correcto **antes** del cuarto intento.

## Señales de que lo estas haciendo mal

Si te pillas pensando esto, **vuelve a la fase 1**:

- "Lo arreglo rapido y luego investigo."
- "Pruebo a cambiar X a ver."
- "Cambio varias cosas y ejecuto."
- "Seguramente es X." / "No lo entiendo del todo pero igual va."
- "Un intento mas" (despues de dos fallidos).

Y si Pol dice **"¿no esta pasando eso?"**, **"deja de adivinar"** o
**"¿estamos atascados?"**: has supuesto sin comprobar. Fase 1.

## Cuando de verdad no hay causa

Si al final es del entorno, de tiempos o de algo externo: escribe que has
investigado, mete el manejo que toque (reintento, tiempo limite, **mensaje de
error claro**, nunca un fallo mudo) y una traza para la proxima vez. Pero casi
siempre "no hay causa" quiere decir "no he investigado bastante".

### Esperas que fallan a ratos

Si una prueba espera con un tiempo fijo (`setTimeout`, `Start-Sleep`) y falla
a veces: **espera la condicion, no un tiempo adivinado**. Comprueba la
condicion cada poco (unos 10 ms) dentro de un bucle con **tiempo limite y un
error que diga que esperaba**. Solo usa un tiempo fijo si lo que pruebas es
precisamente el tiempo, y escribe por que.

### Despues del arreglo: que no vuelva a pasar

Si el fallo venia de un dato malo, valida en **cada capa** por la que pasa
(entrada, logica, entorno), no solo en una: otro camino se saltara la unica
comprobacion. Y prueba cada capa intentando colarle el dato malo.

---

Adaptada de `systematic-debugging` de
[obra/superpowers](https://github.com/obra/superpowers), commit `22f0b46`.
Copyright (c) 2025 Jesse Vincent, licencia MIT.
