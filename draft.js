// Draft Builder: a tiebreaker and eight picks, each with a searchable drop-down of every course (racetrack, distance and surface).
const DRAFT_COURSES = TOPICS.flatMap(t => COURSES[t.id].map(c => ({
  id: courseId(t.id, c),
  title: t.title + ' ' + courseName(c),
  short: t.title + '\u00a0' + c.metres + '\u00a0m', // no line breaks inside the name
  stats: c.stats,
  flat: c.flat,
  track: t.id, metres: c.metres, surface: c.surface, ring: ringName(c),
  words: [t.title, c.metres + 'm', 'm', c.surface, ...(c.ring?.split('-') ?? [])].map(w => w.toLowerCase()),
})));
const DRAFT_LIST = DRAFT_COURSES.toSorted((a, b) => a.track.localeCompare(b.track)); // the drop-down: racetracks A to Z, each with its turf and then its dirt courses
const draftCourse = id => DRAFT_COURSES.find(c => c.id === id);
const DRAFT_NAMES = ['Tiebreaker', 'Pick #1', 'Pick #2', 'Pick #3', 'Pick #4', 'Pick #5', 'Pick #6', 'Pick #7', 'Pick #8'];
const DRAFT_BOXES = DRAFT_NAMES.length;
const canBan = i => i > 0; // the tiebreaker can't be banned
let draftPicks = Array(DRAFT_BOXES).fill(null); // the course id in each box, or null
let draftBans = Array(DRAFT_BOXES).fill(false); // whether each box's course is banned

// The draft is saved in the browser after every change, so it's still there after a reload.
function saveDraft() {
  try { localStorage.setItem('draft', JSON.stringify({ picks: draftPicks, bans: draftBans })); } catch { /* storage is blocked: the draft lasts until the page closes */ }
}
// Brings back the last draft, unless one is already on screen. Courses that no longer exist come back empty.
function loadDraft() {
  if (draftPicks.some(Boolean)) return;
  try {
    const saved = JSON.parse(localStorage.getItem('draft'));
    if (!Array.isArray(saved?.picks)) return;
    draftPicks = draftPicks.map((_, i) => draftCourse(saved.picks[i])?.id ?? null);
    draftBans = draftPicks.map((id, i) => Boolean(id && canBan(i) && saved.bans?.[i]));
  } catch { /* nothing saved, or it can't be read */ }
}

// Clear all empties every box, then turns into Undo until something is picked. before: the draft that was just cleared, if any.
function setUpClear(view, before) {
  const button = view.querySelector('.tools button');
  if (before) { button.textContent = 'Undo'; view.querySelector('.tools output').textContent = 'Draft cleared'; }
  button.disabled = !before && !draftPicks.some(Boolean);
  button.addEventListener('click', () => {
    const undo = button.textContent === 'Undo';
    const old = undo ? null : [draftPicks, draftBans];
    [draftPicks, draftBans] = undo ? before : [Array(DRAFT_BOXES).fill(null), Array(DRAFT_BOXES).fill(false)];
    saveDraft();
    drawDraft(view, old);
    view.querySelector('.tools button').focus();
  });
}

function drawDraft(view, cleared = null) {
  if (!cleared) loadDraft();
  view.innerHTML = `<div class="tools"><h1>Draft Builder</h1><button type="button">Clear all</button><output></output></div>
    <div class="draft"><div class="picks">${DRAFT_NAMES.map((name, i) => `<section class="pick${canBan(i) ? '' : ' tiebreaker'}">
    <label for="pick${i}">${name}</label>
    <div class="combo">
      <input id="pick${i}" type="text" role="combobox" autocomplete="off" placeholder="Try “Tokyo 1600”" aria-expanded="false" aria-autocomplete="list" aria-controls="options${i}">
      <ul id="options${i}" role="listbox" aria-label="Courses" hidden></ul>
      <button type="button" class="hint">?</button>
    </div>
    <div class="picked"></div></section>`).join('')}</div>
    <section class="overlap skills" aria-live="polite"></section></div>`;
  view.querySelectorAll('.pick').forEach(setUpBox);
  drawOverlap();
  setUpClear(view, cleared);
}

// Runs after every change: saves the draft and brings the button and the list on the right up to date.
function draftChanged() {
  saveDraft();
  const button = document.querySelector('.tools button');
  if (draftPicks.some(Boolean)) { // there is a draft to clear, and nothing to undo any more
    button.disabled = false;
    button.textContent = 'Clear all';
    document.querySelector('.tools output').textContent = '';
  } else if (button.textContent !== 'Undo') button.disabled = true;
  drawOverlap();
}

