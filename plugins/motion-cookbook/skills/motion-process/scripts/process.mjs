#!/usr/bin/env node
// Keeps the approvals of a film project. State: process.json. For people: APPROVALS.md. Shown versions: approvals/.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const STEPS = ['brief', 'script', 'sketch', 'look', 'board', 'animatic', 'film', 'final'];
const TYPES = ['launch', 'saas', 'knowledge', 'showreel', 'logo', 'brand', 'advert', 'title', 'animation'];
// Lean (short): brief and script are approved, together if they like, then the sketch; Claude makes and keeps look and board itself and shows the film.
const GROUPS = { full: STEPS.map(s => [s]), short: [['brief', 'script'], ['sketch'], ['look'], ['board'], ['animatic'], ['film', 'final']], lazy: STEPS.map(s => [s]) };
const NAME = {
  en: { brief: 'Brief', script: 'Script', sketch: 'Sketch', look: 'Style frames', board: 'Storyboard', animatic: 'Animatic', film: 'Animation and sound', final: 'Final files' },
  vi: { brief: 'Brief', script: 'Kịch bản', sketch: 'Phác thảo (sketch)', look: 'Khung phong cách (style frame)', board: 'Storyboard', animatic: 'Animatic', film: 'Chuyển động và âm thanh', final: 'Tệp cuối' }
};
const STATE = {
  en: { open: 'not started', shown: 'waiting for you', changing: 'being changed', approved: 'approved', skipped: 'skipped', assumed: 'not approved: no questions wanted' },
  vi: { open: 'chưa làm', shown: 'chờ bạn duyệt', changing: 'đang sửa', approved: 'đã duyệt', skipped: 'bỏ qua', assumed: 'chưa ai duyệt: bạn dặn không hỏi' }
};
const NO = { brief: '1', script: '2', sketch: '3', look: '4', board: '5', animatic: '5b', film: '6', final: '7' };
const HELP = `node process.mjs <command>, run in the project folder
  start --type ${TYPES.join('|')} [--ui en|vi]      step by step: the standard
  start --type ... --way short|lazy --said "their words"   only when they chose that way themselves
  way full|short|lazy --said "their words"   they want to work differently from now on
  status                             where the film stands, and what no longer matches an approval
  ready <step>                       exit 1 if an earlier step is open, or approved work was changed since
  show <step> <file> [file ...]      keep this version, then show it to the person
  show <step> <file> --brought "their words"   something they already have, before the earlier steps are closed
  approve <step> [step] --said "their words" [--file the version they chose, or all: every idea goes on to the sketch]
  copy sketch|look|board --to none|illustrator|figma|aftereffects[,...] --said "their words" [--until "they finish there"]
                                     after every yes to a picture step: go on, or a copy for a design app first
  home <step> --said "their words"   they have finished in the app and nothing changed (changed: show the step again)
  change <step> --said "their words"
  skip <step> [step] --said "their words"   they said themselves that they do not want this step; your own reason is not enough
  skip animatic --why "..."          the only step you may leave out yourself
  assume <step> --why "..."          lazy mode only
  keep <step> <file> [file ...] --why "what you chose and why" [--aside "what you set aside"]   lazy, and look and board of the lean way: file the step, go on without a stop
  review                             writes REVIEW.html: every step with its files, choices and reasons
  reopen <step> --why "..."          go back; every later approval is looked at again
  redo <what> --said "their words"    after the finished film: script | sketch | look | board | motion | music | voice | effects | files
  time SCRIPT.md --lang en|vi [--speed 3]   speaking time of each line against its seconds; --speed when the real voice was measured
steps: ${STEPS.join(', ')}`;
// Said again after every command, so that it is still there when a long conversation was shortened.
const DO = {
  brief: 'Now: one page, show it, wait.', script: 'Now: lines with seconds, show them, wait.',
  sketch: 'Now: ask 2D, 3D or mixed and how many sketches; draw every scene in grey as pictures; show, wait. Nothing finished, nothing moving.',
  look: 'Now: ask how many looks and where the pictures come from; draw the same two to four scenes in each look; show, wait. No film yet.',
  board: 'Now: every scene of the sketch in the chosen look, with times; show, wait. No film before this yes.',
  animatic: 'Now: offer it, recommend leaving it out.', film: 'Now: ask for the tool and the sound, then animate the approved board; show, wait.', final: 'Now: export, check, show, ask what to change.'
};
const OWN = ['look', 'board', 'animatic'], chosen = (p, s) => p.way === 'lazy' || (p.way === 'short' && OWN.includes(s)); // steps that Claude closes itself
// After the yes to a picture step that the person approves: go on, or copy it into a design app first.
const PIC = ['sketch', 'look', 'board'];
function ask(p, s) { const x = [...STEPS.slice(0, STEPS.indexOf(s))].reverse().find(x => PIC.includes(x) && p.steps[x].state !== 'skipped'); return x && p.steps[x].state === 'approved' && !chosen(p, x) && (!p.steps[x].copy || p.steps[x].copy.until) ? x : null; }
function question(p, x, next) {
  const c = p.steps[x].copy, N = NAME[p.ui], vi = p.ui === 'vi'; if (c?.until) return `${x} is with them in ${c.to}: wait until they say it is finished, bring the changes home, show ${x} again or run: home ${x} --said "..."`;
  return `Ask now, before any other question: "${vi ? `${N[x]} đã duyệt. Làm tiếp ${N[next]}, hay chép sang Illustrator, Figma hoặc After Effects trước? Hoặc khác, bạn nói theo ý mình.` : `${N[x]} approved. Go on to ${N[next]}, or copy it to Illustrator, Figma or After Effects first? Or something else, in your own words.`}" Then: copy ${x} --to none|illustrator|figma|aftereffects --said "..."`;
}
const die = m => { console.error('ERROR  ' + m); process.exit(1); };
const [cmd, ...raw] = process.argv.slice(2), opt = {}, args = [];
for (let i = 0; i < raw.length; i++) { if (!raw[i].startsWith('--')) { args.push(raw[i]); continue; } const k = raw[i].slice(2), v = raw[++i]; if (v === undefined || v.startsWith('--') || !v.trim()) die(`--${k} needs a value`); opt[k] = v; }
if (!cmd || cmd === 'help' || cmd === '--help') { console.log(HELP); process.exit(0); }
const F = 'process.json', hash = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'), now = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' '); };
const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return die(`Cannot read ${f}: ${e.message}`); } };
const table = f => { const L = fs.readFileSync(f, 'utf8').split('\n'), rule = l => /^\s*\|[\s:|-]+\|?\s*$/.test(l || ''); return L.filter((l, i) => /^\s*\|/.test(l) && !rule(l) && !rule(L[i + 1])).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); };
const sentences = t => String(t).split(/(?<=[.!?…])\s+/).map(plain).filter(Boolean);
// words that say yes, or name a version, in Vietnamese and English
const YES = /(^|[^\p{L}])(duyệt|ok|oke|okay|okie|ô kê|được|đồng ý|nhất trí|chốt|chọn|lấy|giữ|ưng|ổn|tốt|đẹp|hay|thích|chuẩn|đúng|ừ|vâng|dạ|có|tiếp|làm|đi|dùng|theo|bản|số|phương án|hướng|cả|yes|yep|yeah|sure|approved?|fine|good|great|love|perfect|agreed?|go|next|continue|proceed|take|pick|choose|use|keep|number|option|version|looks?|this one|that one|all|both|first|second|third|[a-k]|\d+)([^\p{L}]|$)/iu;
const NAY = /(không|chưa|ko|đừng)\s+(được|ổn|thích|đồng ý|ưng|duyệt|đẹp|hay|tốt|lấy|chọn|làm)|^\s*(chưa|không|no|nope)([^\p{L}]|$)|(not|n't)\s+(good|ok|okay|yet|approve|like|right|go)/iu;
const plain = s => String(s).normalize('NFC').toLowerCase().replace(/(\p{L})['’](?=\p{L})/gu, '$1').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

if (cmd === 'time') {
  const lang = ['en', 'vi'].includes(opt.lang) ? opt.lang : die('--lang en|vi; other languages have no counted speed here'), f = args[0] || 'SCRIPT.md'; if (!fs.existsSync(f)) die(`No ${f}`);
  const rows = table(f);
  if (!rows.length) die('No rows like: | 1 | 3 | spoken | on screen | picture |');
  const num = (s, no) => { const m = String(s).match(/^(\d+(?:[.,]\d+)?)\s*(?:s|giây)?$/i); return m ? +m[1].replace(',', '.') : die(`Row ${no}: "${s}" is not a length. Write seconds, such as 3 or 2.5`); }, words = s => plain(s).split(' ').filter(Boolean).length, none = s => !s || /^[–—-]+$/.test(s);
  const pace = opt.speed ? +String(opt.speed).replace(',', '.') : lang === 'vi' ? 4 : 2.3; if (!(pace > .5 && pace < 12)) die('--speed is words (Vietnamese: syllables) a second, such as 3');
  let total = 0, bad = 0;
  for (const [no, sec, say = '', see = ''] of rows) {
    const s = num(sec, no), t = none(say) ? 0 : words(say) / pace + .33 * (say.split(/[.!?…]+\s+/).filter(Boolean).length - 1), r = none(see) ? 0 : Math.max(words(see) < 3 ? .8 : 1.2, words(see) / (lang === 'vi' ? 4 : 3));
    total += s; const w = [t > s - .2 && t ? `speaking takes ${t.toFixed(1)} s` : '', r > s ? `reading takes ${r.toFixed(1)} s` : ''].filter(Boolean).join(', '); if (w) bad++;
    console.log(`${w ? 'WARN' : 'ok  '}  ${String(no).padEnd(3)} ${s} s  ${w || [t ? `say ${t.toFixed(1)} s` : '', r ? `read ${r.toFixed(1)} s` : ''].filter(Boolean).join(', ') || 'picture only'}`);
  }
  console.log(`total ${Math.round(total * 100) / 100} s, ${bad} line(s) too long`); process.exit(bad ? 1 : 0);
}
if (cmd === 'start') {
  if (fs.existsSync(F)) die(`${F} is here already. Use status.`);
  if (!TYPES.includes(opt.type)) die(`--type ${TYPES.join('|')}`);
  if (opt.way && !GROUPS[opt.way]) die('--way full|short|lazy');
  if (opt.way && opt.way !== 'full' && !opt.said) die(`The standard is step by step. --way ${opt.way} only when they chose it: give their words with --said. Not sure? Ask them.`);
  const p = { type: opt.type, way: opt.way || 'full', ui: opt.ui === 'vi' ? 'vi' : 'en', steps: Object.fromEntries(STEPS.map(s => [s, { state: 'open', version: 0 }])), log: [] };
  if (p.type === 'logo') Object.assign(p.steps.animatic, { state: 'skipped', text: p.ui === 'vi' ? 'logo không có cắt cảnh để thử nhịp' : 'a logo has no cuts to test', at: now() });
  save(p, 'start', '', `${p.type}, ${p.way}${opt.said ? `: ${opt.said}` : ''}`); status(p); process.exit(0);
}
if (!fs.existsSync(F)) die(`No ${F} here. Run start in the project folder first.`);
const p = read(F); if (!p.steps || !GROUPS[p.way]) die(`${F} is damaged.`);
const step = s => STEPS.includes(s) ? s : die(`Unknown step "${s || ''}". ${STEPS.join(', ')}`), S = s => p.steps[s];
const closed = s => ['approved', 'skipped', 'assumed'].includes(S(s).state), group = s => GROUPS[p.way].findIndex(g => g.includes(s));
const before = s => STEPS.slice(0, STEPS.indexOf(s)).filter(x => !closed(x) && !(group(x) === group(s) && S(x).state === 'shown'));
// One answer closes one step. The same sentence again is nearly always an old yes used twice; short ones ("ok, go on") may repeat.
const once = (text, list) => { const t = plain(text); if (t.split(' ').length < 5 || opt.again) return; const l = p.log.find(l => ['approved', 'skipped'].includes(l.what) && plain(l.text) === t && !list.some(s => s !== l.step && group(s) === group(l.step))); if (l) die(`These words closed ${l.step} already. One answer closes one step: show ${list.join(', ')} and ask. If they really said the same again: --again "when".`); };
const need = (k, what) => opt[k]?.trim() || die(`Give --${k} "${what}"`);

function save(p, what, st, text) {
  p.log.push({ at: now(), what, step: st, text }); fs.writeFileSync(F, JSON.stringify(p, null, 1));
  const N = NAME[p.ui], vi = p.ui === 'vi', T = { ...STATE[p.ui], ...(p.way !== 'full' && { assumed: vi ? 'Claude chọn, bạn xem lại được' : 'chosen by Claude, open to you' }) }, c = s => String(s || '').replace(/\|/g, '/').replace(/\n+/g, ' ');
  fs.writeFileSync('APPROVALS.md', `# ${vi ? 'Các bước và lời duyệt' : 'Steps and approvals'}\n\n| | ${vi ? 'Bước | Tình trạng | Bản | Lời của bạn hoặc lý do | Lúc' : 'Step | State | Version | Your words, or the reason | When'} |\n|---|---|---|---|---|---|\n${STEPS.map(s => { const x = p.steps[s]; return `| ${NO[s]} | ${N[s]} | ${T[x.state]} | ${x.version || ''} | ${c(x.text)} | ${x.at || ''} |`; }).join('\n')}\n\n## ${vi ? 'Nhật ký' : 'Log'}\n\n${p.log.map(l => `- ${l.at} · ${l.what}${l.step ? ' · ' + N[l.step] : ''}${l.text ? ' · ' + c(l.text) : ''}`).join('\n')}\n`);
}
function place(s, p) { const vi = p.ui === 'vi', N = NAME[p.ui], n = STEPS.slice(STEPS.indexOf(s) + 1).find(x => x !== 'animatic' && !chosen(p, x) && !['approved', 'skipped', 'assumed'].includes(p.steps[x].state)); return `${vi ? 'Bước' : 'Step'} ${NO[s]}/7 · ${N[s]}.${n ? ` ${vi ? 'Bạn duyệt xong mới tới' : 'After your yes'}: ${N[n]}.` : ''}`; }
const set = (s, state, text) => { Object.assign(S(s), { state, text, at: now() }); };
// ---------- does the work still match what was approved?
// only the layers of the round the file is in; a frame written in HTML gives its text without tags
const htmlText = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/<(style|script)[\s\S]*?<\/\1>|<br\s*\/?>|<\/(div|p|h\d|li|td|th|section|text|tspan)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&') : '';
const texts = (l, st) => (l || []).filter(x => !x.stage || x.stage === st).flatMap(x => x.kind === 'group' ? texts(x.layers, st) : x.kind === 'html' ? [htmlText(x.src)] : x.words ? [].concat(x.words) : x.kind === 'text' ? [[].concat(x.text).map(t => typeof t === 'string' ? t : JSON.stringify(t)).join(' ')] : []);
const inPic = (l, st, t) => (l || []).some(x => (!x.stage || x.stage === st) && (t(x) || inPic(x.layers, st, t)));
const scenes = f => (read(f).scenes || die(`${f} has no scenes`)).map(s => ({ id: s.id, s: s.duration, say: s.voice || '', read: texts(s.layers, read(f).stage || 'grey').join(' / '), html: inPic(s.layers, read(f).stage || 'grey', x => x.kind === 'html' || x.words), pic: inPic(s.layers, read(f).stage || 'grey', x => x.kind === 'image' && !x.words) }));
const flat = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), sameWords = (x, y) => x.read === y.read || (x.html !== y.html ? (([g, h]) => g.read.split(' / ').every(t => flat(h.read).includes(flat(t))))(x.html ? [y, x] : [x, y]) : flat(x.read) === flat(y.read));
function diff(a, b) {
  const out = [], A = scenes(a), B = scenes(b), ma = read(a).means, mb = read(b).means, ids = x => x.map(s => s.id).join(' ');
  if (ma !== mb) out.push(`2D, 3D or mixed: ${ma || 'nothing'} was chosen, now ${mb || 'nothing'}. That is theirs to change`);
  if (ids(A) !== ids(B)) out.push(`scenes were: ${ids(A)}; now: ${ids(B)}`);
  for (const y of B) { const x = A.find(q => q.id === y.id); if (!x) continue; if (x.s !== y.s) out.push(`${y.id}: ${x.s} s is now ${y.s} s`); if (x.say !== y.say) out.push(`${y.id}: the spoken line changed`); if (!sameWords(x, y)) out.push(`${y.id}: the words on screen changed${y.pic && !x.pic ? '. If they now stand inside a picture, write them into that layer: "words": ["…"]' : ''}`); }
  return out;
}
function drift() {
  const out = [];
  for (const s of STEPS) for (const f of S(s).state === 'approved' || (chosen(p, s) && S(s).state === 'assumed') ? S(s).files || [] : []) {
    if (!fs.existsSync(f.file)) { out.push([s, `${f.file} is gone`, 1]); continue; }
    if (hash(f.file) === f.hash) continue;
    const isBoard = path.basename(f.file).startsWith('board') && f.file.endsWith('.json');
    if (s === 'sketch' && isBoard && ['approved', 'assumed'].includes(S('board').state)) continue; // seen again on the board
    if (s === 'sketch' && isBoard) { diff(f.kept, f.file).forEach(d => out.push([s, d])); continue; }
    if (s === 'board' && isBoard) { const x = q => { const { round, ...r } = read(q); return JSON.stringify(r); }; if (x(f.kept) === x(f.file)) continue; const d = diff(f.kept, f.file); (d.length ? d : ['pictures or notes on the board changed']).forEach(t => out.push([s, t, 1])); continue; }
    if (s === 'look' || s === 'animatic') continue; // choices: the board carries them on
    out.push([s, `${f.file} was changed after ${S(s).state === 'approved' ? 'the approval' : 'it was kept'}`, 1]);
  }
  // spoken lines on the board that nobody approved in the script
  const sc = (S('script').files || []).filter(f => /\.(md|txt)$/.test(f.file)), bd = [...(S('board').files || []), ...(S('sketch').files || [])].find(f => /board.*\.json$/.test(f.file));
  if (sc.length && bd && S('script').state === 'approved' && S('board').state !== 'approved' && fs.existsSync(bd.file)) {
    const all = new Set(sc.flatMap(f => /\.md$/.test(f.file) && table(f.kept).length ? table(f.kept).flat() : [fs.readFileSync(f.kept, 'utf8')]).flatMap(sentences));
    scenes(bd.file).filter(x => x.say && !sentences(x.say).every(y => all.has(y))).forEach(x => out.push(['script', `${x.id}: this line is not in the approved script: "${x.say}"`]));
  }
  return out;
}
function status(p) {
  const N = NAME[p.ui]; let next = null;
  for (const s of STEPS) { const x = p.steps[s]; if (!next && !['approved', 'skipped', 'assumed'].includes(x.state)) next = s; console.log(`${NO[s].padEnd(2)} ${s.padEnd(9)} ${x.state.padEnd(9)} ${x.version ? 'v' + x.version : '  '}  ${x.text ? '"' + x.text + '"' : ''}`); }
  const q = next && p.steps[next].state === 'open' && ask(p, next);
  console.log(next ? `next: ${next} (${N[next]}), ${p.way} way, ${p.type}` : 'every step is closed'); if (next && p.way !== 'lazy') console.log(`${p.way === 'full' ? 'Step by step: every step is shown and gets its own yes.' : 'Lean: brief and script get their yes, then the sketch gets its own; style frames and storyboard you make and choose yourself, both, as pictures; then they see the film.'} ${q ? question(p, q, chosen(p, next) ? 'film' : next === 'animatic' ? 'film' : next) : p.steps[next].state === 'shown' ? 'Shown already: wait for their answer.' : chosen(p, next) ? `Now: make ${next}, choose by references/lazy.md, file it with keep, go on without a stop.` : p.way === 'short' && next === 'film' ? 'Now: choose tool, music and effects by references/lazy.md, animate the board, sound included; show, wait.' : DO[next]}${chosen(p, next) || q ? '' : `\nBegin your message with: ${place(next, p)}`}`); return next;
}

if (cmd === 'status') { status(p); const d = drift(); d.forEach(([s, t]) => console.log(`CHANGED  ${s}: ${t}`)); if (d.length) console.log('Tell the person what changed and why, or put it back. An approval holds only for what was shown.'); process.exit(0); }
// Work that was changed behind an approval stops every later step; differences the person will see on the next board are only named.
const gate = s => { const o = before(s); if (o.length) die(`Not yet: ${o.map(x => `${x} is ${S(x).state}`).join(', ')}.`); const q = !S(s).version && ask(p, s); if (q) die(`Not yet. ${question(p, q, chosen(p, s) ? 'film' : s)}`); const d = drift().filter(([x]) => STEPS.indexOf(x) < STEPS.indexOf(s)); d.forEach(([x, t]) => console.log(`CHANGED  ${x}: ${t}`)); if (d.some(x => x[2])) die(d.some(([x, , y]) => y && S(x).state === 'assumed') ? 'A kept file was changed. Keep that step again, or put it back (approvals/ has it).' : 'An approved file was changed. Put it back (approvals/ has it), or reopen that step and show it again.'); return d.length; };
if (cmd === 'ready') { console.log(gate(step(args[0])) ? 'ready, but tell the person what changed' : 'ready'); process.exit(0); }
if (cmd === 'show' || cmd === 'keep') {
  const s = step(args[0]), files = args.slice(1), lazy = cmd === 'keep'; if (lazy && !chosen(p, s)) die(`keep is for steps that they left to you: this person approves ${s}. Use show.`); const why = lazy && need('why', 'what you chose and why'); if (opt.brought) { if (s === 'film' || s === 'final') die('A film needs its earlier steps.'); } else gate(s);
  if (!files.length) die('Name the files that the person will see.'); files.forEach(f => fs.existsSync(f) && fs.statSync(f).isFile() || die(`No file ${f}`));
  if (closed(s) && !(lazy && S(s).state === 'assumed')) die(`${s} is ${S(s).state}. Use reopen first.`);
  if (['sketch', 'look', 'board'].includes(s) && !files.some(f => /\.(png|jpe?g|webp|gif|svg|html?|pdf|json)$/i.test(f))) die(`${NAME.en[s]}: show its scenes as pictures (a sheet, a page, the board). A moving film or a text is not this step and does not replace it.`);
  const v = S(s).version + 1, dir = path.join('approvals', `${NO[s]}-${s}-v${v}`); fs.mkdirSync(dir, { recursive: true });
  S(s).version = v; S(s).copy = undefined; S(s).brought = opt.brought || undefined; S(s).files = files.map((f, i) => { const twice = files.some((g, j) => j < i && path.basename(g) === path.basename(f)), kept = path.join(dir, (twice ? i + 1 + '-' : '') + path.basename(f)); fs.copyFileSync(f, kept, fs.constants.COPYFILE_FICLONE); return { file: f, hash: hash(f), kept }; }); // a clone where the disk can do it: films cost no extra room
  if (lazy) { S(s).aside = opt.aside; set(s, 'assumed', why); save(p, 'kept', s, `v${v}: ${files.join(', ')}. ${why}`); STEPS.slice(STEPS.indexOf(s) + 1).filter(x => S(x).state === 'assumed' && S(x).files).forEach(x => console.log(`look at ${x} again: ${s} is new. Still right: leave it. Changed: keep it again.`)); console.log(`kept ${dir}. Go on.`); process.exit(0); }
  set(s, 'shown', ''); S(s).since = Date.now(); save(p, 'shown', s, `v${v}: ${files.join(', ')}`); console.log(`kept ${dir}. Show it, ask, and wait.\nBegin your message with: ${place(s, p)}`); if (PIC.includes(s)) console.log(p.ui === 'vi' ? 'Give all three answers, every time: 1. Duyệt, hoặc chọn một số · 2. Nói tôi sửa gì · 3. Tự sửa trực tiếp: tôi mở trong Design của Claude (storyboard skill, claude-canvas.md) · Khác: bạn nói theo ý mình, ví dụ "duyệt số 2, chép sang Figma rồi làm tiếp".' : 'Give all three answers, every time: 1. Approve, or choose a number · 2. Tell me what to change · 3. Edit it yourself: I open it in Claude\'s Design (storyboard skill, claude-canvas.md) · Other: in your own words, such as "number 2, copy it to Figma, then go on".'); process.exit(0);
}
if (cmd === 'approve') {
  const text = need('said', 'the person’s own words'); if (!args.length) step('');
  const list = args.map(step); if (list.some((s, i) => i && group(s) !== group(list[0]) && !S(s).brought)) die('These steps have their own approvals. One at a time.');
  if (p.way !== 'lazy') once(text, list);
  // An approval is an answer: it takes a person longer than a few seconds, and it says yes or names what was chosen.
  for (const s of list) if (!S(s).brought && !process.env.PROCESS_TEST && S(s).since && Date.now() - S(s).since < 8000) die(`${s} was shown ${Math.round((Date.now() - S(s).since) / 1000)} s ago. Nobody has seen it yet: end your message, and wait for the answer.`);
  if ((!YES.test(text) || NAY.test(text)) && !list.some(s => S(s).brought) && !opt.because) die(`"${text}" does not say yes to ${list.join(', ')}. Ask for it. If they did mean yes: --because "how you know", and it is written down with their words.`);
  if (/\?\s*$/.test(text) && !opt.because) die(`"${text}" is a question. Answer it, then ask for the yes.`);
  for (const s of list) { if (S(s).state !== 'shown' && !(chosen(p, s) && S(s).state === 'assumed' && S(s).files)) die(`${s} is ${S(s).state}: only what was shown can be approved.`); for (const f of S(s).files) if (!fs.existsSync(f.file) || hash(f.file) !== f.hash) die(`${f.file} changed since it was shown. Show it again.`); }
  for (const s of list) { const o = before(s).filter(x => !list.includes(x)); if (o.length) die(`Not yet: ${o.map(x => `${x} is ${S(x).state}`).join(', ')}.`); }
  if (list.includes('script')) { const t = S('script').files.filter(f => /\.(md|txt)$/.test(f.file)); if (t.length > 1 && opt.file !== 'all') { const pick = t.find(f => f.file === opt.file) || die(`Which version did they choose? --file ${t.map(f => f.file).join(' or --file ')}, or --file all: they want to see every idea as a sketch before they choose`); S('script').files = [pick]; } }
  list.forEach(s => { delete S(s).since; if (opt.because) S(s).because = opt.because; set(s, 'approved', opt.because ? `${text} (${opt.because})` : text); save(p, 'approved', s, text); }); status(p); if (list.includes('final')) console.log('Now ask: keep it as it is, or change a part? Script, sketch, look, storyboard, motion, music, voice, effects, or another shape (SKILL.md, part 7; redo <what>).'); process.exit(0);
}
if (cmd === 'copy') {
  const s = step(args[0]), t = need('said', 'their words'), to = need('to', 'none, illustrator, figma, aftereffects').split(',').map(x => x.trim()); if (!PIC.includes(s)) die('copy is for sketch, look and board.');
  if (to.some(x => !['none', 'illustrator', 'figma', 'aftereffects'].includes(x))) die('--to none, or one or more of illustrator,figma,aftereffects'); if (S(s).state !== 'approved') die(`${s} is ${S(s).state}: copy what has its yes.`);
  S(s).copy = { to: to.join(', '), ...(opt.until ? { until: opt.until } : {}) }; save(p, 'copy', s, `${to.join(', ')}: ${t}`); if (to[0] !== 'none') console.log(`Make the copy now: storyboard skill, handoff.md. ${{ sketch: 'figma|ai|ae styles.json <number>', look: 'figma|ai|ae looks.json <number>', board: 'figma|ai|ae board.json' }[s]}. Look at it, give the link or the path.`); status(p); process.exit(0);
}
if (cmd === 'home') { const s = step(args[0]), t = need('said', 'their words'); if (!S(s).copy?.until) die(`${s} is not with them.`); delete S(s).copy.until; save(p, 'home', s, t); status(p); process.exit(0); }
if (cmd === 'change') { const s = step(args[0]), t = need('said', 'their note'); if (S(s).state !== 'shown') die(`${s} is ${S(s).state}. Use reopen for a closed step.`); set(s, 'changing', t); STEPS.slice(STEPS.indexOf(s) + 1).filter(x => S(x).state === 'shown').forEach(x => { set(x, 'changing', `${s} is being changed`); console.log(`show ${x} again afterwards`); }); save(p, 'change', s, t); const n = p.log.filter(l => l.what === 'change' && l.step === s).length; console.log(n > 2 ? `round ${n} on this step: offer two clear alternatives instead of another small change` : `round ${n}`); process.exit(0); }
if (cmd === 'way') {
  const w = args[0], t = need('said', 'their words'); if (!GROUPS[w]) die('way full|short|lazy'); if (w === p.way) die(`It is ${w} already.`);
  p.way = w; save(p, 'way', '', `${w}: ${t}`); status(p); process.exit(0);
}
if (cmd === 'skip' && !(args.length === 1 && args[0] === 'animatic') && p.way !== 'lazy') {
  const list = args.map(step); if (!list.length) step('');
  if (!opt.said) die(`${list.join(', ')}: only the person can leave out a step. Ask: "${p.ui === 'vi' ? `Bỏ qua ${list.map(s => NAME.vi[s]).join(', ')} và đi tiếp luôn, hay làm đủ từng bước?` : `Leave out ${list.map(s => NAME.en[s]).join(', ')} and go on, or do every step?`}" Then --said with their answer.`);
  once(opt.said, list);
  for (const s of list) { if (closed(s)) die(`${s} is ${S(s).state} already. Use reopen first.`); const o = before(s); if (o.length) die(`Not yet: ${o.join(', ')}.`); set(s, 'skipped', opt.said); save(p, 'skipped', s, opt.said); }
  status(p); process.exit(0);
}
if (cmd === 'assume' && p.way !== 'lazy') die('assume is for lazy mode only. Show it and wait, or in the lean way make it and keep it.');
if (cmd === 'skip' || cmd === 'assume') { const s = step(args[0]), t = need('why', 'the reason'), o = before(s); if (closed(s)) die(`${s} is ${S(s).state} already. Use reopen first.`); if (o.length) die(`Not yet: ${o.join(', ')}.`); set(s, cmd === 'skip' ? 'skipped' : 'assumed', t); save(p, cmd === 'skip' ? 'skipped' : 'assumed', s, t); status(p); process.exit(0); }
// after the finished film they may change any part: only what hangs on that part is made again
const AGAIN = { script: ['script', 'board', 'film', 'final'], sketch: ['sketch', 'board', 'film', 'final'], look: ['look', 'board', 'film', 'final'], board: ['board', 'film', 'final'], motion: ['film', 'final'], music: ['film', 'final'], voice: ['film', 'final'], effects: ['film', 'final'], files: ['final'] };
if (cmd === 'redo') { const w = args[0], go = AGAIN[w], t = need('said', 'their words'); if (!go) die(`redo knows: ${Object.keys(AGAIN).join(', ')}.`); if (!closed('film')) die('The film is not finished yet: use change or reopen.'); const on = go.filter(x => S(x).version); on.forEach((x, i) => set(x, 'changing', i ? `${w} is being changed` : t)); save(p, 'redo', w, t); console.log(`make again: ${on.join(', ')}. Everything else stays as approved. The delivered film stays as it is: give the new one its own name (-v2).`); process.exit(0); }
if (cmd === 'reopen') { const s = step(args[0]), t = need('why', 'what has to change'); if (!closed(s)) die(`${s} is not closed.`); set(s, 'changing', t); const later = STEPS.slice(STEPS.indexOf(s) + 1).filter(x => S(x).state !== 'open' && S(x).state !== 'skipped'); later.forEach(x => set(x, 'changing', `${s} was reopened`)); save(p, 'reopened', s, t); console.log(later.length ? `look at these again: ${later.join(', ')}` : 'no later step is touched'); process.exit(0); }
if (cmd === 'review') {
  const vi = p.ui === 'vi', N = NAME[p.ui], e = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), url = f => e(f.split(path.sep).map(encodeURIComponent).join('/'));
  const view = f => { const u = url(f.kept), n = e(path.basename(f.file)); if (!fs.existsSync(f.kept)) return `<p>${n}: ${vi ? 'không còn' : 'gone'}</p>`; if (/\.(png|jpe?g|webp|gif|svg)$/i.test(f.kept)) return `<a href="${u}"><img src="${u}" alt="${n}" loading="lazy"></a>`; if (/\.(mp4|webm|mov)$/i.test(f.kept)) return `<video src="${u}" controls preload="metadata"></video>`; if (/\.(wav|mp3|m4a)$/i.test(f.kept)) return `<audio src="${u}" controls></audio>`; if (/\.(md|txt)$/i.test(f.kept)) return `<details><summary>${n}</summary><pre>${e(fs.readFileSync(f.kept, 'utf8'))}</pre></details>`; return `<p><a href="${url(/\.html?$/i.test(f.file) && fs.existsSync(f.file) ? f.file : f.kept)}">${n}</a></p>`; };
  const mine = STEPS.filter(s => S(s).state === 'assumed').length, yours = STEPS.filter(s => S(s).state === 'approved').length;
  const intro = (mine ? (vi ? `Claude đã tự chọn ${mine} bước. ` : `Claude chose ${mine} step(s). `) : '') + (vi ? (yours ? `Bạn đã duyệt ${yours} bước. ` : 'Bạn chưa duyệt bước nào. ') : (yours ? `You approved ${yours} step(s). ` : 'You have not approved any step yet. ')) + (vi ? 'Muốn đổi bước nào, chỉ cần nói tên bước và điều cần đổi.' : 'To change one, name the step and what should be different.');
  const steps = STEPS.map(s => { const x = S(s); return `<section id="${s}"><h2>${NO[s]} · ${N[s]}</h2><p class="st">${x.state === 'assumed' ? (vi ? 'Claude chọn' : 'Chosen by Claude') : STATE[p.ui][x.state]}${x.version ? ' · ' + (vi ? 'bản ' : 'version ') + x.version : ''}</p>${x.text ? `<p>${e(x.text)}</p>` : ''}${x.aside ? `<p class="as"><b>${vi ? 'Đã để lại:' : 'Set aside:'}</b> ${e(x.aside)}</p>` : ''}${(x.files || []).map(view).join('')}</section>`; }).reverse().join('');
  fs.writeFileSync('REVIEW.html', `<!doctype html><html lang="${p.ui}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${vi ? 'Xem lại các bước' : 'Look at the steps'}</title><style>body{margin:0;background:#fafaf8;color:#17171a;font:17px/1.55 -apple-system,"Segoe UI",Arial,sans-serif}main{max-width:960px;margin:0 auto;padding:36px 22px 80px}h1{font-size:30px;margin:0 0 6px}nav{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}nav a{border:1px solid #d9d9d4;border-radius:9px;padding:6px 12px;background:#fff;color:inherit;text-decoration:none}section{border-top:1px solid #dcdcd6;padding:22px 0}h2{font-size:21px;margin:0}p{margin:8px 0;max-width:68ch}.st,.as{color:#5a5a61}img,video{display:block;max-width:100%;border:1px solid #e2e2dc;border-radius:12px;margin:12px 0}audio{width:100%;margin:12px 0}pre{white-space:pre-wrap;background:#fff;border:1px solid #e2e2dc;border-radius:12px;padding:16px;font:14px/1.55 ui-monospace,Menlo,monospace}summary{cursor:pointer;padding:6px 0}</style><main><h1>${vi ? 'Xem lại các bước' : 'Look at the steps'}</h1><p>${intro}</p><nav>${STEPS.map(s => `<a href="#${s}">${NO[s]} ${N[s]}</a>`).join('')}</nav>${steps}</main></html>`);
  const open = STEPS.filter(s => !closed(s)); console.log(`wrote REVIEW.html${open.length ? `; still open: ${open.join(', ')}` : ''}`); process.exit(0);
}
console.log(HELP); process.exit(1);
