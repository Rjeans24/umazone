// The Glossary page: groups of [term, meaning]. Keep each meaning to a sentence or two.
// Terms and facts follow GameTora's race mechanics handbook and skill condition viewer, in our own short sentences.
const GLOSSARY = [
  ['Skills', [
    ['Unique', 'A character’s own signature skill.'],
    ['Inherited', 'A unique passed on from a parent. It’s weaker and shorter than the original.'],
    ['Character-only', 'Works only when you run that character. The inherited version runs out too early.'],
    ['Delayed activation', 'Usually triggers 30 m or more after the Late-Race starts, but still helps.'],
    ['Wit check', 'A roll based on the Wit stat. Skills need to pass it to activate.'],
    ['Affinity', 'How well a character and her parents match. Higher affinity makes inheriting more likely.'],
  ]],
  ['Race', [
    ['Early-Race', 'The first 1/6 of the race. Opening Leg on the maps.'],
    ['Mid-Race', 'From 1/6 to 4/6 of the race. Middle Leg on the maps.'],
    ['Late-Race', 'From 4/6 of the race. Final Leg on the maps. This is where acceleration matters most.'],
    ['Last Spurt', 'The final 1/6 of the race.'],
    ['Spurt', 'A Target Speed bonus that starts with the Late-Race, if there’s enough HP to hold it to the finish.'],
    ['Position Keep', 'Pacing based on running style, from the start until about halfway through the Mid-Race.'],
    ['Final corner', 'The last corner. Many “final corner” skills can still activate on the straight after it.'],
    ['Final straight', 'The last straight of the course.'],
    ['HP', 'An uma’s remaining stamina, as a percentage in skill conditions.'],
  ]],
  ['Conditions', [
    ['Position', 'Your place in the race. 3–4 means 3rd or 4th.'],
    ['Trying to overtake', 'There’s an uma up to 20 m ahead that you could catch within 15 seconds.'],
    ['Blocked at the side', 'Another uma is blocking you on the left or right.'],
    ['Rushed (kakari)', 'A random state between the Early-Race and Mid-Race that uses 1.6x stamina. More Wit makes it rarer.'],
    ['Horse length (1L)', 'The game’s unit for gaps between umas, 2.5 m.'],
    ['Triple 7s', 'A recovery skill that activates with 777 m remaining. Festive Miracle can use it as its trigger.'],
    ['U=ma2', 'Agnes Tachyon’s unique, a recovery skill that activates on a corner in the second half. Festive Miracle can use it too.'],
  ]],
  ['Courses and modes', [
    ['Stat threshold', 'The course gives a Speed bonus if this stat is high. It grows past 300, 600 and 900.'],
    ['CM', 'Champions Meeting, with 9 umas.'],
    ['LoH', 'League of Heroes, with 12 umas.'],
    ['Draft', 'A match with 10 umas where courses are picked and banned.'],
  ]],
];

// Words in the skill tables get a small "?" beside them, which shows their meaning when pointed at, tapped or reached with the Tab key.
const HINT_WORDS = /blocked at the side|trying to overtake|rushed|Triple 7s|U=ma2|Delayed activation|\b\dL\b/gi;
const MEANINGS = Object.fromEntries(GLOSSARY.flatMap(([, terms]) => terms).map(([term, text]) => [term.toLowerCase(), text]));
MEANINGS.rushed = MEANINGS['rushed (kakari)'];

const meaning = word => MEANINGS[word.toLowerCase().replace(/^\dl$/, 'horse length (1l)')];
const hintMark = (word, text = meaning(word)) => `<button type="button" class="hint" data-text="${esc(text)}" aria-label="What “${esc(word)}” means">?</button>`;
// The last word and its "?" stay on one line.
const withHints = text => esc(text).replace(HINT_WORDS, word => word.replace(/\S+$/, last => `<span class="end">${last}${hintMark(word)}</span>`));

// One small box shows the meaning, above the "?", or below it when there is no room.
// In Draft Builder it shows the flat map of a course instead, beside the "?" so the other picks stay in view.
{
  const tip = document.createElement('div');
  tip.className = tip.id = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.append(tip);
  let on = null; // the "?" it belongs to
  let touched = false; // whether the last press was a finger

  const hide = () => {
    on?.removeAttribute('aria-describedby');
    on = null;
    tip.hidden = true;
  };
  const place = moved => {
    const w = on.getBoundingClientRect(), t = tip.getBoundingClientRect();
    const cover = document.querySelector('.bar.stuck')?.offsetHeight ?? 0; // don't slide under the course buttons
    if (moved && (w.bottom < cover || w.top > innerHeight)) return hide(); // the word went out of sight
    const beside = on.closest('.pick')?.getBoundingClientRect().right + 8;
    if (beside + t.width + 8 < document.documentElement.clientWidth) {
      tip.style.left = beside + 'px';
      tip.style.top = Math.max(8, Math.min(w.top + w.height / 2 - t.height / 2, innerHeight - t.height - 8)) + 'px';
      return;
    }
    tip.style.left = Math.max(8, Math.min(w.left + w.width / 2 - t.width / 2, document.documentElement.clientWidth - t.width - 8)) + 'px';
    tip.style.top = (w.top - t.height - 8 > cover ? w.top - t.height - 8 : w.bottom + 8) + 'px';
  };
  const show = e => {
    const mark = e.target.closest?.('.hint');
    if (mark && mark === on) return;
    if (!mark && !on) return;
    if (!mark && e.type === 'mouseover' && (touched || on.matches(':focus-visible'))) return; // after a tap or the Tab key, a still mouse doesn't close it
    hide();
    if (!mark) return;
    on = mark;
    mark.setAttribute('aria-describedby', 'tip');
    const course = draftCourse(mark.dataset.course);
    tip.classList.toggle('map', Boolean(course));
    if (course) tip.innerHTML = `<img src="images/${course.id}-flat.webp" width="${course.flat[0]}" height="${course.flat[1]}" alt="Flat map of ${esc(course.title)}">`;
    else tip.textContent = mark.dataset.text;
    tip.hidden = false;
    place();
  };

  document.addEventListener('pointerdown', e => { touched = e.pointerType === 'touch'; }, true);
  for (const type of ['mouseover', 'focusin', 'click']) document.addEventListener(type, show);
  document.addEventListener('focusout', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', () => { if (on) place(true); }, { passive: true }); // the box follows its "?"
  addEventListener('hashchange', hide);
}
