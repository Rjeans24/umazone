// Counts visits to each page with GoatCounter (count.js, no cookies). The numbers are at https://rjeans.goatcounter.com.
// To leave your own visits out, open the site once with #toggle-goatcounter at the end of the address.
{
  const countPage = () => {
    const id = location.hash.slice(1);
    const heading = document.querySelector('#view h1')?.textContent ?? '';
    const page = heading === 'Page not found' ? { path: '/not-found', title: heading }
      : id && id !== 'home' ? { path: '/' + id, title: draftCourse(id)?.title ?? heading }
      : { path: '/', title: 'Home' };
    try { goatcounter.count(page); } catch { /* not counted, for example when storage is blocked */ }
  };
  // A page opened in a background tab counts once it is looked at.
  if (document.visibilityState === 'visible') countPage();
  else document.addEventListener('visibilitychange', countPage, { once: true });
  addEventListener('hashchange', countPage);
}
