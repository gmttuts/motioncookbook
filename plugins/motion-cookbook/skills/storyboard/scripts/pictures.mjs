// Pictures for the board from services outside: price first, one sample, then the rest. No dependencies.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { fail, pictureSize, readSvg, SIZES } from './core.mjs'; import { SERVICES, CONNECTORS } from './services.mjs';
const MOCK = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.PICTURES_MOCK || '') ? process.env.PICTURES_MOCK : null; // tests: every request goes to this computer, with no real key
const keyOf = s => MOCK ? 'mock-key-0123456789' : s.key.map(k => process.env[k]).find(Boolean) || '';
const wait = ms => new Promise(r => setTimeout(r, MOCK ? 5 : ms)), usd = n => `$${n < .1 ? n.toFixed(3) : n.toFixed(2)}`;
const LIMIT = 60e6;

function client(key, dir) {
  const clean = t => key && key.length > 5 ? String(t).split(key).join('[key]') : String(t);
  const go = async (url, o = {}) => {
    const to = MOCK && !url.startsWith(MOCK) ? `${MOCK}/${url.replace(/^https?:\/\//, '')}` : url;
    for (let n = 0; ; n++) {
      let r; try { r = await fetch(to, { ...o, redirect: o.headers ? 'error' : 'follow', signal: AbortSignal.timeout(300000) }); } catch (e) { throw Error(clean(`no connection to ${new URL(url).host}: ${e.cause?.code || e.message}`)); }
      if (r.ok) return r;
      const t = clean(await r.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
      if (r.status === 429 && n < 3 && !/quota|billing|credit|balance/i.test(t)) { await wait(1000 * Math.min(30, +r.headers.get('retry-after') || 5 * (n + 1))); continue; }
      if (/API_KEY_SERVICE_BLOCKED|are blocked\./.test(t)) throw Error(`${new URL(url).host} answered 403: this key may not call this service. Its owner allows the service in the restrictions of the key, or makes a new key for it. Nothing was made or paid.`);
      throw Error(`${new URL(url).host} answered ${r.status}${{ 401: ' (the key is wrong or missing)', 402: ' (no credit left)', 403: ' (not allowed, or no credit)', 404: ' (no such model?)' }[r.status] || ''}: ${t}`);
    }
  };
  return {
    key, wait, json: f => JSON.parse(fs.readFileSync(path.resolve(dir, f), 'utf8')),
    text: async u => (await go(u)).text(), get: async (u, headers) => (await go(u, { headers })).json(),
    post: async (u, body, headers = {}) => (await go(u, { method: 'POST', headers: body instanceof FormData ? headers : { 'content-type': 'application/json', ...headers }, body: body instanceof FormData ? body : JSON.stringify(body, (k, v) => v === null ? undefined : v) })).json(),
    only: (u, host) => { const h = (() => { try { return new URL(u); } catch { return null; } })(); if (!h || !(MOCK ? u.startsWith(MOCK + '/') : h.protocol === 'https:' && (h.hostname === host || h.hostname.endsWith('.' + host)))) throw Error(`unexpected address in the answer: ${u}`); return u; }, // the key only goes to its own service
    async file(x) { if (x.b64) return Buffer.from(x.b64, 'base64'); if (!/^https:/.test(x.url) && !/^http:\/\/127\.0\.0\.1:/.test(x.url)) throw Error('the picture has no safe address'); const r = await go(x.url), d = Buffer.from(await r.arrayBuffer()); if (d.length > LIMIT) throw Error('the picture is larger than 60 MB'); return d; }
  };
}
const kind = d => d[0] === 0x89 && d[1] === 0x50 ? 'png' : d[0] === 0xff && d[1] === 0xd8 ? 'jpg' : d.subarray(0, 4).toString() === 'RIFF' && d.subarray(8, 12).toString() === 'WEBP' ? 'webp' : /^\s*(<\?xml[\s\S]*?\?>\s*|<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg[\s>]/i.test(d.subarray(0, 3000).toString()) ? 'svg' : null;
const clear = f => { const d = fs.readFileSync(f); return d.subarray(12, 16).toString() === 'IHDR' && (d[25] === 6 || d[25] === 4); };

export function read(file) {
  const f = path.resolve(file); let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { fail(`Cannot read ${file}: ${e.message}`); }
  const dir = path.dirname(f), board = path.resolve(dir, j.board || 'board.json'), B = fs.existsSync(board) ? JSON.parse(fs.readFileSync(board, 'utf8')) : null, S = j.size || B?.size || SIZES[B?.ratio] || [1920, 1080], seen = new Set();
  if (!j.pictures?.length) fail('"pictures" is empty.');
  const list = j.pictures.map(p => {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(p.id || '')) fail(`Every picture needs an "id" of small letters, digits and hyphens: ${JSON.stringify(p.id)}`); if (seen.has(p.id)) fail(`Two pictures are called "${p.id}".`); seen.add(p.id);
    if (!p.prompt) fail(`"${p.id}" has no "prompt".`);
    const service = p.service || j.service, s = SERVICES[service]; if (service && !s) fail(`Unknown service "${service}". There are: ${Object.keys(SERVICES).join(', ')}. For another one use "compatible", a connector, or add the file by hand.`);
    const same = service === j.service, places = []; (B?.scenes || []).forEach((x, i) => { const go = l => { if (l.picture === p.id) places.push({ n: i + 1, l }); (l.layers || []).forEach(go); }; (x.layers || []).forEach(go); }); const big = places.map(x => x.l).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    return { ...p, service, s, places, quality: p.quality || j.quality, workflow: p.workflow || j.workflow, model: p.model || (same && j.model) || s?.model, params: { ...(same && j.params), ...p.params }, w: Math.round(p.w || big?.w || S[0]), h: Math.round(p.h || big?.h || S[1]), refs: p.references || j.references || [], prompt: [p.prompt, j.style && `Style: ${j.style}`, p.transparent && 'The subject alone, whole, on a fully transparent background.', p.text ? '' : 'No words, letters, numbers, logos or watermark in the picture.'].filter(Boolean).join('\n\n') };
  });
  return { dir, board, B, list, raw: j, made: path.join(dir, 'assets/pictures/made.json') };
}
const log = P => fs.existsSync(P.made) ? JSON.parse(fs.readFileSync(P.made, 'utf8')) : [];
const reference = (dir, r) => { const f = path.resolve(dir, r); if (!fs.existsSync(f)) throw Error(`reference not found: ${r}`); const data = fs.readFileSync(f), ext = kind(data); if (!['png', 'jpg', 'webp'].includes(ext)) throw Error(`reference must be PNG, JPG or WebP: ${r}`); const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`; return { data, ext, mime, uri: `data:${mime};base64,${data.toString('base64')}` }; };

// keeps the file as a new version, writes down where it came from, and puts it into the board
function keep(P, p, data, from) {
  const ext = kind(data); if (!ext) throw Error('the answer is no PNG, JPG, WebP or SVG');
  const home = path.dirname(P.made), all = log(P), v = 1 + Math.max(0, ...all.filter(x => x.id === p.id).map(x => x.version)); fs.mkdirSync(home, { recursive: true });
  if (ext === 'svg') data = Buffer.from(data.toString('utf8').replace(/<script[\s\S]*?(<\/script\s*>|\/>)|<foreignObject[\s\S]*?<\/foreignObject\s*>|\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '')); // drawings only, nothing that runs
  let f = path.join(home, `${p.id}-v${v}.${ext}`); fs.writeFileSync(f, data); const notes = [];
  if (ext === 'webp') { const png = f.replace(/webp$/, 'png'); for (const [c, a] of [['sips', ['-s', 'format', 'png', f, '--out', png]], ['magick', [f, png]], ['ffmpeg', ['-v', 'error', '-y', '-i', f, png]]]) { try { execFileSync(c, a, { stdio: 'ignore' }); if (fs.existsSync(png)) break; } catch { } } if (fs.existsSync(png)) { fs.unlinkSync(f); f = png; } else notes.push('it is WebP: turn it into PNG before the hand-over'); }
  const src = path.relative(P.dir, f).split(path.sep).join('/'), svg = f.endsWith('.svg'), z = svg ? null : pictureSize(f);
  if (svg) notes.push(...readSvg(f).warn); if (z && p.transparent && !(f.endsWith('.png') && clear(f))) notes.push('it should be transparent and is not: cut it out, or ask a model that can');
  const want = p.w / p.h, got = z ? z[0] / z[1] : want; if (Math.abs(Math.log(got / want)) > .12) notes.push(`its shape is ${z[0]} × ${z[1]}, the frame needs ${p.w} × ${p.h}: look at what is cropped`);
  all.push({ id: p.id, version: v, file: src, size: z ? [z[0], z[1]] : 'vector', ...from, prompt: p.prompt, references: p.refs, date: new Date().toLocaleDateString('sv') }); fs.writeFileSync(P.made, JSON.stringify(all, null, 1)); use(P, p.id, all.at(-1)); page(P);
  return { src, notes, z };
}
function use(P, id, x) {
  if (!P.B) return 0; const raw = JSON.parse(fs.readFileSync(P.board, 'utf8')); let n = 0;
  const go = l => { if (l.picture === id) { l.src = x.file; n++; const svg = x.file.endsWith('.svg'); if (svg) { l.kind = 'svg'; } else l.kind = 'image'; } (l.layers || []).forEach(go); }; raw.scenes.forEach(s => (s.layers || []).forEach(go)); if (n) fs.writeFileSync(P.board, JSON.stringify(raw, null, 1)); return n;
}
function page(P) {
  const all = log(P), esc = t => String(t ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
  fs.writeFileSync(path.join(P.dir, 'PICTURES.md'), `# Pictures\n\nWritten by the storyboard scripts. The newest version of each picture stands in the board unless \`use\` chose another.\n\n| Picture | File | From | Model | Date | Cost | Rights |\n|---|---|---|---|---|---|---|\n${all.map(x => `| ${x.id} | \`${x.file}\` | ${esc(x.service)} | ${esc(x.model)} | ${x.date} | ${x.cost == null ? '?' : usd(x.cost)} | ${esc(x.rights || 'not checked')} |`).join('\n')}\n\n## Prompts\n\n${all.map(x => `**${x.id} v${x.version}**\n\n${x.prompt}\n`).join('\n')}`);
}
const quote = async (P, p) => { if (!p.s) return null; try { return await p.s.price?.(p, client(keyOf(p.s), P.dir), p.refs.map(r => reference(P.dir, r))) || null; } catch (e) { return { note: `no price: ${e.message.slice(0, 120)}` }; } };

export function services() {
  console.log('Through a key (the person sets it; it is never shown here):');
  for (const [id, s] of Object.entries(SERVICES)) console.log(`  ${id.padEnd(11)} ${s.free ? 'LOCAL   ' : keyOf(s) ? 'KEY SET ' : 'no key  '} ${s.name}\n${' '.repeat(23)}${[s.model && `starts with ${s.model}`, s.refs ? `up to ${s.refs} reference pictures` : 'no references here', s.alpha && 'transparent', s.svg && 'SVG', s.know].filter(Boolean).join(' · ')}\n${' '.repeat(23)}${s.key.length ? `${s.key[0]} · ${s.keys || ''} · ` : ''}${s.page}`);
  console.log('\nThrough a connector (the person signs in, no key):'); for (const [n, [u, w]] of Object.entries(CONNECTORS)) console.log(`  ${n.padEnd(13)} ${u.padEnd(38)} ${w}`);
  console.log('\nBy hand: "prompts" writes texts to paste into ChatGPT, Gemini, Higgsfield or any other app; "add" brings the files in.');
}
export async function run(file, args) {
  const [cmd = 'plan', ...rest] = args, P = read(file), flag = n => { const i = rest.indexOf('--' + n); return i < 0 ? null : rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[i + 1]; }, only = flag('only'), have = id => log(P).some(x => x.id === id), find1 = id => P.list.find(p => p.id === id) || fail(`No picture "${id}" in ${path.basename(file)}.`);
  if (typeof only === 'string') only.split(',').forEach(find1);
  let list = P.list.filter(p => typeof only === 'string' ? only.split(',').includes(p.id) : true);
  if (cmd === 'plan') {
    let sum = 0, open = 0;
    for (const p of list) {
      const q = await quote(P, p), at = [...new Set(p.places.map(x => x.n))].join(', '); if (!have(p.id)) q?.usd == null ? open++ : sum += q.usd;
      console.log(`${have(p.id) ? 'made ' : 'open '} ${p.id.padEnd(16)} ${p.service ? `${p.service}, ${p.model}` : 'no service chosen'}, ${p.w} × ${p.h}${p.transparent ? ', transparent' : ''}, ${at ? `scene ${at}` : 'IN NO SCENE: give an image layer "picture": "' + p.id + '"'}\n      ${q ? `${q.usd != null ? (/more|starts/.test(q.note || '') ? 'from ' : 'about ') + usd(q.usd) : ''}${q.note ? `${q.usd != null ? ', ' : ''}${q.note}` : ''}` : p.s ? `price: ${p.s.page}` : ''}${p.s && !p.s.free && !keyOf(p.s) ? `\n      NO KEY: the person sets ${p.s.key[0]} (${p.s.keys || p.s.page})` : ''}${p.s && p.refs.length > p.s.refs ? `\n      TOO MANY REFERENCES: ${p.service} takes ${p.s.refs}` : ''}${p.transparent && p.s && !p.s.alpha ? `\n      NOT TRANSPARENT: ${p.service} is not known to do it` : ''}`);
    }
    console.log(`\nOne try of each open picture: from ${usd(sum)}${open ? `, and ${open} without a known price` : ''}. Two or three tries are normal. Ask before "make".`); return;
  }
  if (cmd === 'prompts') { const out = path.join(P.dir, 'PROMPTS.md'); fs.writeFileSync(out, `# Prompts to paste\n\n${list.map(p => `## ${p.id}\n\nShape ${p.w} × ${p.h}${p.transparent ? ', PNG with transparent background' : ''}. ${p.places.length ? `For scene ${[...new Set(p.places.map(x => x.n))].join(', ')}.` : ''}${p.refs.length ? ` Attach: ${p.refs.join(', ')}.` : ''} Save as \`${p.id}.png\`.\n\n\`\`\`\n${p.prompt}\n\`\`\`\n`).join('\n')}`); console.log(`texts    ${path.relative(process.cwd(), out)}`); return; }
  if (cmd === 'add') { const [id, f] = rest, p = find1(id); if (!f || !fs.existsSync(f)) fail('add <id> <file> --from "Higgsfield, model" [--rights "…"]'); const from = flag('from'); if (typeof from !== 'string') fail('Say where it comes from: --from "Higgsfield, Soul 2" or --from "photo by the client".'); const [service, ...m] = from.split(','); if (fs.statSync(f).size > LIMIT) fail('The file is larger than 60 MB.'); let r; try { r = keep(P, p, fs.readFileSync(f), { service: service.trim(), model: m.join(',').trim() || '-', cost: null, ...(typeof flag('rights') === 'string' && { rights: flag('rights') }) }); } catch (e) { fail(`${id}: ${e.message}`); } console.log(`added    ${r.src}`); r.notes.forEach(n => console.log(`LOOK     ${id}: ${n}`)); return; }
  if (cmd === 'use') { const [id, v] = rest, x = log(P).find(x => x.id === id && x.version === +String(v).replace(/^v/, '')) || fail(`No version ${v} of "${id}".`); console.log(`${use(P, id, x)} layers now show ${x.file}`); return; }
  if (cmd !== 'make') fail('pictures <pictures.json> plan | make | prompts | add | use');
  if (typeof only !== 'string') list = list.filter(p => !have(p.id)); if (!list.length) { console.log('Every picture is made. For another try: --only <id>'); return; }
  const said = flag('said'); if (typeof said !== 'string' && list.some(p => !p.s?.free)) fail('This may cost money and sends the prompts out. Show "plan", ask, then: make --said "their words".');
  for (const p of list) { if (!p.s) fail(`"${p.id}" has no service.`); if (!p.s.free && !keyOf(p.s)) fail(`No key for ${p.service}. The person sets ${p.s.key[0]} themselves (${p.s.keys || p.s.page}); never ask for it in the chat.`); if (p.refs.length > p.s.refs) fail(`${p.service} takes ${p.s.refs} reference pictures here, "${p.id}" has ${p.refs.length}.`); }
  if (typeof only !== 'string' && !rest.includes('--all') && list.length > 1) { console.log(`First only "${list[0].id}", to see the look. The other ${list.length - 1}: make --all.`); list = list.slice(0, 1); }
  let bad = 0, k = 0, sum = 0; const one = async p => {
    try {
      const c = client(keyOf(p.s), P.dir), refs = p.refs.map(r => reference(P.dir, r)), q = await quote(P, p), got = await p.s.make(c, p, refs); if (!got?.length) throw Error('no picture in the answer');
      const cost = p._cost ?? q?.usd ?? null; for (const g of got) { const r = keep(P, p, await c.file(g), { service: p.service, model: p.model, cost: cost == null ? null : cost / got.length, said }); console.log(`made     ${r.src}${r.z ? `  ${r.z[0]} × ${r.z[1]}` : '  vector'}${cost == null ? '' : `  about ${usd(cost / got.length)}`}`); r.notes.forEach(n => console.log(`LOOK     ${p.id}: ${n}`)); } sum += cost || 0;
    } catch (e) { bad++; console.log(`ERROR    ${p.id}: ${e.message}`); }
  };
  await Promise.all(Array.from({ length: Math.min(3, list.length) }, async () => { while (k < list.length) await one(list[k++]); }));
  console.log(`\nabout ${usd(sum)} by the known prices. Look at every picture yourself, then draw the board.`); if (bad) process.exit(1);
}
