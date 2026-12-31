// All library content lives here.
// Every id becomes a link (#tokyo), so use only lowercase letters, digits and hyphens.

// The drawers on the main menu. Each one opens its own page. Track Inherits holds the racetrack list.
const DRAWERS = [
  { id: 'track-inherits', name: 'Track Inherits', note: 'Look up which acceleration uniques are worth inheriting for each course' },
  { id: 'draft-builder', name: 'Draft Builder', note: 'Set your picks and bans to see which acceleration uniques the courses share' },
  { id: 'glossary', name: 'Glossary', note: 'See what the skill, race and condition terms mean' },
];

// One line per track: id, name, location.
const TOPICS = [
  ['sapporo', 'Sapporo', 'Sapporo, Hokkaido'],
  ['hakodate', 'Hakodate', 'Hakodate, Hokkaido'],
  ['niigata', 'Niigata', 'Niigata, Niigata'],
  ['fukushima', 'Fukushima', 'Fukushima, Fukushima'],
  ['nakayama', 'Nakayama', 'Funabashi, Chiba'],
  ['tokyo', 'Tokyo', 'Fuchu, Tokyo'],
  ['chukyo', 'Chukyo', 'Toyoake, Aichi'],
  ['kyoto', 'Kyoto', 'Kyoto, Kyoto'],
  ['hanshin', 'Hanshin', 'Takarazuka, Hyogo'],
  ['kokura', 'Kokura', 'Kitakyushu, Fukuoka'],
  ['ooi', 'Ooi', 'Shinagawa, Tokyo'],
  ['kawasaki', 'Kawasaki', 'Kawasaki, Kanagawa'],
  ['funabashi', 'Funabashi', 'Funabashi, Chiba'],
  ['morioka', 'Morioka', 'Morioka, Iwate'],
].map(([id, title, place]) => ({ id, title, place }));

// Makes text safe to put into HTML.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
