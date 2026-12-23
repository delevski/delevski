// Generates the animated SVGs in assets/. Text is outlined, so it looks the same on every machine.
// Run: npm install --no-save --no-package-lock opentype.js@1.3.4 @fontsource/red-hat-display@5.0.20
//      node scripts/build-art.js
const fs = require("node:fs");
const path = require("node:path");
const opentype = require("opentype.js");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "assets");
const FONT_DIR = path.join(ROOT, "node_modules/@fontsource/red-hat-display/files");

const fonts = Object.fromEntries(
  [500, 700, 900].map((weight) => {
    const file = fs.readFileSync(path.join(FONT_DIR, `red-hat-display-latin-${weight}-normal.woff`));
    return [weight, opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))];
  }),
);

const SPECTRUM = ["#ff6a5c", "#ffb435", "#41d69a", "#4aaeff", "#a48bff"];
const INK = "#10131c";

const THEMES = {
  dark: { surface: "#181c27", raised: "#262c3b", ink: "#f2f4f9", soft: "#aab2c5", line: "#4a546b" },
  light: { surface: "#eef1f7", raised: "#ffffff", ink: "#151926", soft: "#4d566b", line: "#a9b2c6" },
};

function width(value, size, weight = 500) {
  return fonts[weight].getAdvanceWidth(value, size);
}

function text(value, x, y, size, fill, options = {}) {
  const weight = options.weight || 500;
  const left = options.anchor === "end" ? x - width(value, size, weight) : x;
  const d = fonts[weight].getPath(value, left, y, size).toPathData(size > 40 ? 1 : 2);
  return `<path fill="${fill}" d="${d}"${options.attrs ? ` ${options.attrs}` : ""}/>`;
}

function svg(w, h, title, css, body) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">`,
    `<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.fx{display:none}}</style>`,
    body,
    "</svg>\n",
  ].join("\n");
}

function save(name, content) {
  fs.writeFileSync(path.join(OUT, name), content);
}

