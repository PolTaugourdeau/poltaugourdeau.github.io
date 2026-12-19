---
name: publicar-web
description: Como poner online una pagina o app de Pol (GitHub Pages, Cloudflare Pages, dominio propio, HTTPS) y como intentar ganar dinero con ella (vender lo propio, afiliacion, donaciones, publicidad, patrocinio), con los limites y las comisiones reales comprobadas. Usalo cuando una web este terminada y haya que publicarla, cuando Pol pregunte donde subirla o cuanto costaria, o cuando quiera monetizar algo que ya tiene online.
---

# Publicar una web de Pol, y qué se puede sacar de ella

**Antes de publicar nada, pasa `web-auditoria`.** Publicar es la primera
vez que lo ve alguien que no eres tú; lo que esté roto, lo ve él.

Datos comprobados el **17/11/2026** en la documentación de cada servicio.

---

# PARTE 1 · Publicar

## Dónde, según el caso

| | GitHub Pages | Cloudflare Pages |
|---|---|---|
| Precio | gratis | gratis |
| Repositorio privado | **no** (pide GitHub Pro) | **sí** |
| Tamaño del sitio | **1 GB** | 20.000 ficheros, **25 MiB por fichero** |
| Ancho de banda | **100 GB/mes** (límite blando) | sin límite publicado |
| Compilaciones | 10/hora (blando) | 500/mes |
| **Comercio** | **prohibido** | permitido |

**La diferencia que decide:** GitHub prohíbe expresamente usar Pages para
«ejecutar su negocio en línea, sitio de comercio electrónico o cualquier
otro sitio web dirigido principalmente a facilitar transacciones
comerciales», y prohíbe enviar por ahí contraseñas o números de tarjeta.

→ **Página personal, portfolio, documentación, un experimento: GitHub Pages.**
→ **Algo que venda, cobre o lleve publicidad de peso: Cloudflare Pages.**

**Netlify ya no es «100 GB gratis»:** ha pasado a un modelo de créditos
(20 créditos por GB de tráfico, 2 por cada 10.000 peticiones). Mira su
página de precios antes de contar con el plan gratuito.

## Publicar en GitHub Pages

El repositorio tiene que ser **público**:

```bash
cd D:/Claude/<proyecto>
git init -b main && git add -A && git commit -m "primera version"
gh repo create <nombre> --public --source=. --remote=origin --push
gh api -X POST repos/<usuario>/<nombre>/pages -f "source[branch]=main" -f "source[path]=/"
```

Queda en `https://<usuario>.github.io/<nombre>`. Tarda un par de minutos la
primera vez. Para ver el estado: `gh api repos/<usuario>/<nombre>/pages`.

**Una cuenta solo puede tener un sitio de usuario** (`<usuario>.github.io`),
pero un sitio de proyecto por cada repositorio.

## Publicar en Cloudflare Pages

No hay comando sin instalar nada, así que se hace desde su panel:
**Workers & Pages → Create → Pages → conectar el repositorio de GitHub**.
Acepta repositorios privados. Para una web sin compilación, el ajuste es
«sin framework» y la carpeta de salida es la raíz.

## Dominio propio

El dominio se compra aparte (unos 10-15 €/año en un registrador; `.es` y
`.com` son los normales). Luego:

- **GitHub Pages**: un fichero `CNAME` en la raíz con el dominio, y en el
  registrador un `CNAME` a `<usuario>.github.io`. HTTPS se activa solo.
- **Cloudflare Pages**: si el dominio está en Cloudflare, se añade desde el
  panel y el certificado es automático.

**El HTTPS no es opcional.** Sin él, el navegador avisa, Google penaliza y
nada que pida un dato al visitante es defendible.

## Antes de pulsar publicar

- [ ] `web-auditoria` pasada, incluida la parte de licencias del material.
- [ ] Ninguna clave, token ni contraseña en el repositorio. **Si alguna ha
      llegado a estar en un commit, hay que considerarla quemada**: borrarla
      del fichero no la borra del historial.
- [ ] Ningún dato personal tuyo o de terceros que no quieras público.
- [ ] `robots.txt` y, si hay varias páginas, `sitemap.xml`.
- [ ] Una imagen de Open Graph, para cuando se comparta el enlace.

---

# PARTE 2 · Ganar dinero

**Lo primero, y es lo que no se dice:** el cuello de botella nunca es el
método de monetizar, es **cuánta gente entra**. Una página con cien
visitas al mes no gana dinero con ningún sistema. Antes de montar nada de
esto, mide si hay audiencia.

Y el dato que lo pone en su sitio: **el 96,55 % de las páginas no recibe
ni una visita de Google** (estudio de Ahrefs sobre su índice completo), y
otro 1,94 % recibe entre una y diez al mes. Publicar no es llegar.

