// Check by unique: choose a unique and see every course it works on. The Track Inherits page links here.
let lookupName = null; // the unique on screen

// Every listed unique, A to Z, with its lists of courses: { how: 'inherited' or 'own', trigger, courses }.
// Only Festive Miracle has a trigger. It gets a list for each one, because the trigger decides which courses work.
const LOOKUP = (() => {
  const all = {};
  for (const course of DRAFT_COURSES) {
    for (const entry of COURSE_SKILLS[course.id] ?? []) {
      const skill = skillFor(entry);
      const how = entry.startsWith('own:') ? 'own' : 'inherited';
      const e = all[skill.name] ??= { name: skill.name, skill, lists: [] };
      for (const part of [skill, skill.or]) {
        if (!part) continue;
        const trigger = /Triple 7s|U=ma2/.exec(part.needs ?? '')?.[0];
        const twin = trigger && how === 'own' && e.lists.find(l => l.how === 'inherited' && l.trigger === trigger);
        if (twin && twin.courses.some(c => c.id === course.id)) continue; // it already works inherited here
        let list = e.lists.find(l => l.how === how && l.trigger === trigger);
        if (!list) e.lists.push(list = { how, trigger, courses: [] });
        list.courses.push({ ...course, late: entry.endsWith(':late') || /delayed/.test(part.needs ?? '') });
      }
    }
  }
  const order = l => (l.how === 'own' ? 2 : 0) + (l.trigger === 'U=ma2' ? 1 : 0);
  for (const e of Object.values(all)) {
    e.lists.sort((a, b) => order(a) - order(b));
    if (e.name === SKILLS.festive.name) e.skill = SKILLS.festiveEither; // shows both triggers
    else e.skill = Object.values(SKILLS).find(s => s.name === e.name); // without "delayed" from a single course
  }
  return Object.values(all).sort((a, b) => a.name.localeCompare(b.name));
})();

function drawLookup(view, back) {
  view.innerHTML = `${back}<h1>Check by Unique</h1><div class="uniques" role="group" aria-label="Uniques">${LOOKUP.map(e =>
    `<button type="button" value="${esc(e.name)}"><b>${esc(e.name)}</b><small>${esc(e.skill.character)}</small></button>`).join('')}</div>
    <section class="found skills" aria-live="polite"></section>`;
  view.querySelector('.uniques').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    lookupName = button.value;
    showFound(view);
  });
  showFound(view);
}

function showFound(view) {
  view.querySelectorAll('.uniques button').forEach(b => b.setAttribute('aria-pressed', b.value === lookupName));
  const e = LOOKUP.find(x => x.name === lookupName);
  const box = view.querySelector('.found');
  if (!e) { box.innerHTML = '<p>Pick a unique to see which courses it works on.</p>'; return; }
  const course = c => { // such as "2400 m (Inner, delayed)"
    const notes = [c.ring, c.late && 'delayed'].filter(Boolean).join(', ');
    return `<span>${c.metres}\u00a0m${notes ? ` (${notes})` : ''}</span>`;
  };
  const table = courses => `<table><thead><tr><th>Racetrack</th><th>Turf</th><th>Dirt</th></tr></thead><tbody>${TOPICS.map(t => {
    const here = courses.filter(c => c.track === t.id);
    const cell = surface => here.filter(c => c.surface === surface).map(course).join(', ') || '–';
    return here.length ? `<tr><th scope="row">${esc(t.title)}</th><td>${cell('turf')}</td><td>${cell('dirt')}</td></tr>` : '';
  }).join('')}</tbody></table>`;
  // One "?" beside the title explains every "(delayed)" in the list.
  const text = meaning('Delayed activation');
  const delayedMark = '\u00a0' + hintMark('delayed', 'Delayed: ' + text[0].toLowerCase() + text.slice(1));
  const ownAccel = () => esc(e.skill.ownAccel.replace(/^(\S+)(?: \((.*)\))?$/, (_, n, more) => n + ' accel' + (more ? ', ' + more : '')));
  const title = l => (l.how === 'own' ? 'Only as that character' : 'Inherited') + (l.trigger ? ` with ${l.trigger}` : '') +
    `: works on ${l.courses.length} course${l.courses.length === 1 ? '' : 's'}` + (l.how === 'own' ? ` (${ownAccel()})` : '') + (l.courses.some(c => c.late) ? delayedMark : '');
  box.innerHTML = `${skillRows([e.skill])}
    <div class="lists">${e.lists.map(l => `<section><h2>${title(l)}</h2>${table(l.courses)}</section>`).join('')}</div>`;
}