// The "?" in a box, which shows the flat map of its course, and the line under it. A banned box gets a red overlay and is locked until it is unbanned.
function showPick(box, i) {
  const course = draftCourse(draftPicks[i]), banned = draftBans[i];
  box.classList.toggle('banned', banned);
  box.querySelector('input').disabled = banned;
  const map = box.querySelector('.hint');
  map.hidden = !course;
  map.dataset.course = course?.id ?? '';
  map.setAttribute('aria-label', `Flat map of ${course?.title}`);
  box.querySelector('.picked').innerHTML = course
    ? `<span class="stat">${banned ? 'Banned' : course.stats ? 'Threshold: ' + statNames(course.stats) : 'No threshold'}</span><a href="#${course.id}">Open</a>` +
      `<button type="button" class="clear"${banned ? ' disabled' : ''}>Clear</button>${canBan(i) ? `<button type="button" class="ban">${banned ? 'Unban' : 'Ban'}</button>` : ''}`
    : '';
}

function setUpBox(box, i) {
  const input = box.querySelector('input');
  const menu = box.querySelector('ul');
  const title = () => draftCourse(draftPicks[i])?.title ?? '';
  let found = [];
  let active = -1; // which option the arrow keys are on

  function open(query) {
    const q = query.trim().toLowerCase();
    // Every typed word must start a word of the name, so "tokyo 1600", "1600 dirt" and "kyoto outer" all work.
    found = DRAFT_LIST.filter(c => q.split(/\s+/).every(word => c.words.some(w => w.startsWith(word))));
    active = q && found.length ? 0 : -1;
    menu.innerHTML = found.length
      ? found.map((c, n) => `<li role="option" id="options${i}-${n}" aria-selected="${c.id === draftPicks[i]}">${esc(c.title)}</li>`).join('')
      : '<li class="none">No courses match</li>';
    menu.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    mark();
  }
  function close() {
    menu.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    input.value = title(); // unfinished typing goes back to the current choice
  }
  function mark() {
    [...menu.children].forEach((li, n) => li.classList.toggle('active', n === active));
    if (active < 0) return input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-activedescendant', `options${i}-${active}`);
    menu.children[active].scrollIntoView({ block: 'nearest' });
  }
  function choose(n) {
    if (!found[n]) return;
    pick(found[n].id);
    close();
  }
  function pick(id) { // null empties the box
    if (draftPicks[i] !== id) draftBans[i] = false; // a new course starts unbanned
    draftPicks[i] = id;
    showPick(box, i);
    draftChanged();
  }

  // The list opens on a click, on typing or with the arrow keys, never by itself.
  input.addEventListener('click', () => { if (menu.hidden) { input.select(); open(''); } });
  input.addEventListener('input', () => open(input.value));
  input.addEventListener('blur', close);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (menu.hidden) return open('');
      if (!found.length) return;
      active = e.key === 'ArrowDown' ? (active + 1) % found.length : (active <= 0 ? found.length : active) - 1;
      mark();
    } else if (e.key === 'Enter' && !menu.hidden) { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') close();
  });
  menu.addEventListener('mousedown', e => { // before blur, so the click isn't lost
    e.preventDefault();
    const li = e.target.closest('[role=option]');
    if (li) choose([...menu.children].indexOf(li));
  });

  box.querySelector('.picked').addEventListener('click', e => {
    if (e.target.matches('.clear')) { pick(null); input.value = ''; }
    if (!e.target.matches('.ban')) return;
    draftBans[i] = !draftBans[i];
    showPick(box, i);
    box.querySelector('.ban').focus();
    draftChanged();
  });

  input.value = title();
  showPick(box, i);
}

// The skills one course has, by name. inherited / own say how it works there, and triggers is only for Festive Miracle.
function courseSkills(id) {
  const found = {};
  for (const entry of COURSE_SKILLS[id]) {
    const skill = skillFor(entry);
    const own = entry.startsWith('own:');
    const s = found[skill.name] ??= { skill, triggers: { inherited: [], own: [] } };
    s[own ? 'own' : 'inherited'] = true;
    if (skill.delayed && !skill.or) s.late = true;
    for (const need of [skill, skill.or]) {
      const trigger = /Triple 7s|U=ma2/.exec(need?.needs ?? '')?.[0];
      if (trigger) for (const kind of own ? ['own'] : ['inherited', 'own']) s.triggers[kind].push(trigger);
    }
  }
  return found;
}

