// Pages: #home (the main menu), #track-inherits (the racetrack list), #by-unique (courses for one unique), #left-out (skills no course lists),
// #draft-builder, #glossary, #<track id> and #<course id>, such as #kyoto-2000-turf-inner.
{
  const view = document.getElementById('view');
  const LIST = DRAWERS[0]; // the drawer that holds the racetrack list
  let shown = null; // id of the track page on screen

  const route = () => (location.hash.slice(1) || 'home').replace(/^draft-checker$/, 'draft-builder').replace(/^(acceleration-checker|inherits-by-track)$/, 'track-inherits'); // the old links still work
  const listLink = `<a class="back" href="#${LIST.id}">← Racetrack List</a>`;
  const outLink = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const GAMETORA = 'https://gametora.com/umamusume/';
  const SKILL_SOURCE = `<p class="source">Skill data: ${outLink(GAMETORA + 'skills', 'GameTora')}</p>`;
  const FLAT_CREDIT = outLink('https://alpha123.github.io/uma-tools/umalator-global/', 'Umalator by alpha123') +
    ` (hill data fix by ${outLink('https://github.com/mikumifa/uma-tools', 'mikumifa')})`;

  function drawMenu() {
    view.innerHTML = `<h1>UmaZone</h1><p class="intro">Check acceleration inherits for all ${DRAFT_COURSES.length} Uma Musume courses, and compare them for your draft.</p><nav class="drawers" aria-label="Main menu">${DRAWERS.map(d =>
      `<a href="#${d.id}">${PICTURES[d.id]}<b>${esc(d.name)}</b><span>${esc(d.note)}</span></a>`).join('')}</nav>`;
  }

  // The tabs at the top of every page but the main menu. Track pages belong to the racetrack list's tab.
  function drawTabs(current) {
    document.getElementById('tabs').innerHTML = DRAWERS.map(d =>
      `<a href="#${d.id}"${d.id === current ? ' aria-current="page"' : ''}>${esc(d.name)}</a>`).join('');
  }

  function drawBrowse() {
    view.innerHTML = `<div class="title"><h1>${esc(LIST.name)}</h1><p>Don’t know which track to check? <a href="#by-unique">Check by unique instead</a>.</p></div><section class="browse"><h2>Racetrack List</h2><ul class="list">` +
      TOPICS.toSorted((a, b) => a.title.localeCompare(b.title)).map(t => `<li><a href="#${t.id}"><b>${esc(t.title)}</b><small>${esc(t.place)}</small></a></li>`).join('') + `</ul></section>`;
  }

  // Which acceleration uniques no course lists, and why. The line at the bottom of every page links here.
  function drawLeftOut() {
    view.innerHTML = `<article class="leftout">${listLink}
      <h1>Skills we left out</h1>
      <p>These ${LEFT_OUT.length} acceleration uniques can be inherited, but aren’t on any course. Accel is the inherited value.</p>
      <table><thead><tr><th>Skill</th><th>Accel</th>${MODES.map(m => `<th>${m.name} (${m.runners})</th>`).join('')}<th>Other conditions</th><th>Why we left it out</th></tr></thead><tbody>${LEFT_OUT.map(s =>
        `<tr><th scope="row">${esc(s.name)}<small>${esc(s.character)}</small></th><td>${esc(s.accel)}</td>${MODES.map(m => `<td>${positions(s, m.runners)}${s.or ? `<br>${positions(s.or, m.runners)}` : ''}</td>`).join('')}<td>${esc(s.needs)}</td><td><b>${esc(s.why)}</b>${esc(s.text)}</td></tr>`).join('')}</tbody></table>
      <p>If another skill is missing from a course, it usually doesn’t trigger there, comes too early or too late to help, or is covered by an easier skill.</p>
      ${SKILL_SOURCE}</article>`;
  }

  // What the words on this site mean.
  function drawGlossary() {
    view.innerHTML = `<h1>Glossary</h1><div class="glossary">${GLOSSARY.map(([title, terms]) =>
      `<section><h2>${esc(title)}</h2><dl>${terms.map(([term, text]) => `<div><dt>${esc(term)}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl></section>`).join('')}</div>
      <p class="source">Terms from GameTora: ${outLink(GAMETORA + 'race-mechanics', 'Race Mechanics Handbook')}, ${outLink(GAMETORA + 'skill-condition-viewer', 'Skill Condition Viewer')}</p>`;
  }

  // A track page shows one course at a time. The course buttons stay at the top of the screen while the page scrolls.
  function drawTrack(t) {
    const courses = COURSES[t.id];
    const twice = c => courses.filter(x => x.metres === c.metres && x.surface === c.surface).length > 1; // only these need the ring on the button
    const group = surface => {
      const links = courses.filter(c => c.surface === surface).map(c =>
        `<li><a href="#${courseId(t.id, c)}" aria-label="${courseName(c)}">${c.metres}${twice(c) ? ` <small>${ringName(c)}</small>` : ''}</a></li>`).join('');
      return links && `<div><b>${surface === 'turf' ? 'Turf' : 'Dirt'}</b><ul>${links}</ul></div>`;
    };
    view.innerHTML = `<article class="courses">
      ${listLink}
      <h1>${esc(t.title)} Racetrack</h1>
      <p class="lead">The ${esc(t.title)} racetrack has ${courses.length} possible courses.</p>
      <nav class="bar${courses.filter(c => c.surface === 'turf').length > 10 ? ' tight' : ''}" aria-label="Courses">${group('turf')}${group('dirt')}</nav>
      <section></section></article>`;
    const bar = view.querySelector('.bar');
    // The button of the course on screen links to the page already open, so it only scrolls.
    bar.addEventListener('click', e => { if (e.target.closest('a')?.hash === location.hash) toCourseTop(); });
    // Pointing at a button starts loading that course's images.
    bar.addEventListener('pointerover', e => {
      const id = e.target.closest('a')?.hash.slice(1);
      if (id) for (const end of ['', '-flat']) new Image().src = `images/${id}${end}.webp`;
    });
  }

  // Shows the course the link names, or the track's first one.
  function showCourse(t, r) {
    const c = COURSES[t.id].find(x => courseId(t.id, x) === r) ?? COURSES[t.id][0];
    const id = courseId(t.id, c), label = `${esc(t.title)} ${courseName(c)} course map`;
    const picture = (end, [w, h], alt, credit) =>
      `<figure><img src="images/${id}${end}.webp" width="${w}" height="${h}" alt="${alt}"><figcaption>Image Source: ${credit}</figcaption></figure>`;
    const section = view.querySelector('.courses section');
    section.dataset.course = id;
    section.innerHTML = `<h2>${courseName(c)}${c.stats ? ` <span class="stats">Stat threshold: ${statNames(c.stats)}</span>` : ''}</h2>
      <div class="pair">${picture('', c.map, label, outLink(GAMETORA + 'racetracks/' + t.id, 'GameTora'))}${picture('-flat', c.flat, label + ', flat version', FLAT_CREDIT)}</div>
      ${skillTables(id)}
      <button type="button" class="top">Back to top</button>`;
    section.querySelector('.top').addEventListener('click', () => scrollTo(0, 0));
    view.querySelectorAll('.bar a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }

  // Back up to where the course starts, right under the buttons. Never scrolls down.
  function toCourseTop() {
    const top = view.querySelector('.courses section').getBoundingClientRect().top + scrollY - view.querySelector('.bar').offsetHeight;
    scrollTo(0, Math.min(scrollY, top));
  }

  // Acceleration skills for one course, with the places each mode allows.
  function skillTables(id) {
    const all = COURSE_SKILLS[id].map(entry => ({ ...skillFor(entry), own: entry.startsWith('own:') }));
    const inherited = all.filter(s => !s.own).sort((a, b) => byPosition(a, b));
    const own = all.filter(s => s.own).map(s => ({ ...s, accel: s.ownAccel })).sort((a, b) => byPosition(a, b));
    return `<div class="skills"><h3>Inherited acceleration skills (${inherited.length})</h3>
      ${skillRows(inherited)}
      ${own.length ? `<h3>Works only as that character, not inherited</h3><p>The character’s own unique lasts longer, so it carries over into the late race. The inherited version runs out too early.</p>${skillRows(own)}` : ''}
      ${SKILL_SOURCE}</div>`;
  }

  const PAGES = { home: drawMenu, 'by-unique': () => drawLookup(view, listLink), 'left-out': drawLeftOut, glossary: drawGlossary,
    [LIST.id]: drawBrowse, 'draft-builder': () => drawDraft(view) };
  const STYLES = { home: 'menu', 'left-out': 'leftout', 'draft-builder': 'draft' }; // pages with their own look

  function render() {
    const r = route();
    const track = TOPICS.find(t => t.id === r || COURSES[t.id].some(c => courseId(t.id, c) === r));
    if (track && shown === track.id && r !== track.id) { // another course of the track already open: swap the course, keep the page
      showCourse(track, r);
      return toCourseTop();
    }
    shown = track?.id ?? null;
    drawTabs(track || r === 'by-unique' ? LIST.id : r);
    document.body.dataset.page = STYLES[r] ?? 'page';
    if (track) { drawTrack(track); showCourse(track, r); }
    else if (Object.hasOwn(PAGES, r)) PAGES[r]();
    else view.innerHTML = `<h1>Page not found</h1><p>No page has this link. <a href="#home">Go to the main menu</a></p>`;
    scrollTo(0, 0);
  }

  addEventListener('hashchange', () => {
    const before = shown;
    render();
    if (!shown || shown !== before) view.focus({ preventScroll: true });
  });

  // The course buttons become a full-width strip once they reach the top of the screen.
  addEventListener('scroll', () => {
    if (!shown) return;
    const bar = view.querySelector('.bar');
    bar.classList.toggle('stuck', bar.getBoundingClientRect().top <= 0);
  }, { passive: true });

  // The changelog under the disclaimer. It closes when another page opens.
  const changelog = document.querySelector('.changelog');
  changelog.querySelector('div').innerHTML = CHANGELOG.map(([date, changes]) =>
    `<h2>${esc(date)}</h2><ul>${changes.map(text => `<li>${esc(text)}</li>`).join('')}</ul>`).join('');
  changelog.addEventListener('toggle', () => { if (changelog.open) changelog.parentElement.scrollIntoView({ block: 'nearest' }); });
  addEventListener('hashchange', () => { changelog.open = false; });

  render();
}
