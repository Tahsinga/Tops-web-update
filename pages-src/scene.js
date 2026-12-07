// The hero illustration: one Zimbabwean property with every service on it.
// Each .spot is a link; main.js walks through them and plays the matching animation.
const spot = (id, href, x, y, label) => `
  <a class="spot" data-spot="${id}" href="${href}" aria-label="${label}">
    <circle class="spot-hit" cx="${x}" cy="${y}" r="40"/>
    <circle class="spot-ring" cx="${x}" cy="${y}" r="13"/><circle class="spot-dot" cx="${x}" cy="${y}" r="7"/>
    <g class="spot-tag" transform="translate(${x} ${y - 30})"><rect rx="10"/><path d="M-9 -1h18l-9 11z"/><text text-anchor="middle" y="-15">${label}</text></g>
  </a>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0C-3-40-8-70-34-104l7-4C-8-84-2-74 1-62 6-84 16-98 36-112l6 5C18-84 8-52 9 0z" fill="#1b2d5c"/><path d="M-100-104c6-26 40-38 70-36 20-18 66-16 80 2 30-2 54 12 58 32-40 12-160 14-208 2z" fill="#1f4a5c"/><path d="M-100-104c6-26 40-38 70-36 20-18 66-16 80 2-40-6-110 2-150 34z" fill="#2c6670"/></g>`;
const bars = Array.from({ length: 15 }, (_, i) => `<rect x="${708 + i * 14}" y="462" width="5" height="92"/>`).join('');
const posts = (a, b) => { let s = ''; for (let x = a; x <= b; x += 70) s += `<path d="M${x} 458V404"/>`; return s; };
const wires = (a, b) => [410, 421, 432, 443].map(y => `<path d="M${a} ${y}H${b}"/>`).join('');