// Hero: one white beam enters a prism and leaves as the five fields of work.
function hero(layout) {
  const { w, h, apex, half, tall, beamStart, name, role, line, fan, label } = layout;
  const face = (t, side) => [apex[0] + side * half * t, apex[1] + tall * t];
  const entry = face(0.5, -1);
  const exits = Array.from({ length: 6 }, (_, i) => face(0.47 + i * 0.022, 1));
  const ends = Array.from({ length: 6 }, (_, i) => fan[0] + ((fan[1] - fan[0]) * i) / 5);
  const fields = ["AI products", "Mobile apps", "Cloud", "Fintech", "Automation"];
  const pt = (p) => p.map((n) => n.toFixed(1)).join(" ");

  const wedges = fields.map((field, i) => {
    const mid = [(exits[i][0] + exits[i + 1][0]) / 2, (exits[i][1] + exits[i + 1][1]) / 2];
    const endY = (ends[i] + ends[i + 1]) / 2;
    const angle = (Math.atan2(endY - mid[1], w - mid[0]) * 180) / Math.PI;
    const x = w - label.inset;
    const y = mid[1] + ((endY - mid[1]) * (x - mid[0])) / (w - mid[0]);
    const caption = text(field, x, y + label.size * 0.34, label.size, INK, {
      weight: 700,
      anchor: "end",
      attrs: `class="label" style="animation-delay:${(1.5 + i * 0.08).toFixed(2)}s"`,
    });
    return `<path fill="${SPECTRUM[i]}" d="M${pt(exits[i])}L${w} ${ends[i].toFixed(1)}V${(ends[i + 1] + 0.6).toFixed(1)}L${pt(exits[i + 1])}Z"/>
<path class="fx ray" style="animation-delay:${(2.55 + i * 0.09).toFixed(2)}s" pathLength="100" d="M${pt(mid)}L${w} ${endY.toFixed(1)}"/>
<g transform="rotate(${angle.toFixed(2)} ${x} ${y.toFixed(1)})">${caption}</g>`;
  });

  const css = `
.beam{stroke-dasharray:100;animation:draw .9s cubic-bezier(.5,0,.2,1) both}
.pulse,.ray{fill:none;stroke:#fff;stroke-linecap:round;stroke-dasharray:14 200;stroke-dashoffset:16;animation:run 5s linear infinite}
.pulse{stroke-width:9;opacity:.9;animation-delay:1.8s}
.ray{stroke-width:5;opacity:.6}
.fan{animation:open 1s .8s cubic-bezier(.16,1,.3,1) both}
.label{animation:show .5s both}
.glass{animation:glint 5s 2.2s ease-in-out infinite}
.halo{animation:breathe 5s 2.2s ease-in-out infinite}
@keyframes draw{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes run{0%{stroke-dashoffset:16}20%,100%{stroke-dashoffset:-102}}
@keyframes open{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes show{from{opacity:0}to{opacity:1}}
@keyframes glint{0%,30%,100%{fill-opacity:.1}12%{fill-opacity:.34}}
@keyframes breathe{0%,40%,100%{opacity:.55}12%{opacity:1}}
`;
  const base = apex[1] + tall;
  const triangle = `M${apex.join(" ")}L${apex[0] + half} ${base}H${apex[0] - half}Z`;
  const body = `<defs>
<clipPath id="frame"><rect width="${w}" height="${h}" rx="20"/></clipPath>
<radialGradient id="halo"><stop stop-color="#5f6fa8" stop-opacity=".6"/><stop offset="1" stop-color="#5f6fa8" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="${beamStart[0]}" y1="0" x2="${entry[0]}" y2="0"><stop stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="inside" gradientUnits="userSpaceOnUse" x1="${entry[0]}" y1="0" x2="${exits[0][0]}" y2="0"><stop stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>
</defs>
<g clip-path="url(#frame)">
<rect width="${w}" height="${h}" fill="${INK}"/>
<circle class="halo" cx="${apex[0]}" cy="${apex[1] + tall * 0.55}" r="${half * 2.6}" fill="url(#halo)"/>
<path class="beam" pathLength="100" fill="none" stroke="url(#beam)" stroke-width="5" d="M${pt(beamStart)}L${pt(entry)}"/>
<path class="fx pulse" pathLength="100" d="M${pt(beamStart)}L${pt(entry)}"/>
<g class="fan">
<rect width="${w}" height="${h}" fill="none"/>
<path fill="url(#inside)" d="M${pt(entry)}L${pt(exits[0])}L${pt(exits[5])}Z"/>
${wedges.join("\n")}
</g>
<path class="glass" d="${triangle}" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
${text("Or Delevski", name.x, name.y, name.size, "#ffffff", { weight: 900 })}
${text("CTO / VP R&D & Technology Leader", role.x, role.y, role.size, "#ccd3e4")}
${line.rows.map((row, i) => text(row, line.x, line.y + i * line.size * 1.4, line.size, "#ccd3e4")).join("\n")}
</g>`;
  return svg(w, h, "Or Delevski, CTO / VP R&amp;D and Technology Leader", css, body);
}

