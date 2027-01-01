// The step record of the film process must never let a step be left out without the person's own words.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const P = resolve(dirname(fileURLToPath(import.meta.url)), "../plugins/motion-cookbook/skills/motion-process/scripts/process.mjs");
let bad = 0, n = 0;
const project = (real = false) => {
  const d = mkdtempSync(join(tmpdir(), "mc-process-"));
  for (const f of ["BRIEF.md", "SCRIPT.md", "sketch.png", "look.png", "board.png", "test.mp4", "film.mp4"]) writeFileSync(join(d, f), f);
  return { d, run: (...a) => { const r = spawnSync("node", [P, ...a], { cwd: d, encoding: "utf8", env: { ...process.env, PROCESS_TEST: real ? "" : "1" } }); return { ok: r.status === 0, out: r.stdout + r.stderr }; }, end: () => rmSync(d, { recursive: true }) };
};
const want = (name, r, ok, has) => { n++; if (r.ok !== ok || (has && !r.out.includes(has))) { bad++; console.log(`✗ ${name}\n${r.out}`); } };

{ // the case that went wrong on 31 December 2026: step by step was chosen, then everything between sketch and film was skipped
  const { run, end } = project();
  want("start", run("start", "--type", "animation", "--ui", "vi"), true, "Step by step");
  run("show", "brief", "BRIEF.md");
  want("approve brief", run("approve", "brief", "--said", "Thử cả 3 phương án"), true);
  want("skip with an own reason", run("skip", "script", "--why", "already in the brief"), false, "only the person");
  run("show", "script", "SCRIPT.md");
  want("old yes used again", run("approve", "script", "--said", "Thử cả 3 phương án"), false, "One answer closes one step");
  want("approve script", run("approve", "script", "--said", "ok"), true);
  want("a film as sketch", run("show", "sketch", "test.mp4"), false, "as pictures");
  want("a text and a film as sketch", run("show", "sketch", "BRIEF.md", "test.mp4"), false, "as pictures");
  want("sketch says where they are", run("show", "sketch", "sketch.png", "test.mp4"), true, "Tự sửa trực tiếp");
  want("sketch again, with the place", run("show", "sketch", "sketch.png"), true, "Bước 3/7 · Phác thảo (sketch). Bạn duyệt xong mới tới: Khung phong cách (style frame).");
  want("short yes may repeat", run("approve", "sketch", "--said", "ok"), true, "hay chép sang Illustrator, Figma hoặc After Effects trước?");
  want("no look before the copy question", run("show", "look", "look.png"), false, "chép sang");
  want("copy only what is approved", run("copy", "look", "--to", "figma", "--said", "figma"), false, "has its yes");
  want("unknown app", run("copy", "sketch", "--to", "word", "--said", "word"), false, "--to none");
  want("copy to two apps", run("copy", "sketch", "--to", "figma,aftereffects", "--said", "figma và AE"), true, "No film yet");
  for (const s of ["look", "board"]) want(`skip ${s}`, run("skip", s, "--why", "the look is known"), false, "Bỏ qua");
  want("assume", run("assume", "look", "--why", "x"), false, "lazy mode only");
  want("film before look and board", run("show", "film", "film.mp4"), false, "Not yet");
  run("show", "look", "look.png"); want("approve look", run("approve", "look", "--said", "ok"), true, "chép sang");
  want("they go on in Figma", run("copy", "look", "--to", "figma", "--until", "they say done", "--said", "chép qua Figma, tôi sửa tiếp"), true, "is with them in figma");
  want("the board waits for them", run("show", "board", "board.png"), false, "is with them in figma");
  want("home again", run("home", "look", "--said", "xong, không đổi gì"), true, "No film before this yes");
  want("film before board", run("ready", "film"), false, "Not yet");
  run("show", "board", "board.png"); want("approve board", run("approve", "board", "--said", "ok"), true, "chép sang");
  want("film before the copy question", run("show", "film", "film.mp4"), false, "Not yet");
  want("go on", run("copy", "board", "--to", "none", "--said", "làm tiếp"), true);
  want("animatic may be left out", run("skip", "animatic", "--why", "straight to animation"), true);
  want("film", run("show", "film", "film.mp4"), true, "Bước 6/7");
  end();
}
{ // their own wish counts
  const { run, end } = project();
  run("start", "--type", "launch"); run("show", "brief", "BRIEF.md"); run("approve", "brief", "--said", "yes"); run("show", "script", "SCRIPT.md"); run("approve", "script", "--said", "yes"); run("show", "sketch", "sketch.png"); run("approve", "sketch", "--said", "I like number two the most"); run("copy", "sketch", "--to", "none", "--said", "go on");
  want("the choice of a sketch is no wish to skip", run("skip", "look", "board", "--said", "I like number two the most"), false, "One answer closes one step");
  want("they skip two steps", run("skip", "look", "board", "--said", "leave both out and animate now"), true);
  end();
}
{ // "mock up all three, then I choose": three ideas go on to the sketch, not to three films
  const { d, run, end } = project();
  for (const i of [1, 2, 3]) writeFileSync(join(d, `SCRIPT-${i}.md`), `idea ${i}`);
  run("start", "--type", "launch"); run("show", "brief", "BRIEF.md"); run("approve", "brief", "--said", "ok"); run("show", "script", "SCRIPT-1.md", "SCRIPT-2.md", "SCRIPT-3.md");
  want("status while waiting", run("status"), true, "wait for their answer");
  want("which idea", run("approve", "script", "--said", "mock up all three, I choose then"), false, "--file all");
  want("all ideas", run("approve", "script", "--file", "all", "--said", "mock up all three, I choose then"), true, "Nothing finished, nothing moving");
  want("no films", run("show", "film", "film.mp4"), false, "Not yet");
  end();
}
{ // other ways only in their words
  const { run, end } = project();
  for (const w of ["short", "lazy"]) want(`${w} without words`, run("start", "--type", "logo", "--way", w), false, "The standard is step by step");
  want("short with words", run("start", "--type", "launch", "--way", "short", "--said", "lean please"), true, "Lean");
  run("show", "brief", "BRIEF.md"); run("show", "script", "SCRIPT.md");
  want("lean: the brief is theirs", run("keep", "brief", "BRIEF.md", "--why", "x"), false, "this person approves brief");
  want("lean: no sketch before the script", run("show", "sketch", "sketch.png"), false, "Not yet");
  want("one yes for brief and script", run("approve", "brief", "script", "--said", "both are good, please go on"), true, "Nothing finished, nothing moving");
  want("lean: no film without a sketch", run("show", "film", "film.mp4"), false, "Not yet");
  want("lean: the sketch is theirs", run("keep", "sketch", "sketch.png", "--why", "x"), false, "this person approves sketch");
  want("lean: the sketch is shown", run("show", "sketch", "sketch.png"), true, "After your yes: Animation and sound");
  want("lean: no look before the sketch", run("keep", "look", "look.png", "--why", "x"), false, "Not yet");
  want("lean: they choose a sketch", run("approve", "sketch", "--said", "number two"), true, "or copy it to Illustrator, Figma or After Effects first?");
  want("lean: nothing before the copy question", run("keep", "look", "look.png", "--why", "x"), false, "copy it to");
  want("lean: copied", run("copy", "sketch", "--to", "illustrator", "--said", "to Illustrator please"), true, "file it with keep");
  want("lean: still pictures, not a film", run("keep", "look", "test.mp4", "--why", "x"), false, "as pictures");
  for (const s of ["look", "board"]) want(`lean keeps ${s}`, run("keep", s, `${s}.png`, "--why", "the clearest"), true);
  run("skip", "animatic", "--why", "straight to animation");
  want("lean: nobody is asked for the tool", run("status"), true, "choose tool, music and effects by references/lazy.md");
  want("lean: the film is shown", run("show", "film", "film.mp4"), true, "Show it, ask, and wait");
  want("change the way", run("way", "full", "--said", "I want to see every step"), true, "Step by step");
  end();
}
{
  const { run, end } = project();
  want("lazy with words", run("start", "--type", "launch", "--way", "lazy", "--said", "you decide everything"), true);
  want("lazy keeps", run("keep", "brief", "BRIEF.md", "--why", "one page"), true);
  want("lazy skips", run("skip", "script", "--why", "no lines"), true);
  end();
}
{ // words that are no approval
  const { run, end } = project(); run("start", "--type", "launch"); run("show", "brief", "BRIEF.md");
  want("a remark", run("approve", "brief", "--said", "tôi đang xem"), false, "does not say yes");
  want("a no", run("approve", "brief", "--said", "chưa được, sửa dòng 2"), false, "does not say yes");
  want("a question", run("approve", "brief", "--said", "bản này dài bao nhiêu giây?"), false, "question");
  want("a reason is written down", run("approve", "brief", "--said", "👍", "--because", "a thumb up under the brief"), true, "a thumb up under the brief");
  end();
  const b = project(true); b.run("start", "--type", "launch"); b.run("show", "brief", "BRIEF.md");
  want("approved seconds after it was shown", b.run("approve", "brief", "--said", "ok"), false, "Nobody has seen it yet"); b.end();
}
console.log(`process test: ${n} cases, ${bad} wrong`);
process.exit(bad ? 1 : 0);
