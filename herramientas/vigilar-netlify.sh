#!/usr/bin/env bash
# Mira si Netlify sirve la web. Si no, apunta el DNS de Cloudflare a GitHub Pages;
# si vuelve, lo devuelve a Netlify. Siempre en gris (proxied=false): Cloudflare en
# naranja lo bloquean las operadoras durante LaLiga.
set -euo pipefail

DOMINIO=poltaugourdeau.com
NETLIFY_APEX=apex-loadbalancer.netlify.com
NETLIFY_WWW=magenta-cat-dee0cb.netlify.app
GITHUB=poltaugourdeau.github.io
API=https://api.cloudflare.com/client/v4

# Netlify por su dirección propia, que no depende del DNS. Tres intentos para no saltar por un fallo suelto.
netlify_ok() {
  for i in 1 2 3; do
    cuerpo=$(curl -sS -m 20 -w '\n%{http_code}' "https://$NETLIFY_WWW/portfolio.dc.html" || true)
    codigo=${cuerpo##*$'\n'}
    if [ "$codigo" = 200 ] && ! grep -qi 'site not available' <<<"$cuerpo"; then return 0; fi
    sleep 20
  done
  return 1
}

cf() { curl -sS -m 30 -H "Authorization: Bearer $CF_API_TOKEN" -H 'Content-Type: application/json' "$@"; }

zona=$(cf "$API/zones?name=$DOMINIO" | jq -r '.result[0].id')
[ -n "$zona" ] && [ "$zona" != null ] || { echo "No encuentro la zona $DOMINIO en Cloudflare"; exit 1; }

registro() { cf "$API/zones/$zona/dns_records?type=CNAME&name=$1" | jq -r '.result[0] | "\(.id) \(.content)"'; }
read -r id_apex destino_apex <<<"$(registro "$DOMINIO")"
read -r id_www destino_www <<<"$(registro "www.$DOMINIO")"
echo "DNS ahora: $DOMINIO -> $destino_apex · www -> $destino_www"

cambiar() { # id nombre destino
  cf -X PATCH "$API/zones/$zona/dns_records/$1" \
    --data "{\"type\":\"CNAME\",\"name\":\"$2\",\"content\":\"$3\",\"proxied\":false,\"ttl\":60}" \
    | jq -e '.success' >/dev/null
}

# Modo prueba: reescribe cada registro con lo que ya tiene. Comprueba que la clave puede editar sin cambiar nada.
if [ "${PRUEBA:-}" = true ]; then
  for par in "$id_apex $destino_apex" "$id_www $destino_www"; do
    set -- $par
    cf -X PATCH "$API/zones/$zona/dns_records/$1" --data "{\"content\":\"$2\"}" | jq -e '.success' >/dev/null
  done
  echo "Prueba: la clave puede editar el DNS (reescrito igual, sin cambios)"
  exit 0
fi

if netlify_ok; then
  if [ "$destino_apex" = "$GITHUB" ]; then
    cambiar "$id_apex" "$DOMINIO" "$NETLIFY_APEX"
    cambiar "$id_www" "www.$DOMINIO" "$NETLIFY_WWW"
    echo "cambio=netlify" >> "${GITHUB_OUTPUT:-/dev/null}"
    echo "Netlify ha vuelto: DNS devuelto a Netlify"
  else
    echo "Netlify funciona: no hago nada"
  fi
else
  if [ "$destino_apex" != "$GITHUB" ]; then
    cambiar "$id_apex" "$DOMINIO" "$GITHUB"
    cambiar "$id_www" "www.$DOMINIO" "$GITHUB"
    echo "cambio=github" >> "${GITHUB_OUTPUT:-/dev/null}"
    echo "Netlify no responde: DNS apuntado a GitHub Pages"
  else
    echo "Netlify sigue caído y ya estamos en GitHub Pages"
  fi
fi