// Project vignettes. Each draws inside a 400x122 stage and shows what the project does.
const CARDS = [
  {
    file: "finesse",
    title: "finesse",
    lines: ["Design skill pack that makes coding agents ship", "polished, animated, RTL-aware UI"],
    color: 0,
    css: `.a{animation:ax 6s cubic-bezier(.7,0,.2,1) infinite}.b{animation:bx 6s cubic-bezier(.7,0,.2,1) infinite}.k{animation:kx 6s cubic-bezier(.7,0,.2,1) infinite}
@keyframes ax{0%,35%,100%{transform:translateX(0)}50%,85%{transform:translateX(152px)}}
@keyframes bx{0%,35%,100%{transform:translateX(0)}50%,85%{transform:translateX(-48px)}}
@keyframes kx{0%,35%,100%{transform:translateX(0)}50%,85%{transform:translateX(18px)}}`,
    art: (t, c) => `<rect x="88" y="24" width="224" height="80" rx="12" fill="${t.raised}"/>
<circle class="a" cx="124" cy="64" r="18" fill="${c}"/>
<g class="b"><rect x="156" y="46" width="136" height="9" rx="4.5" fill="${t.ink}"/><rect x="156" y="62" width="136" height="7" rx="3.5" fill="${t.line}"/><rect x="156" y="76" width="136" height="7" rx="3.5" fill="${t.line}"/></g>
<rect x="330" y="54" width="38" height="20" rx="10" fill="${c}"/><circle class="k" cx="340" cy="64" r="7" fill="#fff"/>`,
  },
  {
    file: "shortigo",
    title: "ShortiGo",
    lines: ["Short-drama streaming app for iOS and Android,", "episodes that play instantly on swipe"],
    color: 1,
    css: `.s{animation:sw 7s cubic-bezier(.7,0,.2,1) infinite}
@keyframes sw{0%,22%{transform:translateY(0)}32%,55%{transform:translateY(-104px)}65%,90%{transform:translateY(-208px)}100%{transform:translateY(0)}}`,
    art: (t, c) => {
      const frame = (y, fill) =>
        `<rect x="166" y="${y}" width="68" height="100" fill="${fill}"/><path d="M193 ${y + 38}l18 11-18 11z" fill="${INK}"/><rect x="174" y="${y + 80}" width="36" height="5" rx="2.5" fill="${INK}"/><circle cx="224" cy="${y + 82}" r="4" fill="${INK}"/>`;
      return `<defs><clipPath id="phone"><rect x="166" y="14" width="68" height="100" rx="9"/></clipPath></defs>
<rect x="92" y="30" width="52" height="76" rx="8" fill="${t.raised}"/><rect x="256" y="30" width="52" height="76" rx="8" fill="${t.raised}"/>
<rect x="161" y="9" width="78" height="110" rx="13" fill="${t.ink}"/>
<g clip-path="url(#phone)"><g class="s">${frame(14, c)}${frame(118, SPECTRUM[0])}${frame(222, SPECTRUM[4])}</g></g>`;
    },
  },
  {
    file: "skillscope",
    title: "SkillScope",
    lines: ["Lints agent skills and MCP configs for", "prompt injection, leaks and bloat"],
    color: 2,
    css: `.scan{animation:sc 5s ease-in-out infinite}.f1{animation:f1 5s infinite}.f2{animation:f2 5s infinite}
@keyframes sc{0%,8%{transform:translateY(0)}60%,88%{transform:translateY(92px)}100%{transform:translateY(0)}}
@keyframes f1{0%,28%{opacity:0}31%,94%{opacity:1}100%{opacity:0}}
@keyframes f2{0%,45%{opacity:0}48%,94%{opacity:1}100%{opacity:0}}`,
    art: (t, c) => {
      const widths = [120, 168, 144, 176, 100, 152];
      const rows = widths.map((w, i) => `<rect x="112" y="${25 + i * 15}" width="${w}" height="6" rx="3" fill="${t.line}"/>`).join("");
      const flag = (i, cls) =>
        `<g class="${cls}"><rect x="112" y="${25 + i * 15}" width="${widths[i]}" height="6" rx="3" fill="${SPECTRUM[0]}"/><circle cx="332" cy="${28 + i * 15}" r="6" fill="${SPECTRUM[0]}"/></g>`;
      return `<rect x="96" y="12" width="208" height="100" rx="10" fill="${t.raised}"/>${rows}${flag(2, "f1")}${flag(4, "f2")}
<rect class="scan" x="76" y="15" width="248" height="3" rx="1.5" fill="${c}"/>`;
    },
  },
  {
    file: "agent-office",
    title: "Agent Office",
    lines: ["A live 3D office where AI agents sit at desks", "and you see what each one is doing"],
    color: 3,
    css: `.t{animation:ty 1.6s steps(1) infinite}.h{animation:hd 6s linear infinite;stroke-dasharray:16 200;stroke-dashoffset:18}
@keyframes ty{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes hd{0%{stroke-dashoffset:18}30%,100%{stroke-dashoffset:-102}}`,
    art: (t, c) => {
      const desk = (x, i) => `<circle cx="${x - 20}" cy="64" r="9" fill="${SPECTRUM[i]}"/><path d="M${x - 33} 98v-12a13 13 0 0 1 26 0v12z" fill="${SPECTRUM[i]}"/>
<rect x="${x + 2}" y="60" width="34" height="26" rx="4" fill="${t.ink}"/><rect class="t" style="animation-delay:-${i * 0.37}s" x="${x + 7}" y="67" width="20" height="3" fill="${t.surface}"/><rect class="t" style="animation-delay:-${i * 0.37 + 0.6}s" x="${x + 7}" y="74" width="13" height="3" fill="${t.surface}"/><rect x="${x + 17}" y="86" width="4" height="12" fill="${t.ink}"/>
<rect x="${x - 40}" y="98" width="84" height="6" rx="3" fill="${t.line}"/>`;
      const arcs = ["M80 48C110 8 150 8 180 48", "M180 48C210 8 250 8 280 48"];
      const handoff = (d, delay) =>
        `<path class="fx h" style="animation-delay:${delay}s" pathLength="100" d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
      return `${desk(100, 0)}${desk(200, 1)}${desk(300, 4)}
<path d="${arcs.join("")}" fill="none" stroke="${t.line}" stroke-width="2" stroke-dasharray="3 5"/>
${handoff(arcs[0], 0)}${handoff(arcs[1], 1.9)}`;
    },
  },
  {
    file: "mcp-tab-timeline",
    title: "MCP Tab Timeline",
    lines: ["Records what a coding agent does in a tab", "and replays it as a visual timeline"],
    color: 4,
    css: `.p{animation:pl 6s linear infinite}
@keyframes pl{0%{transform:translateX(0)}92%,100%{transform:translateX(296px)}}`,
    art: (t) => {
      const lanes = [
        { marks: [0, 58, 130, 236], size: 14, color: 4 },
        { marks: [30, 92, 168, 262], size: 14, color: 3 },
        { marks: [44, 110, 200], size: 34, color: 2 },
        { marks: [148, 222], size: 14, color: 0 },
      ];
      const rows = lanes.map(({ marks, size, color }, i) => {
        const y = 28 + i * 23;
        const blocks = marks.map((m) => `<rect x="${52 + m}" y="${y - 6}" width="${size}" height="15" rx="4" fill="${SPECTRUM[color]}"/>`);
        return `<rect x="50" y="${y}" width="300" height="3" rx="1.5" fill="${t.line}"/>${blocks.join("")}`;
      });
      return `${rows.join("")}<g class="p"><rect x="51" y="14" width="3" height="96" rx="1.5" fill="${t.ink}"/><path d="M45 9h15v5l-7.5 7-7.5-7z" fill="${t.ink}"/></g>`;
    },
  },
  {
    file: "chefli",
    title: "Chefli",
    lines: ["Type, photograph or say what is in your fridge", "and get a full recipe"],
    color: 1,
    css: `.d{animation:dr 4.5s cubic-bezier(.5,0,.8,.6) infinite both}.v{animation:st 4.5s ease-in-out infinite both}
@keyframes dr{0%{transform:translateY(-70px)}34%,100%{transform:translateY(38px)}}
@keyframes st{0%,40%{opacity:0;transform:translateY(8px)}60%{opacity:1}95%,100%{opacity:0;transform:translateY(-10px)}}`,
    art: (t, c) => `<defs><clipPath id="above"><rect width="400" height="68"/></clipPath></defs>
<g clip-path="url(#above)"><circle class="d" cx="172" cy="44" r="11" fill="${SPECTRUM[0]}"/><rect class="d" style="animation-delay:.25s" x="190" y="34" width="20" height="20" rx="5" fill="${SPECTRUM[2]}"/><path class="d" style="animation-delay:.5s" d="M228 32l12 22h-24z" fill="${SPECTRUM[4]}"/></g>
<g class="fx" fill="none" stroke="${t.soft}" stroke-width="3" stroke-linecap="round"><path class="v" d="M180 58c-6-8 6-12 0-20"/><path class="v" style="animation-delay:.2s" d="M200 54c-6-8 6-12 0-20"/><path class="v" style="animation-delay:.4s" d="M220 58c-6-8 6-12 0-20"/></g>
<path d="M152 84h-14M248 84h14" stroke="${t.ink}" stroke-width="7" stroke-linecap="round"/><path d="M152 76h96v22a14 14 0 0 1-14 14h-68a14 14 0 0 1-14-14z" fill="${c}"/><rect x="146" y="68" width="108" height="8" rx="4" fill="${t.ink}"/>`,
  },
];

function card(project, theme) {
  const t = THEMES[theme];
  const body = `<rect width="400" height="212" rx="14" fill="${t.surface}"/>
${project.art(t, SPECTRUM[project.color])}
${text(project.title, 22, 157, 21, t.ink, { weight: 700 })}
${project.lines.map((row, i) => text(row, 22, 178 + i * 18, 13.5, t.soft)).join("\n")}`;
  return svg(400, 212, project.title, project.css, body);
}

const STACK = [
  ["Languages", ["TypeScript", "JavaScript", "Python", "C#", "Kotlin", "Swift"]],
  ["Web and mobile", ["React", "Next.js", "Flutter", "React Native", "Expo", "Tailwind CSS"]],
  ["Backend", ["Node.js", "NestJS", "FastAPI"]],
  ["Cloud and data", ["AWS", "GCP", "Firebase", "Supabase", "DynamoDB"]],
  ["AI and delivery", ["OpenAI", "LangChain", "Docker", "Jenkins", "n8n", "Zapier"]],
];

function stack(theme, w) {
  const t = THEMES[theme];
  const narrow = w < 600;
  const left = narrow ? 20 : 190;
  const parts = [];
  let y = 24;
  STACK.forEach(([group, items], row) => {
    parts.push(text(group, narrow ? 20 : 28, y + (narrow ? 14 : 22), 15, t.ink, { weight: 700 }));
    if (narrow) y += 26;
    let x = left;
    items.forEach((item) => {
      const chip = width(item, 15) + 26;
      if (x + chip > w - 20) {
        x = left;
        y += 42;
      }
      const delay = (row * 0.18 + x / 420).toFixed(2);
      parts.push(`<rect x="${x.toFixed(1)}" y="${y}" width="${chip.toFixed(1)}" height="34" rx="9" fill="${t.raised}"/>
<rect class="lit" style="animation-delay:${delay}s" x="${(x + 1).toFixed(1)}" y="${y + 1}" width="${(chip - 2).toFixed(1)}" height="32" rx="8" fill="${SPECTRUM[row]}" fill-opacity=".22" stroke="${SPECTRUM[row]}" stroke-width="2"/>
${text(item, x + 13, y + 22, 15, t.ink)}`);
      x += chip + 8;
    });
    y += narrow ? 52 : 46;
  });
  const h = y + (narrow ? 0 : 10);
  const css = `.lit{animation:lit 6s ease-in-out infinite both}@keyframes lit{0%,35%,100%{opacity:.5}12%{opacity:1}}`;
  return svg(w, h, "Tech stack", css, `<rect width="${w}" height="${h}" rx="14" fill="${t.surface}"/>\n${parts.join("\n")}`);
}

fs.mkdirSync(OUT, { recursive: true });
save(
  "hero.svg",
  hero({
    w: 1200,
    h: 500,
    apex: [800, 130],
    half: 125,
    tall: 216,
    beamStart: [-10, 408],
    name: { x: 60, y: 160, size: 104 },
    role: { x: 64, y: 212, size: 29 },
    line: { x: 64, y: 452, size: 23, rows: ["Building products that move from idea to production."] },
    fan: [160, 470],
    label: { inset: 28, size: 27 },
  }),
);
save(
  "hero-mobile.svg",
  hero({
    w: 600,
    h: 640,
    apex: [210, 225],
    half: 98,
    tall: 170,
    beamStart: [-10, 372],
    name: { x: 36, y: 112, size: 88 },
    role: { x: 40, y: 160, size: 29 },
    line: { x: 40, y: 570, size: 25, rows: ["Building products that move", "from idea to production."] },
    fan: [225, 520],
    label: { inset: 20, size: 28 },
  }),
);
for (const theme of Object.keys(THEMES)) {
  CARDS.forEach((project) => save(`${project.file}-${theme}.svg`, card(project, theme)));
  save(`stack-${theme}.svg`, stack(theme, 840));
  save(`stack-mobile-${theme}.svg`, stack(theme, 380));
}
