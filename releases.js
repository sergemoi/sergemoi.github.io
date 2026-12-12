// releases.js - render releases.json (What's New page) as cards on the shared design system.
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function changeHTML(r) {
    if (r.changes && Array.isArray(r.changes) && r.changes.length)
      return '<ul>' + r.changes.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>';
    if (r.description)
      return r.description.split(/\n+/).filter(Boolean).map(p => '<p>' + esc(p) + '</p>').join('');
    return '';
  }

  function render(data) {
    const box = document.getElementById('releases-container');
    if (!data || !Array.isArray(data.releases)) return showError();
    box.innerHTML = data.releases.map(r =>
      '<article class="card release"><h2>Version <span class="ver">' + esc(r.version) + '</span></h2>' + changeHTML(r) + '</article>'
    ).join('');
  }

  function showError() {
    const box = document.getElementById('releases-container');
    if (box) box.innerHTML = '<div class="card release"><p>Failed to load releases. Please check your connection and try refreshing the page.</p></div>';
  }

  function load() {
    fetch('releases.json')
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(render)
      .catch(e => { console.error('Releases:', e); showError(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
