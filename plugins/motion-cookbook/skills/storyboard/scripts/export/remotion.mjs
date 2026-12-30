// Remotion: a project with one Sequence per scene, one file per scene, every layer its own named group.
import path from 'node:path';
import { faceWeight, shapes, put, freshDir, colour, pad, toSvg, walk } from '../core.mjs';
import { copyFiles } from './hyperframes.mjs';
const jsx = s => s.replace(/(font-family|font-size|font-weight|letter-spacing|text-anchor|stroke-width|stroke-linecap|stroke-linejoin|fill-rule|clip-path)=/g, (_, k) => k.replace(/-(\w)/g, (_, c) => c.toUpperCase()) + '=').replace(/>([^<>]+)</g, (_, t) => `>{${JSON.stringify(t.replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&'))}}<`);
export default function (b) {
  const [W, H] = b.size, dir = freshDir(b, 'remotion'), cp = copyFiles(b, dir, 'public'), fonts = Object.entries(b.fonts || {}).filter(([, f]) => f.file).map(([k, f]) => ({ ...f, range: faceWeight(b, k) })), N = s => `Scene${pad(s.no)}`;
  for (const s of b.scenes) {
    const list = shapes(b, s); let svg = toSvg(b, list, { href: f => '@@' + cp(f) + '@@' });
    svg = jsx(svg).replace(/<image href="@@([^@]+)@@"/g, (_, f) => `<image href={staticFile(${JSON.stringify(f)})}`);
    const defs = /<defs>[\s\S]*?<\/defs>/.exec(svg)?.[0] || '', open = svg.indexOf('>') + 1; let body = svg.slice(open, -6).replace(defs, '');
    const ground = /^<rect[^>]*\/>/.exec(body)[0]; body = body.slice(ground.length);
    // cut the drawing into its top layers
    const parts = []; let depth = 0, at = 0; for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)(?:"[^"]*"|\{[^}]*\}|[^>"{])*?(\/?)>/g)) { if (m[1]) depth--; else if (!m[3]) depth++; if (!depth) { parts.push(body.slice(at, m.index + m[0].length)); at = m.index + m[0].length; } }
    if (parts.length !== list.length) throw Error(`Scene ${s.no}: ${parts.length} parts for ${list.length} layers`);
    put(b, dir + '/src', `${N(s)}.tsx`, `import React from 'react';
import {${svg.includes('staticFile(') ? 'staticFile, ' : ''}useCurrentFrame} from 'remotion';
// ${s.no}. ${s.name}. Moves: ${s.move}
// Voice: ${s.voice || 'none'} | Sound: ${s.sound} | Next: ${s.cut?.how || 'end'}
export const ${N(s)}: React.FC = () => {
	const frame = useCurrentFrame(); // 0 to ${Math.round(s.duration * b.fps) - 1}: animate the layers below with it
	return (
		<svg viewBox="0 0 ${W} ${H}" width={${W}} height={${H}} data-frame={frame}>
			${defs}
			${ground}
${parts.map((p, i) => `			{/* ${list[i].name.replace(/\*\//g, '')} */}\n			<g>${p}</g>`).join('\n')}
		</svg>
	);
};
`);
  }
  put(b, dir + '/src', 'Film.tsx', `import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
${b.scenes.map(s => `import {${N(s)}} from './${N(s)}';`).join('\n')}
${fonts.length ? `import {continueRender, delayRender, staticFile} from 'remotion';\nconst wait = delayRender('fonts');\nPromise.all([${fonts.map(f => `new FontFace(${JSON.stringify(f.family)}, \`url(\${staticFile(${JSON.stringify(cp(f.file))})})\`, {weight: '${f.range}'}).load()`).join(', ')}]).then((all) => { all.forEach((f) => (document.fonts as unknown as {add: (x: FontFace) => void}).add(f)); continueRender(wait); });\n` : ''}
export const Film: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '${colour(b, 'bg')}'}}>
${b.scenes.map(s => `		<Sequence name=${JSON.stringify(`${s.no} ${s.name}`)} from={${Math.round(s.start * b.fps)}} durationInFrames={${Math.round(s.duration * b.fps)}}><${N(s)} /></Sequence>`).join('\n')}
	</AbsoluteFill>
);
`);
  put(b, dir + '/src', 'index.tsx', `import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film} from './Film';
registerRoot(() => <Composition id="Storyboard" component={Film} width={${W}} height={${H}} fps={${b.fps}} durationInFrames={${Math.round(b.duration * b.fps)}} />);
`);
  put(b, dir, 'package.json', JSON.stringify({ name: 'storyboard-film', private: true, scripts: { studio: 'remotion studio src/index.tsx', render: 'remotion render src/index.tsx Storyboard out/film.mp4' }, dependencies: { '@remotion/cli': '4.0.550', react: '19.3.1', 'react-dom': '19.3.1', remotion: '4.0.550' }, devDependencies: { '@types/react': '19.3.0', typescript: '5.9.3' } }, null, 1));
  put(b, dir, 'tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, skipLibCheck: true, noEmit: true, lib: ['ES2022', 'DOM'] }, include: ['src'] }, null, 1));
  return [`Code     ${path.join('out', dir)}: one Sequence per scene. Remotion needs a paid licence for companies of four people or more`, 'Next     npm install, npm run studio, then animate scene by scene: references/handoff.md, part 4'];
}
