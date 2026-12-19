#!/usr/bin/env node
// Detector de claves (seguridad paso 4, 19-dic): busca claves reales (GitHub, Anthropic, OpenAI, AWS, Tailscale, Slack, Google,
// claves privadas) en los ficheros del repo. Lo corre GitHub en cada subida (.github/workflows/claves.yml): si encuentra una, la
// subida sale en rojo y Pol recibe el correo de GitHub. Sin dependencias y sin modelo.
// Copia del cerebro (proyectos/buscar-claves.mjs). Uso: node .github/buscar-claves.mjs [ficheros...]   (sin argumentos: todo lo que sigue git)   Salida: 0 limpio, 1 hay claves.
// Lo que encuentra NO se imprime entero (solo el principio), para no volver a filtrarlo en el registro.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

export const PATRONES = [
  ['clave de GitHub', /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ['clave fina de GitHub', /\bgithub_pat_[A-Za-z0-9_]{60,}\b/],
  ['clave de Anthropic', /\bsk-ant-[A-Za-z0-9_-]{30,}/],
  ['clave de OpenAI', /\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/],
  ['clave de AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['clave de Tailscale', /\btskey-[a-z]+-[A-Za-z0-9]{10,}-[A-Za-z0-9]{10,}/],
  ['token de Slack', /\bxox[abpr]-[A-Za-z0-9-]{20,}/],
  ['clave de Google', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['clave privada', /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/],
];
export function buscar(texto) {
  const hallados = [];
  texto.split('\n').forEach((l, i) => { for (const [nombre, re] of PATRONES) { const m = re.exec(l); if (m) hallados.push({ linea: i + 1, nombre, inicio: m[0].slice(0, 8) + '…' }); } });
  return hallados;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  let ficheros = process.argv.slice(2);
  if (!ficheros.length) ficheros = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\0').filter(Boolean);
  let total = 0;
  for (const f of ficheros) {
    let t; try { const b = fs.readFileSync(f); if (b.length > 5 << 20 || b.subarray(0, 8000).includes(0)) continue; t = b.toString('utf8'); } catch (e) { if (e.code === 'ENOENT' || e.code === 'EISDIR') continue; throw e; }
    for (const h of buscar(t)) { console.log(`${f}:${h.linea}: posible ${h.nombre} (${h.inicio})`); total++; }
  }
  if (total) { console.log(`\n${total} posibles claves. Si es real: revócala YA en su web (borrarla del repo no basta, queda en el historial).`); process.exit(1); }
  console.log(`Sin claves en ${ficheros.length} ficheros.`);
}
