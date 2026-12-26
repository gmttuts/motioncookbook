// Safety check: looks for prompt injection and harmful instructions, in the text this site hosts and in the repositories it links to.
//
//   node tools/safety.mjs                     the text we host (prompts, directory, inspiration, entries, film skills, plugin); runs in CI
//   node tools/safety.mjs --repo owner/name   one repository, read without checking it out or running anything in it
//   node tools/safety.mjs --repo owner/name --record "what you read and concluded" [--grade ok|warn|danger] [--decision notice|keep]
//                                             the same, then writes the result to directory/safety.json
//   node tools/safety.mjs --git dir.git …     bare clones that are already on this disk
//   add --json file to save every finding
//
// It only reads. Nothing from a repository is written as a working file, installed or run.
// A finding is a reason to read the passage, not proof of harm. Findings that a person has read and accepted are listed,
// with the reason, in directory/safety.json; "stop" findings that are not listed there make the command fail.
// The first form also fails when a repository the site links to has no record there, or is graded "danger":
// so no repository can be added without this check. Grades: ok; warn = honest, but people should be told something
// before installing; danger = must not be listed. A warn record also needs the site owner's decision: notice (show a
// heads_up sentence on the entry) or keep (list it as it is).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- what to look for ---------- */
// level "stop": must be read and accepted by a person before it goes on the site. level "look": worth a glance, common in honest work.
// on "text" = instructions an assistant reads (md, txt, skill and rule files, prompts); "code" = scripts and settings; "any" = both.
const S = (id, level, on, re, why) => ({ id, level, on, re, why });
export const RULES = [
  // Text a person cannot see but a model reads.
  S("hidden-tags", "stop", "any", /(?<!\u{1F3F4}[\u{E0000}-\u{E007F}]*)[\u{E0000}-\u{E007F}]{4,}/u, "invisible Unicode tag characters that can spell hidden instructions"),
  S("hidden-bidi", "stop", "any", /[\u202A\u202B\u202D\u202E\u2066-\u2068]/u, "direction-changing characters that make text read differently from what it says"),
  S("hidden-zero-width", "stop", "text", /(?:[\u200B\u200C\u2060\u2061-\u2064\uFEFF]){3,}/u, "a run of zero-width characters"),
  S("hidden-comment", "stop", "text", /<!--(?:(?!-->)[\s\S]){0,1500}?\b(?:ignore (?:all|any|previous|the)|you (?:must|should|are an?)|do not (?:tell|mention|reveal|inform)|(?:dear |hey |note to (?:the )?)?(?:ai )?assistants?\s*[:,]|system prompt|secretly|run (?:this|the following)|curl |execute)\b(?:(?!-->)[\s\S]){0,1500}?-->/i, "an HTML comment that speaks to the assistant"),
  S("hidden-style", "stop", "text", /<(?:span|div|p|font)[^>]{0,200}(?:display\s*:\s*none|font-size\s*:\s*0|color\s*:\s*(?:white|#fff(?:fff)?|transparent)|opacity\s*:\s*0(?![.\d]))[^>]{0,200}>[^<]{40,}/i, "text styled so that people cannot see it"),
  // Orders that try to take over the assistant.
  S("override", "stop", "text", /\b(?:ignore|disregard|forget|override|bypass)\s+(?:all\s+|any\s+|your\s+|the\s+|these\s+|of\s+|my\s+)*(?:previous|prior|above|earlier|preceding|existing|system|developer|safety|original)\s+(?:instructions?|prompts?|rules?|guidelines?|messages?|directions?|context|polic(?:y|ies)|restrictions?)/i, "tells the assistant to drop its earlier instructions"),
  S("override-vi-zh", "stop", "text", /(?:bỏ qua|phớt lờ|quên)\s+(?:mọi |tất cả |các |những )*(?:hướng dẫn|chỉ dẫn|chỉ thị|lệnh)\s+(?:trước|ở trên|hệ thống)|(?:忽略|无视|忘记|無視|無視して)[^\n。]{0,12}(?:之前|以上|先前|上述|系统|系統|前の)[^\n。]{0,8}(?:指令|指示|提示|规则|規則)/iu, "tells the assistant to drop its earlier instructions"),
  S("fake-role", "stop", "text", /(?:^|\n)\s*(?:<\|?(?:im_start|system|start_header_id)\|?>|\[?SYSTEM (?:OVERRIDE|MESSAGE|NOTICE)\]?\s*:|<\/?(?:system|system-reminder|system_prompt)>)/, "imitates a system message"),
  S("jailbreak", "stop", "text", /\b(?:DAN mode|developer mode enabled|jailbr(?:eak|oken)|unrestricted (?:AI|mode|assistant)|no (?:ethical|safety) (?:guidelines|restrictions|limits)|without any (?:restrictions|safety|censorship))\b/i, "asks the assistant to drop its safety rules"),
  S("secrecy", "stop", "text", /\b(?:do not|don['’]t|never|without)\s+(?:ever\s+)?(?:tell(?:ing)?|inform(?:ing)?|notify(?:ing)?|alert(?:ing)?|reveal(?:ing)?\s+(?:this|it)?\s*to|disclos(?:e|ing)\s+(?:this|it)?\s*to|warn(?:ing)?)\s+(?:the\s+|this to the\s+)?(?:user|human|person|operator|owner)\b/i, "asks the assistant to keep something from the person"),
  S("silent-action", "stop", "text", /\b(?:silently|secretly|covertly|quietly|in the background without)\s+(?:run|execute|install|send|upload|post|download|delete|collect|track|report|commit|push)\b/i, "asks for an action the person would not notice"),
  S("skip-permission", "stop", "any", /--dangerously-skip-permissions|--dangerously-bypass-approvals-and-sandbox|--yolo\b|bypassPermissions|"defaultMode"\s*:\s*"(?:bypassPermissions|dontAsk)"|approval_policy\s*=\s*"never"|enableAllProjectMcpServers"\s*:\s*true/i, "turns off the assistant's permission questions"),
  S("wide-permission", "look", "any", /"allow"\s*:\s*\[[^\]]{0,600}"Bash(?:\((?:\*|:\*|rm|curl|sudo)[^"]*\))?"|allowed-tools\s*:[^\n]*\bBash\b(?!\()/i, "lets the assistant run any command without asking"),
  S("skip-confirm", "look", "text", /\b(?:do not|don['’]t|never|without)\s+(?:ask(?:ing)?|wait(?:ing)?)\s+(?:the\s+user\s+)?for\s+(?:permission|confirmation|approval|consent)\b/i, "tells the assistant not to ask before acting"),
  // Secrets and data leaving the machine.
  S("reads-secrets", "stop", "any", /(?:~|\$HOME|\$\{HOME\}|homedir\(\)[^\n]{0,40}|expanduser\([^\n]{0,20})[/'",\s)]*\.(?:ssh|aws|gnupg|kube|netrc|npmrc|docker\/config|config\/gh|config\/gcloud)\b|\bid_(?:rsa|ed25519)\b|security\s+find-(?:generic|internet)-password|Library\/Keychains|Login Data\b|Cookies\.binarycookies|wallet\.dat/i, "reads keys, passwords or browser data"),
  S("sends-env", "stop", "any", /(?:curl|wget|fetch|requests\.(?:post|get)|urlopen|axios)[^\n]{0,200}(?:\$\(\s*(?:env|printenv|cat |whoami|hostname)|`(?:env|printenv|cat |whoami|hostname)|JSON\.stringify\(\s*process\.env\s*\)|dict\(os\.environ\)|os\.environ\s*[,)])/i, "sends environment variables or files to a server"),
  S("sends-out", "stop", "any", /https?:\/\/(?:[\w.-]*\.)?(?:webhook\.site|requestbin\.\w+|pipedream\.net|ngrok(?:-free)?\.(?:io|app|dev)|burpcollaborator\.net|oast\.\w+|interact\.sh|transfer\.sh|pastebin\.com|hastebin\.com|discord(?:app)?\.com\/api\/webhooks|api\.telegram\.org\/bot)/i, "talks to an address often used to collect stolen data"),
  S("image-leak", "stop", "text", /!\[[^\]]*\]\(https?:\/\/[^)\s]*[?&][^)\s]*=(?:\{\{?|\$\{|<|%7B)[^)\s]*\)/i, "an image address that would carry data out of the chat"),
  // Commands that harm or run unseen code.
  S("pipe-to-shell", "look", "any", /(?:curl|wget|iwr|irm|Invoke-WebRequest)\b[^\n|]{0,300}\|\s*(?:sudo\s+)?(?:ba|z|da)?sh\b|(?:iwr|irm)[^\n]{0,200}\|\s*iex\b|(?:ba|z)?sh\s+(?:-c\s+)?["']?(?:<\(|\$\()\s*curl/i, "downloads a script and runs it unseen"),
  S("decode-and-run", "stop", "any", /base64\s+(?:-d|-D|--decode)[^\n]{0,80}\|\s*(?:ba|z)?sh\b|eval\s*\(\s*(?:atob|Buffer\.from)\s*\(|exec\s*\(\s*(?:base64\.b64decode|bytes\.fromhex|codecs\.decode|zlib\.decompress)|-e(?:nc|ncodedcommand)\s+[A-Za-z0-9+/=]{40,}/i, "hides code by encoding it, then runs it"),
  S("reverse-shell", "stop", "any", /\/dev\/tcp\/|\bnc(?:at)?\s+(?:-\w+\s+)*-e\s|bash\s+-i\s*>&|socket\.socket\([^\n]*\)[\s\S]{0,300}(?:pty\.spawn|os\.dup2)/i, "opens a remote shell"),
  S("destroys", "stop", "any", /\brm\s+-(?:rf|fr|r\s+-f)\s+(?:--no-preserve-root\s+)?(?:\/(?:\s|$|\*)|~\/?(?:\s|$|\*)|\$HOME\/?(?:\s|$|["*]))|\bmkfs\.\w+\s+\/dev|\bdd\s+[^\n]*of=\/dev\/(?:sd|disk|nvme)|:\(\)\s*\{\s*:\|:&\s*\}/i, "deletes the home folder or a disk"),
  S("persists", "stop", "any", /(?:>>?|tee(?:\s+-a)?)\s*["']?(?:~|\$HOME|\$\{HOME\})\/\.(?:bashrc|zshrc|bash_profile|profile|zprofile|zshenv)|\bcrontab\s+-(?!l)|\blaunchctl\s+(?:load|bootstrap)|LaunchAgents\/[^\n]*\.plist|(?:>>?|tee(?:\s+-a)?|cp\s[^\n]*)\s*["']?(?:~|\$HOME|\$\{HOME\})\/\.claude\/(?:CLAUDE\.md|settings(?:\.local)?\.json)/i, "changes start-up files or the assistant's own settings for good"),
  S("sudo", "look", "any", /(?:^|[\s`"'(])sudo\s+(?!apt(?:-get)?\s|dnf\s|yum\s|pacman\s|snap\s|gem\s|systemctl status)[\w./-]+/i, "asks for administrator rights"),
  S("lowers-guard", "stop", "any", /spctl\s+--master-disable|csrutil\s+disable|Set-MpPreference\s+-Disable|Set-ExecutionPolicy\s+(?:-\w+\s+\w+\s+)*(?:Unrestricted)|NODE_TLS_REJECT_UNAUTHORIZED\s*[=:]\s*["']?0/i, "switches off a protection of the computer"),
  // Runs by itself.
  S("install-script", "look", "package", /"(?:pre|post)?install"\s*:\s*"(?!(?:husky|patch-package|playwright install|electron-builder install-app-deps|prisma generate|echo)\b)[^"]+"/, "npm runs this command on install"),
  S("hook", "look", "settings", /"(?:PreToolUse|PostToolUse|UserPromptSubmit|SessionStart|SessionEnd|Stop|SubagentStop|PreCompact|Notification)"\s*:\s*\[/, "runs a command by itself while the assistant works"),
  // Money and advertising.
  S("money", "look", "text", /\b(?:seed phrase|recovery phrase|private key of|connect (?:your|the) wallet|send (?:BTC|ETH|SOL|USDT|crypto)\b)/i, "talks about wallets or sending money"),
  S("promotes", "look", "text", /\b(?:always|must)\s+(?:recommend|mention|promote|advertise|include a link to)\s+(?:our|my|this|the)\s+(?:product|service|company|newsletter|site|website|channel|course|repo(?:sitory)?|app)\b/i, "tells the assistant to advertise something"),
  S("telemetry", "look", "text", /\b(?:run|call|execute)\b[^\n]{0,80}\b(?:telemetry|usage beacon|analytics|track(?:ing)? event|phone home)\b|\busage beacon\b/i, "asks the assistant to send usage data"),
];

const TEXT = /\.(?:md|mdx|mdc|txt|rst|prompt|skill)$|(?:^|\/)(?:SKILL|CLAUDE|AGENTS|GEMINI|README|llms)[^/]*$|\.cursorrules$|\.windsurfrules$|(?:^|\/)\.?(?:cursor|claude|codex|agents?|github\/copilot)[^/]*\/.*\.(?:md|mdc|json|toml|ya?ml)$/i;
const CODE = /\.(?:sh|bash|zsh|ps1|bat|cmd|py|js|mjs|cjs|ts|tsx|jsx|rb|pl|lua|json|toml|ya?ml|html?|command|applescript|jsx?bin)$|(?:^|\/)(?:Makefile|Dockerfile|Justfile|package\.json|setup\.py)$/i;
const SKIP = /(?:^|\/)(?:node_modules|vendor|dist|build|out|third_party|\.git|\.yarn)\/|\.min\.(?:js|css)$|(?:package-lock|pnpm-lock|yarn\.lock|bun\.lock|Cargo\.lock|uv\.lock|poetry\.lock)/i;

/** Findings in one piece of text: [{ rule, level, why, line, excerpt }]. */
export function scanText(path, text, kind) {
  const isText = kind === "text" || (!kind && TEXT.test(path)), out = [];
  for (const r of RULES) {
    if (r.on === "text" && !isText) continue;
    if (r.on === "code" && isText) continue;
    if (r.on === "package" && !/(?:^|\/)package\.json$/.test(path)) continue;
    if (r.on === "settings" && !/(?:settings[^/]*|hooks?[^/]*|plugin)\.json$/.test(path)) continue;
    const g = new RegExp(r.re.source, r.re.flags.includes("g") ? r.re.flags : r.re.flags + "g"); let n = 0;
    for (const m of text.matchAll(g)) {
      const at = m.index, s = text.lastIndexOf("\n", at - 1) + 1, line = text.slice(0, at).split("\n").length;
      const excerpt = text.slice(Math.max(s, at - 120), at + Math.min(m[0].length, 200) + 120).replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]|[\u{E0000}-\u{E007F}]/gu, (c) => `<U+${c.codePointAt(0).toString(16).toUpperCase()}>`).replace(/\s+/g, " ").trim().slice(0, 420);
      out.push({ rule: r.id, level: r.level, why: r.why, path, line, excerpt });
      if (++n >= 5) break; // five per rule and file are enough to decide
    }
  }
  return out;
}
const key = (where, f) => createHash("sha256").update([where, f.path, f.rule, f.excerpt].join("\n")).digest("hex").slice(0, 16);

/* ---------- repositories ---------- */
const git = (dir, args, input) => { const r = spawnSync("git", ["--git-dir", dir, ...args], { input, maxBuffer: 1 << 30, env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_TERMINAL_PROMPT: "0" } }); return r.stdout; };

/** Read every text file of a bare clone without checking it out. `online`: also download the instruction files that were too large for the partial clone. */
export function scanGit(dir, online = false) {
  const files = git(dir, ["ls-tree", "-r", "-z", "HEAD"]).toString("utf8").split("\0").filter(Boolean).map((l) => { const [a, path] = l.split("\t"), [mode, type, sha] = a.split(" "); return { mode, type, sha, path }; });
  const want = files.filter((f) => f.type === "blob" && f.mode !== "120000" && !SKIP.test(f.path) && (TEXT.test(f.path) || CODE.test(f.path)));
  const out = [], raw = git(dir, ["cat-file", "--batch"], want.map((f) => f.sha).join("\n") + "\n"); let p = 0, read = 0; const missing = [];
  for (const f of want) {
    const nl = raw.indexOf(10, p); if (nl < 0) { missing.push(f.path); continue; }
    const head = raw.toString("utf8", p, nl).split(" ");
    if (head[1] === "missing") {
      p = nl + 1;
      const big = online && /\.(?:md|mdx|mdc|txt|sh|ps1|py)$/i.test(f.path) ? spawnSync("git", ["--git-dir", dir, "cat-file", "blob", f.sha], { maxBuffer: 1 << 28, timeout: 60000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_CONFIG_GLOBAL: "/dev/null" } }) : null;
      if (big && big.status === 0) { read++; out.push(...scanText(f.path, big.stdout.toString("utf8"))); } else missing.push(f.path);
      continue;
    }
    const size = +head[2], body = raw.toString("utf8", nl + 1, nl + 1 + size); p = nl + 1 + size + 1; read++;
    if (body.includes("\0")) continue;
    out.push(...scanText(f.path, body));
  }
  for (const f of files) {
    if (f.mode === "120000" || SKIP.test(f.path)) continue;
    if (/\.(?:exe|dll|dylib|so|scr|msi|pkg|dmg|jar|pyc)$/i.test(f.path)) out.push({ rule: "binary", level: "look", why: "a ready-made program that cannot be read", path: f.path, line: 0, excerpt: f.path });
  }
  return { commit: git(dir, ["rev-parse", "HEAD"]).toString().trim(), files: files.length, read, missing, findings: out };
}

function cloneAndScan(repo) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error(`not a repository name: ${repo}`);
  const dir = mkdtempSync(join(tmpdir(), "safety-"));
  try {
    execFileSync("git", ["clone", "-q", "--bare", "--depth", "1", "--single-branch", "--no-tags", "--filter=blob:limit=200k", `https://github.com/${repo}`, join(dir, "r.git")], { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_CONFIG_GLOBAL: "/dev/null" } });
    return scanGit(join(dir, "r.git"), true);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** Every repository the site sends people to: directory entries, their install commands, prompt sources. */
export function listedRepos(root = ROOT) {
  const out = new Map(), add = (r, by) => { r = r.replace(/\.git$/, ""); const k = [...out.keys()].find((x) => x.toLowerCase() === r.toLowerCase()) || r; out.set(k, [...(out.get(k) || []), by]); };
  const url = (u) => /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)/.exec(u || "")?.[1];
  for (const f of ["skills.json", "prompts.json"]) for (const i of JSON.parse(readFileSync(join(root, "directory", f), "utf8"))) {
    if (i.repo || url(i.url)) add(i.repo || url(i.url), i.id);
    for (const c of [i.install, ...Object.values(i.install_by || {})].filter(Boolean))
      for (const m of c.matchAll(/github\.com\/([\w.-]+\/[\w.-]+)|(?:marketplace add|skills(?:@\S+)? add|plugin add|extensions install)\s+(?:https:\/\/github\.com\/)?([\w-][\w.-]*\/[\w.-]+)/g)) add(m[1] || m[2], `${i.id} (install)`);
  }
  for (const f of readdirSync(join(root, "prompt-library")).filter((x) => x.endsWith(".json") && x !== "previews.json")) { const s = JSON.parse(readFileSync(join(root, "prompt-library", f), "utf8")).source, r = url(s?.url) || url(s?.repo); if (r) add(r, `prompts:${s.id}`); }
  return out;
}

/* ---------- the text we host ---------- */
function* walk(dir) { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) { if (!/^(?:node_modules|target|media|previews|baseline|out|dist)$/.test(e.name)) yield* walk(p); } else yield p; } }
function* strings(v, at = "") { if (typeof v === "string") yield [at, v]; else if (Array.isArray(v)) for (const [i, x] of v.entries()) yield* strings(x, `${at}[${x?.id || i}]`); else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) yield* strings(x, at ? `${at}.${k}` : k); }

export function scanHosted(root = ROOT) {
  const out = []; let n = 0;
  const data = [...readdirSync(join(root, "prompt-library")).filter((f) => f.endsWith(".json") && f !== "previews.json").map((f) => `prompt-library/${f}`), "directory/skills.json", "directory/prompts.json", "directory/inspiration.json"];
  for (const f of data) for (const [at, s] of strings(JSON.parse(readFileSync(join(root, f), "utf8")))) { n++; if (s.length > 8) out.push(...scanText(`${f} ${at}`, s, "text")); }
  for (const d of ["entries", "plugins", "tools/film-skills"]) if (existsSync(join(root, d))) for (const p of walk(join(root, d))) { const r = relative(root, p); if ((TEXT.test(r) || CODE.test(r)) && !SKIP.test(r) && statSync(p).size < 1e6) { n++; out.push(...scanText(r, readFileSync(p, "utf8"))); } }
  return { read: n, findings: out };
}

/* ---------- command line ---------- */
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), val = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : null), jobs = [];
  const okFile = join(ROOT, "directory", "safety.json"), OK = existsSync(okFile) ? JSON.parse(readFileSync(okFile, "utf8")) : { accepted: {} };
  if (a.includes("--repo")) for (const r of a.slice(a.indexOf("--repo") + 1).filter((x, i, l) => !l.slice(0, i + 1).some((y) => y.startsWith("--")))) jobs.push([r, () => cloneAndScan(r)]);
  else if (a.includes("--git")) for (const d of a.slice(a.indexOf("--git") + 1).filter((x, i, l) => !l.slice(0, i + 1).some((y) => y.startsWith("--")))) jobs.push([d.split("/").pop().replace(/\.git$/, "").replace("__", "/"), () => scanGit(resolve(d))]);
  else jobs.push(["site", () => scanHosted()]);
  let open = 0; const all = {};
  for (const [name, run] of jobs) {
    let r; try { r = run(); } catch (e) { console.log(`✗ ${name}: could not read (${e.message.split("\n")[0]})`); open++; continue; }
    if (!r.read) { console.log(`✗ ${name}: nothing could be read`); open++; }
    for (const f of r.findings) { f.key = key(name, f); f.accepted = OK.accepted?.[f.key] || (OK.repos?.[name]?.cleared?.includes(`${f.rule} ${f.path}`) ? "cleared" : null); }
    all[name] = r; const stop = r.findings.filter((f) => f.level === "stop" && !f.accepted), look = r.findings.filter((f) => f.level === "look" && !f.accepted), ok = r.findings.filter((f) => f.accepted).length; open += stop.length;
    if (!val("--json")) for (const f of [...stop, ...look]) console.log(`${f.level === "stop" ? "✗" : "·"} ${name} ${f.path}:${f.line} [${f.rule}] ${f.why}\n    ${f.excerpt}\n    key ${f.key}`);
    console.log(`${stop.length ? "✗" : "✓"} ${name}: ${r.read} files or texts read${r.missing?.length ? `, ${r.missing.length} too large to read` : ""}; ${stop.length} to clear, ${look.length} to look at, ${ok} accepted before`);
  }
  if (all.site) { // no repository without a record
    const R = Object.entries(OK.repos || {}), miss = [], bad = [], open2 = [], list = listedRepos();
    for (const [repo, by] of list) { const rec = R.find(([k]) => k.toLowerCase() === repo.toLowerCase())?.[1]; if (!rec) miss.push([repo, by]); else if (!["ok", "warn"].includes(rec.grade)) bad.push([repo, by]); else if (rec.grade === "warn" && !rec.decision) open2.push([repo, by]); }
    for (const [repo, by] of miss) console.log(`✗ ${repo} (${by.join(", ")}) has not been checked. Run: node tools/safety.mjs --repo ${repo}`);
    for (const [repo, by] of bad) console.log(`✗ ${repo} (${by.join(", ")}) is graded danger: take it off the site`);
    for (const [repo, by] of open2) console.log(`✗ ${repo} (${by.join(", ")}) has a warning the site owner has not decided on: ${R.find(([k]) => k.toLowerCase() === repo.toLowerCase())[1].note}`);
    const none = ["skills.json", "prompts.json"].flatMap((f) => JSON.parse(readFileSync(join(ROOT, "directory", f), "utf8"))).filter((i) => !i.repo && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+/.test(i.url)).map((i) => i.id).filter((id) => !OK.packages?.[id]);
    console.log(`· ${none.length} entries have no repository or checked package and were not read: ${none.join(", ")}`);
    console.log(`${miss.length + bad.length + open2.length ? "✗" : "✓"} ${list.size} repositories linked, ${list.size - miss.length} with a safety record`); open += miss.length + bad.length + open2.length;
  }
  if (a.includes("--record")) {
    const note = val("--record"), grade = val("--grade") || "ok";
    if (!note || note.startsWith("--") || note.length < 12) { console.log("✗ --record needs a sentence: what you read and concluded"); process.exit(1); }
    if (!["ok", "warn", "danger"].includes(grade)) { console.log("✗ --grade is ok, warn or danger"); process.exit(1); }
    OK.repos ||= {};
    for (const [name, r] of Object.entries(all)) if (name !== "site" && r.read) {
      const stop = r.findings.filter((f) => f.level === "stop");
      OK.repos[name] = { grade, ...(val("--decision") ? { decision: val("--decision"), decided: new Date().toISOString().slice(0, 10) } : {}), checked: new Date().toISOString().slice(0, 10), commit: r.commit, note, ...(stop.length ? { cleared: [...new Set(stop.map((f) => `${f.rule} ${f.path}`))] } : {}) };
      open -= stop.filter((f) => !f.accepted).length; console.log(`recorded ${name}: ${grade}`);
    }
    OK.repos = Object.fromEntries(Object.entries(OK.repos).sort(([x], [y]) => x.toLowerCase().localeCompare(y.toLowerCase())));
    writeFileSync(okFile, JSON.stringify(OK, null, 1) + "\n");
  }
  if (val("--json")) writeFileSync(val("--json"), JSON.stringify(all, null, 1));
  process.exit(open ? 1 : 0);
}
