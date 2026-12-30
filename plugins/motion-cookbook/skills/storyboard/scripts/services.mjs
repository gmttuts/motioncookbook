// The image services. Each one: how to ask for a picture and how to get it back.
// Written from the makers' own pages, read on 30 December 2026. Models change often: "model" and "params"
// in pictures.json win over everything here, so a new model needs no change of this file.
const near = (w, h, list) => list.map(s => [s, s.split(/[:x]/).map(Number)]).sort((a, b) => Math.abs(Math.log(a[1][0] / a[1][1] / (w / h))) - Math.abs(Math.log(b[1][0] / b[1][1] / (w / h))))[0][0];
const RATIOS = ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '21:9'], WIDE = [...RATIOS, '4:5', '5:4'];
const step = (w, h, by, max, min = 0) => { let k = Math.min(1, max / Math.max(w, h)); if (w * h * k * k < min) k = Math.sqrt(min / (w * h)) * 1.01; return [w, h].map(n => Math.max(by, Math.round(n * k / by) * by)); };
const tier = (w, h, up = ['1K', '2K', '4K']) => { const e = Math.max(w, h); return e <= 1400 ? up[0] : e <= 2800 ? up[1] : up[2] || up[1]; };
const bearer = k => ({ authorization: `Bearer ${k}` });
// every address or base64 picture anywhere in an answer
export function find(o, test, out = []) { if (test(o)) out.push(o); if (o && typeof o === 'object') for (const v of Object.values(o)) find(v, test, out); return out; }
const files = r => { const d = Array.isArray(r?.data) ? r.data : []; return d.map(x => x.b64_json ? { b64: x.b64_json } : x.url ? { url: x.url } : null).filter(Boolean); };
const poll = async (c, url, headers, state) => { for (const end = Date.now() + 6e5; Date.now() < end;) { const r = await c.get(url, headers), s = state(r); if (s === true) return r; if (s) throw Error(s); await c.wait(2000); } throw Error('no answer after 10 minutes'); };
const bad = (r, s, ok, no) => s === ok ? true : no.includes(s) ? `${s}: ${JSON.stringify(r.error || r.failure || r.failure_reason || r.detail || r.details || '').slice(0, 300)}` : null;
// fits a request to the fields a model really has
const suit = (has, p, refs) => {
  const o = {};
  if (has('image_size')) o.image_size = { width: p.w, height: p.h }; else if (has('aspect_ratio')) o.aspect_ratio = near(p.w, p.h, RATIOS); else if (has('width') && has('height')) [o.width, o.height] = step(p.w, p.h, 16, 1440);
  if (has('output_format')) o.output_format = 'png';
  if (p.transparent && has('background')) o.background = 'transparent';
  if (refs.length) { const many = ['image_urls', 'input_images', 'image_input', 'reference_images', 'images'].find(has), one = ['image_url', 'input_image', 'image'].find(has); if (many) o[many] = refs; else if (one) o[one] = refs[0]; else throw Error('this model takes no reference picture: choose its "edit" version, or leave "references" out'); }
  return o;
};