module.exports = `
<svg class="scene" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMax slice" role="group" aria-label="A home protected by Tops Systems. Choose a part to read about it.">
  <defs>
    <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="962" y1="326" x2="640" y2="510"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset="1" stop-color="#ffc45c"/></linearGradient>
  </defs>
  <g aria-hidden="true">
    <circle cx="1270" cy="395" r="62" fill="#fff0c9"/>
    <path d="M0 430C120 360 220 350 330 400 420 330 560 340 660 410 800 350 960 372 1080 420 1180 360 1330 350 1430 404 1500 380 1560 380 1600 396V620H0z" fill="#7fa3e6"/>
    <path d="M0 470C90 420 240 410 360 452 520 420 700 440 820 460 1000 440 1120 440 1240 462 1380 420 1500 430 1600 456V620H0z" fill="#4c76cc"/>
    <g><path d="M1392 462c-6-30 10-50 44-52 36-2 54 18 50 52z" fill="#37599f"/><path d="M1404 412c-4-28 14-44 38-44s38 18 32 42c-16 10-52 12-70 2z" fill="#42679f"/><path d="M1412 370c-8-24 8-46 34-44 22 2 30 22 20 42-14 8-40 10-54 2z" fill="#4e76b3"/><path d="M1412 370c-8-24 8-46 34-44-18 10-24 26-20 47z" fill="#7398cf"/></g>
    ${tree(210, 480, 1.25)}${tree(400, 474, .7)}${tree(1190, 470, .62)}
  </g>
  <g aria-hidden="true" class="house">
    <path d="M1000 262h22v290h-22z" fill="#8fa4cf"/>
    <path d="M560 336h240v216H560z" fill="#f3f6fd"/><path d="M780 262h220v290H780z" fill="#fff"/>
    <path d="M548 322h242v16H548zM768 246h264v18H768z" fill="#17306e"/>
    <path d="M560 338h220v12H560zM780 264h242v12H780z" fill="#b9c8e8"/>
    <path d="M584 368h84v58h-84zM686 368h74v58h-74zM806 296h74v62h-74zM900 296h74v62h-74zM806 388h168v70H806z" fill="url(#glass)"/>
    <path d="M624 368h4v58h-4zM721 368h4v58h-4zM841 296h4v62h-4zM935 296h4v62h-4zM888 388h4v70h-4z" fill="#17306e"/>
    <path d="M806 372h168v6H806zM584 426h84v5h-84zM686 426h74v5h-74z" fill="#c9d5ef"/>
  </g>
  <g aria-hidden="true" class="dish">
    <path d="M888 246v-26M874 246h28" stroke="#17306e" stroke-width="6" stroke-linecap="round"/>
    <path d="M852 226l62-26 8 10-62 27z" fill="#c9d5ef"/><path d="M852 226l62-26 4 5-62 27z" fill="#fff"/>
    <g class="waves" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M866 196q8-13 25-13"/><path d="M852 183q14-22 40-22"/><path d="M838 170q20-31 55-31"/></g>
  </g>
  <g aria-hidden="true">
    <path d="M0 540h1600v80H0z" fill="#2f5f63"/>
    <path d="M706 556L760 500h90l62 56z" fill="#d9c7a7"/>
    <g class="gate" fill="#17306e">${bars}<rect x="704" y="466" width="208" height="7"/><rect x="704" y="540" width="208" height="8"/></g>
    <g fill="#e9d9bb"><path d="M0 458h700v100H0zM916 458h684v100H916z"/></g>
    <g fill="#cdb78f"><path d="M0 532h700v26H0zM916 532h684v26H916z"/></g>
    <path d="M0 452h700v10H0zM916 452h684v10H916z" fill="#fff6e2"/>
    <g fill="#f6ead0"><path d="M676 440h32v118h-32zM908 440h32v118h-32z"/></g><path d="M670 432h44v10h-44zM902 432h44v10h-44z" fill="#17306e"/>
    <g class="posts" stroke="#17306e" stroke-width="4" stroke-linecap="round">${posts(20, 650)}${posts(970, 1600)}</g>
    <g class="wires" stroke="#dbe6ff" stroke-width="1.8">${wires(0, 676)}${wires(940, 1600)}</g>
    <g class="pulse" stroke="#ffd21f" stroke-width="4" fill="none" stroke-linecap="round">${wires(0, 676)}${wires(940, 1600)}</g>
    <g transform="translate(1120 478)"><rect x="-26" y="0" width="52" height="38" rx="4" fill="#ffc91f"/><path d="M4 5L-9 21h8l-4 13L10 16H1z" fill="#12204a"/></g>
    <g class="pedestrian"><path d="M560 466h54v92h-54z" fill="#17306e"/><path class="ped-door" d="M564 470h46v88h-46z" fill="#2b62dd"/><circle cx="602" cy="516" r="3" fill="#fff"/><rect x="622" y="492" width="16" height="24" rx="3" fill="#12204a"/><circle class="led" cx="630" cy="499" r="3.4" fill="#ff5a4d"/><path d="M626 506h8M626 511h8" stroke="#9db4e8" stroke-width="2"/></g>
    <g class="intercom"><rect x="684" y="478" width="17" height="30" rx="3" fill="#12204a"/><rect class="screen" x="687" y="482" width="11" height="10" fill="#7fb0ff"/><circle cx="692.500" cy="501" r="2.600" fill="#fff"/></g>
    <path d="M0 558h1600v62H0z" fill="#26365f"/><path d="M0 558h1600v6H0z" fill="#8a97b8"/><path d="M10 594H1600" stroke="#f3f6fd" stroke-width="4" stroke-dasharray="46 40" opacity=".7"/>
  </g>
  <g aria-hidden="true" class="cam">
    <path d="M1036 558V318" stroke="#12204a" stroke-width="9" stroke-linecap="round"/><path d="M1036 334h-14" stroke="#12204a" stroke-width="8"/>
    <g class="cam-head">
      <path class="cam-light" fill="url(#beam)" d="M962 326L560 420 700 610z"/>
      <path d="M966 310l58-10a6 6 0 0 1 7 5l4 22a6 6 0 0 1-5 7l-58 10z" fill="#fff"/><path d="M970 332l64-11 1 6a6 6 0 0 1-5 7l-58 10z" fill="#c9d5ef"/>
      <path d="M952 305l74-13 2 9-74 13z" fill="#e9effc"/><ellipse cx="968" cy="327" rx="8" ry="17" transform="rotate(-10 968 327)" fill="#12204a"/><ellipse cx="966" cy="327" rx="4" ry="9" transform="rotate(-10 966 327)" fill="#4d8dff"/><circle class="rec" cx="1020" cy="312" r="3.500" fill="#ff4b3e"/>
    </g>
  </g>
  <g aria-hidden="true" class="truck"><g transform="translate(0 4)">
    <path d="M-86 586v-22h64l14-27h44l20 27 30 5q8 2 8 10v7z" fill="#fff"/><path d="M-86 576H94v10H-86z" fill="#c9d5ef"/><path d="M-2 543h16v20h-27zM20 543h13l14 20H20z" fill="#12204a"/><rect x="88" y="570" width="7" height="7" fill="#ffd21f"/><rect x="-87" y="568" width="5" height="9" fill="#ff5a4d"/>
    <g fill="#0d1735"><circle cx="-48" cy="588" r="14"/><circle cx="56" cy="588" r="14"/></g><g fill="#c9d5ef"><circle cx="-48" cy="588" r="6"/><circle cx="56" cy="588" r="6"/></g></g>
  </g>
  ${spot('access', 'access_control.html', 590, 490, 'Access control')}
  ${spot('intercom', 'video_audio_intercom.html', 692, 462, 'Intercom')}
  ${spot('gate', 'gate_automation.html', 806, 508, 'Gate automation')}
  ${spot('starlink', 'starlink.html', 888, 214, 'Starlink')}
  ${spot('cctv', 'cctv.html', 1000, 318, 'CCTV')}
  ${spot('fence', 'electric_fence.html', 1075, 426, 'Electric fence')}
  ${spot('vehicle', 'vehicle_tracking.html', 800, 578, 'Vehicle tracking')}
</svg>`;
