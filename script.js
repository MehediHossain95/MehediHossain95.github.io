const button = document.querySelector('#theme');
const root = document.documentElement;
const preference = window.matchMedia('(prefers-color-scheme: dark)');

function updateTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  button.setAttribute('aria-pressed', String(dark));
}

let saved;
try {
  saved = localStorage.getItem('theme');
} catch {
  // System preferences also work when storage is disabled.
}
updateTheme(saved ? saved === 'dark' : preference.matches);
button.hidden = false;
button.addEventListener('click', () => {
  updateTheme(root.dataset.theme !== 'dark');
  saved = root.dataset.theme;
  try {
    localStorage.setItem('theme', saved);
  } catch {
    // Keep the choice for this page only.
  }
});
preference.addEventListener('change', event => {
  if (!saved) updateTheme(event.matches);
});
