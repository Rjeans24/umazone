// Light and dark mode. Starts with the saved choice, otherwise follows the viewer (data-theme) or the computer's setting.
// The choice has its own attribute, data-mode, because Claude's viewer can set data-theme to match the app.
{
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const mark = () => {
    const current = root.dataset.mode || root.dataset.theme || (system.matches ? 'dark' : 'light');
    document.querySelectorAll('.theme button').forEach(b => b.setAttribute('aria-pressed', b.value === current));
  };

  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.dataset.mode = saved;
  } catch { /* storage is blocked: the choice lasts until the page closes */ }

  // On the document, so it works however and whenever the page is loaded.
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.theme button');
    if (!b) return;
    root.dataset.mode = b.value;
    try { localStorage.setItem('theme', b.value); } catch { /* same as above */ }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();
  system.addEventListener('change', mark);
  new MutationObserver(mark).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-mode'] });
}