**Antes de elegir tema o método, lee `D:/Claude/cerebro/MERCADO-WEB.md`**:
quién tiene el tráfico, qué tipos de web funcionan para una persona sola y
qué deja cada vía de monetización.

Ordenado por lo que de verdad deja por visitante:

## 1 · Vender algo tuyo — lo que más deja

Una plantilla, un componente, un curso, un PDF, un servicio. Es lo único
donde un visitante puede valer euros en vez de céntimos.

**Cobrar:** Stripe cobra en España **1,5 % + 0,25 €** por tarjeta estándar
del Espacio Económico Europeo, y 2,5–2,9 % para tarjetas de fuera. Sobre
una venta de 20 €, son 0,55 €.

Esto convierte la web en comercio: **no puede estar en GitHub Pages**.

## 2 · Afiliación — honesta si el contenido ya recomienda cosas

Enlazas un producto y te llevas un porcentaje si alguien compra. Tarifas
reales de **Amazon Afiliados España**, comprobadas hoy:

| Categoría | Comisión |
|---|---|
| Moda, calzado, relojes, lujo | **6 %** |
| Libros, hogar, cocina, música, bricolaje, muebles | **5 %** |
| Belleza, deportes, equipaje | **4 %** |
| Todas las demás | **3 %** |
| Electrodomésticos, electrónica móvil, Fire TV | **2,5 %** |
| **Videojuegos y consolas**, alimentación | **1 %** |
| Tarjetas regalo, vino, apps Android | **0 %** |

**Haz la cuenta antes de ilusionarte.** Una página sobre un videojuego de
70 € gana **0,70 € por copia vendida** a través de tu enlace. Para ganar
100 € hacen falta 143 compras confirmadas. Si el tema es moda o libros, la
misma audiencia deja cinco o seis veces más.

Obligatorio: **decir que son enlaces de afiliado**. En España es un
requisito de consumo, y Amazon lo exige en sus condiciones.

## 3 · Donaciones y suscripción — para audiencia fiel y pequeña

**Ko-fi**, **Buy Me a Coffee**, **GitHub Sponsors**. No necesitan volumen:
necesitan que a alguien le hayas resuelto algo. Es lo más sensato para una
herramienta útil o un proyecto de código abierto.

## 4 · Publicidad — la última, no la primera

**AdSense** pide, según su propia página: ser mayor de edad, **contenido
propio y original**, cumplir sus políticas y tener acceso al HTML del
sitio. La aprobación no es automática y un sitio escaso o copiado se
rechaza.

Google **no publica** cuánto se paga por mil visitas: depende del tema,
del país y de la temporada. Así que no te fíes de ninguna cifra que
encuentres por ahí, la mía incluida: **la única forma honesta es medirlo
en tu propio sitio** después de un mes.

Y tiene dos costes que nadie cuenta:

- **Ensucia la página.** Es lo contrario de todo lo que cuidamos en la
  biblioteca: bloques que saltan, cosas que se mueven, CLS por las nubes.
- **Obliga al consentimiento de cookies.** En España, publicidad
  personalizada sin consentimiento previo es infracción del RGPD y de la
  LSSI. El banner que tanto odias se vuelve obligatorio.

## 5 · Patrocinio directo

Una marca del sector paga por aparecer. Sin intermediarios, sin cookies, y
suele pagar mejor que la publicidad automática — pero hay que buscarlo uno
mismo y requiere que la web ya tenga algo que enseñar.

## Lo legal, en España y en corto

**Esto no es asesoramiento fiscal: es lo que hay que ir a preguntarle a un
gestor.** Los cuatro puntos:

1. **Ingresos recurrentes → alta de autónomo** y declararlos. Un ingreso
   suelto y pequeño es otra conversación; la recurrencia es lo que cambia
   las cosas.
2. **IVA**: vender a particulares de la UE tiene reglas propias.
3. **Aviso legal, política de privacidad y de cookies** si cobras, mides o
   anuncias.
4. **Consentimiento de cookies de verdad** si hay publicidad o analítica
   que identifique. Si usas analítica sin cookies (Plausible, Umami,
   GoatCounter), te ahorras el banner.

---

## Lo que yo haría con una web tuya

1. **Publicar gratis en GitHub Pages** y dejarla correr.
2. **Medir** un mes, con analítica sin cookies. Si no entra nadie, el
   problema no es monetizar.
3. Si hay audiencia y el tema lo permite, **afiliación** mirando primero la
   comisión de esa categoría.
4. **Vender algo propio** si lo que has hecho resuelve un problema real.
5. **Publicidad, la última**, y solo con volumen que la justifique.

Lo que no haría: poner AdSense en una página con diez visitas. Ensucia el
trabajo, obliga al banner de cookies y no paga ni el dominio.