export const SERVICES = {
  openai: {
    name: 'OpenAI (GPT Image, the maker of ChatGPT)', key: ['OPENAI_API_KEY'], model: 'gpt-image-2.6-sunburst', refs: 16, alpha: true, svg: true, page: 'https://developers.openai.com/api/docs/guides/image-generation', keys: 'https://platform.openai.com/api-keys',
    price: p => { const t = { low: .02, medium: .034, high: .041, xhigh: .074, max: .165 }[p.quality || 'medium']; return /2\.6/.test(p.model) && t ? { usd: t, note: 'at 1536 × 1024; larger sizes cost more' } : null; },
    async make(c, p, refs) {
      const [w, h] = step(p.w, p.h, 16, 3840, 655360), body = { model: p.model, prompt: p.prompt, size: `${w}x${h}`, quality: p.quality || 'medium', output_format: 'png', ...(p.transparent && { background: 'transparent' }), ...p.params }, H = bearer(c.key);
      if (!refs.length) return files(await c.post('https://api.openai.com/v1/images/generations', body, H));
      const f = new FormData(); for (const [k, v] of Object.entries(body)) if (v !== null) f.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v)); refs.forEach((r, i) => f.append('image[]', new Blob([r.data], { type: r.mime }), `reference-${i + 1}.${r.ext}`));
      return files(await c.post('https://api.openai.com/v1/images/edits', f, H));
    }
  },
  gemini: {
    name: 'Google Gemini (Nano Banana)', key: ['GEMINI_API_KEY', 'GOOGLE_API_KEY'], model: 'gemini-nano-banana-3', refs: 14, alpha: true, page: 'https://ai.google.dev/gemini-api/docs/image-generation', keys: 'https://aistudio.google.com/apikey', know: 'every picture carries an invisible SynthID mark; no free tier for pictures',
    price: p => p.model === 'gemini-nano-banana-3' ? { usd: { '1K': .0336, '2K': .0504, '4K': .113 }[p.params?.image_size || tier(p.w, p.h)] } : null,
    async make(c, p, refs) {
      const { image_size, aspect_ratio, ...more } = p.params || {}, r = await c.post('https://generativelanguage.googleapis.com/v1beta/interactions', { model: p.model, input: [{ type: 'text', text: p.prompt }, ...refs.map(x => ({ type: 'image', mime_type: x.mime, data: x.data.toString('base64') }))], response_format: { type: 'image', mime_type: 'image/png', aspect_ratio: aspect_ratio || near(p.w, p.h, WIDE), image_size: image_size || tier(p.w, p.h), ...(p.transparent && { background: 'transparent' }) }, ...more }, { 'x-goog-api-key': c.key, 'Api-Revision': '2026-05-20' });
      const all = r.output_image?.data ? [r.output_image] : find(r, o => o?.type === 'image' && typeof o.data === 'string'); return all.slice(-1).map(o => ({ b64: o.data }));
    }
  },
  openrouter: {
    name: 'OpenRouter (one key, about 70 models: Seedream, FLUX, Qwen, Grok, Recraft, GPT Image, Gemini and more)', key: ['OPENROUTER_API_KEY'], model: 'bytedance-seed/seedream-5-5', refs: 16, alpha: true, svg: true, page: 'https://openrouter.ai/models?output_modalities=image', keys: 'https://openrouter.ai/settings/keys',
    async info(c, p) { return (p._info ||= (await c.get(`https://openrouter.ai/api/v1/images/models/${p.model}/endpoints`)).endpoints?.[0] || {}); },
    async price(p, c) { const x = (await this.info(c, p)).pricing?.filter(l => l.billable === 'output_image') || [], one = x.find(l => l.unit === 'image' && !l.variant) || x.find(l => l.unit === 'image'), mp = x.find(l => l.unit === 'megapixel'); return one ? { usd: +one.cost_usd, note: x.length > 1 ? 'more at higher resolution' : '' } : mp ? { usd: mp.cost_usd * p.w * p.h / 1e6 } : null; },
    async make(c, p, refs) {
      const a = (await this.info(c, p)).supported_parameters || {}, from = (k, want) => a[k] && (!a[k].values || a[k].values.includes(want)) ? { [k]: want } : {};
      if (refs.length && !a.input_references) throw Error('this model takes no reference picture');
      const sizes = a.resolution?.values || [], r = await c.post('https://openrouter.ai/api/v1/images', { model: p.model, prompt: p.prompt, response_format: 'url', ...(a.aspect_ratio && { aspect_ratio: near(p.w, p.h, (a.aspect_ratio.values || RATIOS).filter(x => /^[\d.]+:[\d.]+$/.test(x))) }), ...from('resolution', sizes.includes(tier(p.w, p.h)) ? tier(p.w, p.h) : sizes.at(-1)), ...from('quality', p.quality || 'medium'), ...from('output_format', 'png'), ...(p.transparent && from('background', 'transparent')), ...(refs.length && { input_references: refs.map(x => ({ type: 'image_url', image_url: { url: x.uri } })) }), ...p.params }, bearer(c.key));
      p._cost = r.usage?.cost; return files(r);
    }
  },
  fal: {
    name: 'fal.ai (one key, any of its models)', key: ['FAL_KEY'], model: 'fal-ai/flux-2-pro', refs: 14, alpha: true, page: 'https://fal.ai/models?categories=text-to-image', keys: 'https://fal.ai/dashboard/keys', mcp: 'https://mcp.fal.ai/mcp-relay',
    async info(c, p) { return (p._info ||= await c.text(`https://fal.ai/models/${p.model}/llms.txt`)); },
    async price(p, c) { const m = /## Pricing\s+([\s\S]*?)(?:\n\n|$)/.exec(await this.info(c, p))?.[1]?.replace(/\*\*/g, '').split('. ')[0], one = /\$([\d.]+)\s*(?:per|for each|\/)\s*(?:generated |output )?image/i.exec(m || ''); return m ? { ...(one && { usd: +one[1] }), note: m.slice(0, 150) } : null; },
    async make(c, p, refs) {
      const t = (await this.info(c, p)).split('### Output Schema')[0], H = { authorization: `Key ${c.key}` };
      const q = await c.post(`https://queue.fal.run/${p.model}`, { prompt: p.prompt, ...suit(k => t.includes('**`' + k + '`**'), p, refs.map(r => r.uri)), ...p.params }, H);
      const s = await poll(c, c.only(q.status_url, 'fal.run'), H, r => r.status === 'COMPLETED' ? (r.error ? `failed: ${r.error}` : true) : null); void s;
      const r = await c.get(c.only(q.response_url, 'fal.run'), H); return [...(r.images || []), r.image].filter(x => x?.url).map(x => x.url.startsWith('data:') ? { b64: x.url.split(',')[1] } : { url: x.url });
    }
  },
  replicate: {
    name: 'Replicate (one key, any of its models)', key: ['REPLICATE_API_TOKEN'], model: 'black-forest-labs/flux-2-pro', refs: 10, alpha: false, page: 'https://replicate.com/collections/text-to-image', keys: 'https://replicate.com/account/api-tokens', mcp: 'https://mcp.replicate.com',
    async make(c, p, refs) {
      const H = bearer(c.key), P = (await c.get(`https://api.replicate.com/v1/models/${p.model}`, H)).latest_version?.openapi_schema?.components?.schemas?.Input?.properties || {};
      let r = await c.post(`https://api.replicate.com/v1/models/${p.model}/predictions`, { input: { prompt: p.prompt, ...suit(k => k in P, p, refs.map(x => x.uri)), ...p.params } }, { ...H, prefer: 'wait' });
      if (r.status !== 'succeeded') r = await poll(c, c.only(r.urls?.get, 'replicate.com'), H, x => bad(x, x.status, 'succeeded', ['failed', 'canceled']));
      return [r.output].flat().filter(x => typeof x === 'string').map(url => ({ url }));
    }
  },
  bfl: {
    name: 'Black Forest Labs (FLUX)', key: ['BFL_API_KEY'], model: 'flux-3.1-image', refs: 10, alpha: false, page: 'https://docs.bfl.ml/quick_start/pricing', keys: 'https://dashboard.bfl.ai', mcp: 'https://mcp.bfl.ai',
    async make(c, p, refs) {
      const H = { 'x-key': c.key }, v3 = /^flux-3/.test(p.model), [w, h] = v3 ? [p.w, p.h] : step(p.w, p.h, 16, 2048), old = Object.fromEntries(refs.map((r, i) => [i ? `input_image_${i + 1}` : 'input_image', r.data.toString('base64')]));
      const q = await c.post(`https://api.bfl.ai/v1/${p.model}`, { prompt: p.prompt, width: w, height: h, output_format: 'png', ...(refs.length && (v3 ? { images: refs.map(r => r.data.toString('base64')) } : old)), ...p.params }, H);
      const r = await poll(c, c.only(q.polling_url, 'bfl.ai'), H, x => x.status === 'Ready' ? true : ['Pending', 'Reasoning', 'Generating', 'Queued'].includes(x.status) ? null : `${x.status}`); return [{ url: r.result.sample }];
    }
  },
  ideogram: {
    name: 'Ideogram (strong with lettering)', key: ['IDEOGRAM_API_KEY'], model: 'ideogram-4-6', refs: 5, alpha: true, page: 'https://developer.ideogram.ai', keys: 'https://ideogram.ai/platform', mcp: 'https://mcp.ideogram.ai/mcp',
    ask(c, p, refs, dry) {
      const [w, h] = step(p.w, p.h, 16, 2048), body = { prompt: p.prompt, magic_prompt: 'off', ...(p.quality && { quality: p.quality }), size: `${w}x${h}`, ...(p.transparent && { background: 'transparent' }), ...p.params }; let send = body;
      if (refs.length) { send = new FormData(); for (const [k, v] of Object.entries(body)) if (v !== null) send.append(k, String(v)); refs.forEach((r, i) => send.append('images', new Blob([r.data], { type: r.mime }), `reference-${i + 1}.${r.ext}`)); }
      return c.post(`https://api.ideogram.ai/v2/image/generate/${p.model}${dry ? '?dry_run=true' : ''}`, send, { 'Api-Key': c.key });
    },
    async price(p, c, refs) { if (!c.key) return null; const n = find(await this.ask(c, p, refs, true), o => o && typeof o === 'object' && Object.keys(o).some(k => /usd|price|cost/i.test(k)))[0]; return n ? { note: 'quoted by Ideogram: ' + JSON.stringify(n).slice(0, 140) } : null; },
    async make(c, p, refs) { const r = await this.ask(c, p, refs); if (r.data?.length && !r.data[0].url) throw Error('the picture did not pass their safety check'); return files(r); }
  },
  recraft: {
    name: 'Recraft (real vector drawings as SVG, and pictures)', key: ['RECRAFT_API_TOKEN', 'RECRAFT_API_KEY'], model: 'recraftv4_1', refs: 10, alpha: false, svg: true, page: 'https://www.recraft.ai/docs/api-reference/pricing', keys: 'https://www.recraft.ai/profile/api', mcp: 'https://mcp.recraft.ai/mcp',
    price: p => { const t = { recraftv4_1: .035, recraftv4_1_vector: .08, recraftv4_1_flash_v2: .007, recraftv4_styles: .035, recraftv4_styles_vector: .05 }[p.model]; return t ? { usd: t } : null; },
    async make(c, p, refs) { return files(await c.post('https://external.api.recraft.ai/v1/images/generations', { prompt: p.prompt, model: refs.length && p.model === 'recraftv4_1' ? 'recraftv4_styles' : p.model, size: near(p.w, p.h, WIDE), response_format: 'b64_json', ...(!/vector/.test(p.model) && { image_format: 'png' }), ...(refs.length && { style_reference_urls: refs.map(r => r.uri) }), ...p.params }, bearer(c.key))); }
  },
  xai: {
    name: 'xAI (Grok Imagine)', key: ['XAI_API_KEY'], model: 'grok-imagine-image-2.0', refs: 1, alpha: false, page: 'https://docs.grok.com/developers/models', keys: 'https://console.x.ai',
    price: p => p.model === 'grok-imagine-image-2.0' ? { usd: .04 } : null,
    async make(c, p, refs) { return files(await c.post(`https://api.grok.com/v1/images/${refs.length ? 'edits' : 'generations'}`, { model: p.model, prompt: p.prompt, aspect_ratio: near(p.w, p.h, RATIOS), resolution: Math.max(p.w, p.h) > 1400 ? '2k' : '1k', ...(refs.length && { image: { url: refs[0].uri, type: 'image_url' } }), ...p.params }, bearer(c.key))); }
  },
  runway: {
    name: 'Runway (its own and other makers\' models)', key: ['RUNWAYML_API_SECRET'], model: 'gen4_image', refs: 3, alpha: false, page: 'https://docs.dev.runwayml.com/guides/pricing', keys: 'https://dev.runwayml.com', mcp: 'https://mcp.runwayml.com/mcp',
    async make(c, p, refs) {
      const H = { ...bearer(c.key), 'X-Runway-Version': '2024-11-06' }, q = await c.post('https://api.dev.runwayml.com/v1/text_to_image', { model: p.model, promptText: p.prompt, ratio: near(p.w, p.h, ['1920:1080', '1080:1920', '1080:1080', '1440:1080', '1080:1440', '2112:912']), ...(refs.length && { referenceImages: refs.map((r, i) => ({ uri: r.uri, tag: `style${i + 1}` })) }), ...p.params }, H);
      const r = await poll(c, `https://api.dev.runwayml.com/v1/tasks/${encodeURIComponent(q.id)}`, H, x => bad(x, x.status, 'SUCCEEDED', ['FAILED', 'CANCELLED'])); return r.output.map(url => ({ url }));
    }
  },
  comfyui: {
    name: 'ComfyUI on this computer (any open model they have there)', key: [], local: 'http://127.0.0.1:8188', model: 'their workflow', refs: 0, alpha: true, free: true, page: 'https://docs.comfy.org', mcp: 'https://cloud.comfy.org/mcp',
    price: () => ({ usd: 0, note: 'runs on this computer' }),
    async make(c, p) {
      if (!p.workflow) throw Error('"workflow" is missing: in ComfyUI use "Export (API)", and put %prompt% %width% %height% %seed% where they belong');
      const [w, h] = step(p.w, p.h, 16, 1536), fill = o => typeof o === 'string' ? ({ '%width%': w, '%height%': h, '%seed%': p.seed ?? Math.floor(Math.random() * 1e9) })[o] ?? o.replaceAll('%prompt%', p.prompt) : Array.isArray(o) ? o.map(fill) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fill(v)])) : o;
      const q = await c.post(`${this.local}/prompt`, { prompt: fill(c.json(p.workflow)) }), r = await poll(c, `${this.local}/history/${encodeURIComponent(q.prompt_id)}`, {}, x => x[q.prompt_id]?.status?.status_str === 'error' ? 'ComfyUI reports an error: look at its window' : x[q.prompt_id]?.outputs && Object.keys(x[q.prompt_id].outputs).length ? true : null);
      return find(r, o => o && typeof o === 'object' && typeof o.filename === 'string' && o.type === 'output').map(o => ({ url: `${this.local}/view?${new URLSearchParams({ filename: o.filename, subfolder: o.subfolder || '', type: 'output' })}` }));
    }
  },
  compatible: {
    name: 'Any other service that speaks like OpenAI', key: ['PICTURES_API_KEY'], model: '', refs: 0, alpha: false, page: 'its own page', know: 'the person sets PICTURES_API_URL (ending in /images/generations) and PICTURES_API_KEY',
    async make(c, p) { const u = process.env.PICTURES_API_URL; if (!/^https:\/\//.test(u || '') && !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u || '')) throw Error('PICTURES_API_URL is not set'); return files(await c.post(u, { model: p.model || undefined, prompt: p.prompt, size: `${p.w}x${p.h}`, n: 1, ...p.params }, bearer(c.key))); }
  }
};

// Services Claude can use through a connector: signed in by the person, no key to handle
export const CONNECTORS = {
  Figma: ['https://mcp.figma.com/mcp', 'Gemini and GPT Image pictures into a Figma file, on the AI credits of their Figma plan'],
  Higgsfield: ['https://mcp.higgsfield.ai/mcp', 'pictures and video of many models, on the credits of their plan'], Krea: ['https://api.krea.ai/mcp', 'many models'], Leonardo: ['https://mcp.leonardo.ai/v2/mcp', 'its own and other models'], 'Hugging Face': ['https://huggingface.co/mcp', 'open models, through Spaces'],
  FLUX: ['https://mcp.bfl.ai', 'FLUX'], Ideogram: ['https://mcp.ideogram.ai/mcp', 'lettering, posters'], Recraft: ['https://mcp.recraft.ai/mcp', 'vector drawings and pictures'], Runway: ['https://mcp.runwayml.com/mcp', 'pictures and video'], fal: ['https://mcp.fal.ai/mcp-relay', 'any model on fal'], Replicate: ['https://mcp.replicate.com', 'any model on Replicate'], 'Comfy Cloud': ['https://cloud.comfy.org/mcp', 'their ComfyUI workflows, online']
};