// Short names of courses, such as "Tokyo 2400 m, Hanshin 2000 m".
const shortNames = courses => courses.map(c => c.short).join(', ');

// One table row for a skill on several courses. kind is 'inherited' or 'own'.
function sharedRow(name, courses, kind) {
  const on = courses.filter(c => c.skills[name]);
  const first = on[0].skills[name].skill;
  const row = { ...first, or: undefined, accel: kind === 'own' ? first.ownAccel : first.accel };
  if (!first.delayed || on.some(c => c.skills[name].late !== true)) {
    const late = on.filter(c => c.skills[name].late);
    row.delayed = late.length > 0;
    if (late.length < on.length) row.delayedOn = shortNames(late);
  }
  if (name === SKILLS.festive.name) {
    // Its trigger depends on the course: show the ones that work on all of them, or else which works where.
    const works = t => on.filter(c => c.skills[name].triggers[kind].includes(t));
    const lines = [['Triple 7s', SKILLS.festive], ['U=ma2', SKILLS.festiveMa2]].map(([t, s]) => ({ from: s.from, toRate: s.toRate, t, on: works(t) }));
    const all = lines.filter(l => l.on.length === on.length);
    const [a, b] = (all.length ? all : lines.filter(l => l.on.length))
      .map(l => ({ ...l, needs: l.t + (all.length ? ' as trigger' : ' on ' + shortNames(l.on)) }));
    Object.assign(row, { from: a.from, toRate: a.toRate, needs: a.needs, or: b && { ...b, needs: (all.length ? 'or ' : '') + b.needs } });
  }
  if (on.length < courses.length) row.courses = shortNames(on);
  return row;
}

// The list on the right: the acceleration skills of the chosen course, or the ones that several chosen courses share. Banned picks and repeats don't count.
function drawOverlap() {
  const box = document.querySelector('.overlap');
  const ids = [...new Set(draftPicks.filter((id, i) => id && !draftBans[i]))];
  const chosen = ids.map(draftCourse);
  // Leave the surface out of the short name, unless two chosen courses would then look the same.
  const courses = chosen.map(c => ({ title: c.title, short: chosen.filter(o => o.short === c.short).length > 1 ? c.title : c.short, skills: courseSkills(c.id) }));
  if (!courses.length) {
    box.innerHTML = '<h2>Acceleration inherits</h2><p>Pick a course to see its acceleration inherits, or add more to see which ones they share.</p>';
    return;
  }
  const every = courses.length === 1 ? 'this course' : courses.length === 2 ? 'both courses' : `all ${courses.length} courses`;
  const names = [...new Set(courses.flatMap(c => Object.keys(c.skills)))];
  const count = (name, kind) => courses.filter(c => c.skills[name]?.[kind]).length;
  const triggers = (name, kind) => ['Triple 7s', 'U=ma2'].filter(t => courses.every(c => c.skills[name].triggers[kind].includes(t))).length;
  const rows = (list, kind) => list.map(n => sharedRow(n, courses, kind));
  const all = names.filter(n => count(n, 'inherited') === courses.length);
  // Where the inherited version works, the character's own does too, so own only needs either one on each course.
  const own = names.filter(n => courses.every(c => c.skills[n]) && (!all.includes(n) || triggers(n, 'own') > triggers(n, 'inherited')));
  const mode = MODES.find(m => m.name === 'Draft'); // drafts always have 10 runners
  const sorted = list => list.sort((a, b) => byPosition(a, b, mode.runners));
  const table = list => skillRows(list, true, [mode]);
  const groups = [ // title, the skills in it, and what to say if there are none
    [`On ${every}, inherited`, sorted(rows(all, 'inherited')), `No inherited skill works on ${every}.`],
    [`On ${every}, only as that character`, sorted(rows(own, 'own'))],
  ];
  const only = courses.map(c => ({ ...c, skills: Object.fromEntries(Object.entries(c.skills).filter(([, s]) => s.inherited)) }));
  for (let n = courses.length - 1; n > 1; n--) {
    groups.push([`On ${n} of the ${courses.length} courses`, sorted(names.filter(x => count(x, 'inherited') === n).map(x => sharedRow(x, only, 'inherited')))]);
  }
  const title = `${courses.length > 1 ? 'Shared acceleration' : 'Acceleration'} inherits`;
  box.innerHTML = `<h2>${title}</h2>
    ${groups.map(([name, list, none]) => list.length || none ? `<h3>${name} (${list.length})</h3>${list.length ? table(list) : `<p>${none}</p>`}` : '').join('\n    ')}`;
}
