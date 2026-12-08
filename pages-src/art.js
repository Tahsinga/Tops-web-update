// The moving line drawing at the top of each inner page. The movement is in style.css under "line drawings".
// Classes: ln = draws itself in, y = yellow, f = dark fill, yf = yellow fill.
const ln = (d, c = '') => `<path class="ln${c && ' ' + c}" pathLength="1" d="${d}"/>`;
const svg = (id, body) => `<svg class="art art-${id}" viewBox="0 0 400 320" aria-hidden="true">${body}</svg>`;

const gear = (x, y, r, n) => {
  const p = [], at = (k, q) => `${(x + q * Math.cos(k)).toFixed(1)} ${(y + q * Math.sin(k)).toFixed(1)}`, s = Math.PI * 2 / n;
  for (let i = 0; i < n; i++) p.push(at((i - .3) * s, r - 16), at((i - .2) * s, r), at((i + .2) * s, r), at((i + .3) * s, r - 16));
  return `M${p.join('L')}Z`;
};
const wires = [100, 145, 190, 235];
const route = 'M80 246C112 150 168 236 200 182S246 150 310 138';

const art = {
  cctv: `${ln('M210 30H390M300 30V88')}
    <g class="pan"><path class="beam" d="M160 112L-40 62V232L160 136Z"/>${ln('M190 88H326a14 14 0 0 1 14 14V146a14 14 0 0 1-14 14H190Z', 'f')}${ln('M190 98L162 90V158L190 150', 'f')}${ln('M222 124H282')}<circle class="rec" cx="314" cy="112" r="8"/></g>`,

  electric_fence: `${ln('M50 300V70M200 300V70M350 300V70')}${wires.map(y => ln(`M0 ${y}H400`)).join('')}
    ${wires.map((y, i) => `<path class="spark y" style="--i:${i}" pathLength="100" d="M0 ${y}h60l8-9 10 18 8-9h86l8-9 10 18 8-9h86l8-9 10 18 8-9H400"/>`).join('')}
    <g class="sign"><path class="f y" d="M200 108L262 214H138Z"/><path class="yf" d="M206 134l-26 40h17l-6 28 28-42h-18z"/></g>`,

  gate_automation: `<clipPath id="gap"><path d="M78 60H322V300H78Z"/></clipPath>
    <g class="car">${ln('M142 206l16-44q4-10 14-10h56q10 0 14 10l16 44M130 270v-46q0-18 18-18h104q18 0 18 18v46zM146 270v14M254 270v14')}<circle class="yf" cx="156" cy="234" r="11"/><circle class="yf" cx="244" cy="234" r="11"/></g>
    <g clip-path="url(#gap)"><g class="leaf"><path class="f" d="M82 134H318V282H82Z"/><path d="M112 134V282M141 134V282M170 134V282M200 134V282M230 134V282M259 134V282M288 134V282"/></g></g>
    ${ln('M34 292V110H76V292M324 292V110H366V292M10 292H390')}<circle class="lamp yf" cx="55" cy="92" r="10"/><circle class="lamp yf" cx="345" cy="92" r="10"/>`,

  access_control: `${ln('M68 204c-12-60 8-112 62-112s74 46 66 112')}${ln('M88 226c-14-62-2-112 42-112s54 46 42 118')}${ln('M110 240c-12-56-12-102 20-102s32 50 18 106')}${ln('M130 162c4 30 2 58 0 88')}
    ${ln('M30 106V70H66M194 70H230V106M230 236V272H194M66 272H30V236')}<path class="scan y" d="M40 171H220"/>
    <g class="lock"><path class="shackle" d="M286 180V150a30 30 0 0 1 60 0V180"/><rect class="f" x="266" y="180" width="100" height="84" rx="14"/><path d="M316 214V232"/></g>`,

  vehicle_tracking: `${ln('M40 110L145 70L255 110L360 70V250L255 290L145 250L40 290Z', 'f')}${ln('M145 70V250M255 110V290')}
    <path class="road" d="${route}"/><path class="trail y" pathLength="1" d="${route}"/>
    <ellipse class="ping y" cx="310" cy="138" rx="30" ry="14"/><g class="pin"><path class="f y" d="M310 138c-32-38-40-52-40-70a40 40 0 0 1 80 0c0 18-8 32-40 70z"/><circle class="yf" cx="310" cy="68" r="13"/></g>
    <circle class="dot" r="11" style="offset-path:path('${route}')"/>`,

  video_audio_intercom: `<g class="bell">${ln('M150 36H250a20 20 0 0 1 20 20V264a20 20 0 0 1-20 20H150a20 20 0 0 1-20-20V56a20 20 0 0 1 20-20Z', 'f')}${ln('M152 60H248V156H152Z')}<circle cx="200" cy="96" r="17"/><path d="M168 154c2-22 14-32 32-32s30 10 32 32M176 178H224M176 192H224"/><circle class="push yf" cx="200" cy="238" r="20"/></g>
    ${[0, 1, 2].map(i => `<path class="wave y" style="--i:${i}" d="M${296 + i * 28} ${128 - i * 20}q${20 + i * 8} ${32 + i * 20} 0 ${64 + i * 40}M${104 - i * 28} ${128 - i * 20}q${-20 - i * 8} ${32 + i * 20} 0 ${64 + i * 40}"/>`).join('')}`,

  starlink: `<g class="orbit"><path class="link y" d="M200 84V214"/><path class="f" d="M180 34H220V74H180ZM124 40H168V68H124ZM232 40H276V68H232Z"/><path d="M168 54H180M220 54H232M146 40V68M254 40V68M190 74l10 10 10-10"/></g>
    ${ln('M200 238V296M160 300L200 270L240 300')}<g transform="rotate(-10 200 234)"><rect class="f" x="122" y="222" width="156" height="22" rx="11"/></g>`,

  mantrap: `${ln('M10 286H390M100 70H300M100 70V54M300 70V54')}<g class="walker"><circle class="f" cx="200" cy="136" r="22"/><path class="f" d="M168 286V214a32 32 0 0 1 64 0V286"/></g>
    <path class="door d1 y" d="M110 78V278"/><path class="door d2 y" d="M290 78V278"/>`,

  services: `${ln('M56 176L200 52L344 176')}${ln('M92 150V290H308V150')}${ln('M30 290H370')}<circle class="yf" cx="200" cy="254" r="10"/>
    ${[0, 1, 2].map(i => { const r = 34 + i * 28, k = r * .72; return `<path class="wave y" style="--i:${i}" d="M${200 - k} ${254 - k}a${r} ${r} 0 0 1 ${k * 2} 0"/>`; }).join('')}`,

  about: `<g class="cog"><path class="f" d="${gear(150, 176, 104, 12)}"/><circle cx="150" cy="176" r="62"/></g><path class="tick y" pathLength="1" d="M122 178l20 20 38-42"/>
    <g class="cog2"><path class="f" d="${gear(304, 98, 64, 8)}"/><circle class="yf" cx="304" cy="98" r="14"/></g>`,

  contact: `<g class="bell">${ln('M148 30H252a18 18 0 0 1 18 18V272a18 18 0 0 1-18 18H148a18 18 0 0 1-18-18V48a18 18 0 0 1 18-18Z', 'f')}${ln('M184 50H216M186 270H214')}</g>
    <path class="msg m1 f" d="M152 84H224a12 12 0 0 1 12 12V118a12 12 0 0 1-12 12H168l-16 14Z"/><path class="msg m2 yf" d="M248 170H176a12 12 0 0 0-12 12V204a12 12 0 0 0 12 12H232l16 14Z"/>
    ${[0, 1].map(i => `<path class="wave y" style="--i:${i}" d="M${292 + i * 26} ${128 - i * 18}q${20 + i * 8} ${32 + i * 18} 0 ${64 + i * 36}M${108 - i * 26} ${128 - i * 18}q${-20 - i * 8} ${32 + i * 18} 0 ${64 + i * 36}"/>`).join('')}`,
};
module.exports = id => svg(id, art[id]);
