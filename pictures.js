// The line drawings on the main menu: real course shapes, with the part from the spurt start to the finish in gold.
// rest: finish to spurt start. spurt: spurt start to finish. chute: a start outside the loop. box: x, y, width, height. from: where the spurt starts.
const SHAPES = {
  tokyo2400: { rest: 'M673 387C745 384 783 340 783 285C783 205 722 150 645 150L343 153C285 153 250 205 241 268', spurt: 'M241 268C232 340 262 400 330 400L673 387', box: [236, 150, 547, 250], from: [241, 268] },
  nakayama2500: { rest: 'M1331 421L1276 421C1212 420 1168 360 1168 300C1168 240 1225 200 1300 200L1519 200', spurt: 'M1519 200L1545 200C1620 202 1670 255 1670 315C1670 375 1625 420 1560 421L1331 421', chute: 'M1565 165L1625 226', box: [1168, 165, 502, 256], from: [1519, 200] },
  kyoto3000: { rest: 'M388 961L340 952C285 945 254 905 254 855C256 805 295 765 350 764L614 760', spurt: 'M614 760L685 759C745 760 775 805 776 870C775 930 755 1000 690 1006C660 1008 640 1002 610 996L388 961', box: [254, 759, 522, 248], from: [614, 760] },
  hanshin2200: { rest: 'M1264 984L1250 980C1205 965 1180 920 1180 875C1182 820 1225 786 1282 785L1540 776C1610 775 1645 825 1658 877', spurt: 'M1658 877C1668 935 1670 985 1640 1027C1612 1065 1570 1072 1528 1062L1264 984', chute: 'M1628 1098L1528 1064', box: [1180, 776, 488, 322], from: [1658, 877] },
};

// One course, centred on cx, cy and fitted into w by h. line and gold are the line widths; hidden draws the spurt as dots.
function courseLine(name, { cx, cy, w, h, line, gold, hidden = false }) {
  const s = SHAPES[name], [x, y, bw, bh] = s.box, k = Math.min(w / bw, h / bh);
  const dot = s.from.map((v, i) => i ? cy + (v - y - bh / 2) * k : cx + (v - x - bw / 2) * k);
  return `<g transform="translate(${cx - (x + bw / 2) * k} ${cy - (y + bh / 2) * k}) scale(${k})">
    <path class="rest" d="${s.rest}${s.chute ?? ''}" stroke-width="${line / k}"/>
    <path class="spurt" d="${s.spurt}" stroke-width="${gold / k}"${hidden ? ` stroke-dasharray="${.1 / k} ${7.5 / k}"` : ''}/></g>` +
    (hidden ? '' : `<circle class="glow" cx="${dot[0]}" cy="${dot[1]}" r="${2.4 * gold - 1}"/><circle class="dot" cx="${dot[0]}" cy="${dot[1]}" r="${gold}"/>`);
}

// Each picture fills the top of its box, edge to edge, and fades out behind the title (see .drawers svg).
const menuPicture = body => `<svg viewBox="0 0 310 260" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${body}</svg>`;
const PICTURES = {
  // One course, with the double arrow where the spurt starts. It runs off the right edge of the box.
  'track-inherits': menuPicture(courseLine('tokyo2400', { cx: 188, cy: 112, w: 338, h: 160, line: 2.6, gold: 6 }) + '<path class="dot" d="M44 93L58 105L44 117ZM62 93L76 105L62 117Z"/>'),
  // A draft list: green rows with a check are picks, the red row with an X is a ban. The last row fades out.
  'draft-builder': menuPicture([['tokyo2400', 122, true], ['nakayama2500', 96, true], ['kyoto3000', 128, false], ['hanshin2200', 106, true], ['nakayama2500', 116, true]].map(([name, bar, pick], i) => {
    const y = 16 + i * 46, mid = y + 20;
    return `<g class="${pick ? 'pick' : 'ban'}"><rect class="row" x="14" y="${y}" width="282" height="40" rx="9"/>` +
      courseLine(name, { cx: 54, cy: mid, w: 58, h: 26, line: 1.5, gold: 2.6 }) +
      `<path class="bar" d="M102 ${mid}H${102 + bar}"/><rect class="box" x="258" y="${y + 7}" width="26" height="26" rx="6"/>
      <path class="mark" d="${pick ? `M264 ${mid}L269 ${mid + 6}L279 ${mid - 6.5}` : `M264.5 ${mid - 6.5}L277.5 ${mid + 6.5}M277.5 ${mid - 6.5}L264.5 ${mid + 6.5}`}"/></g>`;
  }).join('')),
  // A glossary page: a "?", the term and two lines of meaning in each row.
  glossary: menuPicture([[64, 142, 96], [46, 128, 112], [72, 146, 74], [54, 118, 130], [66, 140, 90]].map(([term, one, two], i) => {
    const mid = 36 + i * 46;
    return `<circle class="ask" cx="31" cy="${mid}" r="12"/><text class="ask" x="31" y="${mid + 5.5}">?</text><path class="term" d="M58 ${mid}h${term}"/>
      <path class="lines" d="M150 ${mid - 6}h${one - 8}M150 ${mid + 7}h${two}"/><path class="rule" d="M16 ${mid + 23}H294"/>`;
  }).join('')),
};
