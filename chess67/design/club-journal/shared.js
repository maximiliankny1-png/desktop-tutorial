const icons = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/><path d="M9 21v-6h6v6"/>',
  play:'<path d="M8 5v14l11-7z"/>',
  learn:'<path d="M3 5.5C6 4 9 4.5 12 6v14c-3-1.5-6-2-9-.5z"/><path d="M21 5.5C18 4 15 4.5 12 6v14c3-1.5 6-2 9-.5z"/>',
  puzzle:'<path d="M9 3h6v4h4v6h-4v4H9v-4H5V7h4z"/><path d="M12 17v4"/>',
  review:'<path d="M4 19V5M4 19h17"/><path d="m7 15 4-5 3 2 5-7"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4L7.5 15a8 8 0 0 1 0-1.9L6.1 12l1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.9Z" transform="translate(-1 -1)"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  flame:'<path d="M12 22c4 0 7-3 7-7 0-3-2-5-4-8 0 3-2 4-2 4 0-4-2-7-5-9 1 5-3 8-3 13 0 4 3 7 7 7Z"/><path d="M12 22c-2 0-3-2-3-4s2-3 3-5c0 2 3 3 3 5s-1 4-3 4Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
  back:'<path d="m15 18-6-6 6-6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 17v4h16v-4"/>',
  rotate:'<path d="M3 12a9 9 0 0 1 15-6l2 2"/><path d="M20 3v5h-5M21 12a9 9 0 0 1-15 6l-2-2"/><path d="M4 21v-5h5"/>',
  expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  bulb:'<path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.7c.5.4 1 1.1 1 1.8h6c0-.7.5-1.4 1-1.8A7 7 0 0 0 12 2Z"/>',
  crown:'<path d="m3 7 4 3 5-6 5 6 4-3-2 12H5z"/><path d="M5 22h14"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  chess:'<path d="M9 4a3 3 0 0 1 6 0c0 1-.5 1.7-1 2.2l2 3.8 2 9H6l2-9 2-3.8C9.5 5.7 9 5 9 4Z"/><path d="M6 22h12M7.5 15h9"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 16v5h16v-5"/>',
  flag:'<path d="M5 21V4m0 1h13l-2 4 2 4H5"/>',
  handshake:'<path d="m4 10 4-4 4 2 4-2 4 4-3 7-5-3-5 3z"/><path d="m8 6-3 1-3 4 3 4 3-2m8-7 3 1 3 4-3 4-3-2M9 13l3 2 3-2"/>',
  volume:'<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M17 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  trophy:'<path d="M8 21h8m-4-4v4m-7-18h14v5a7 7 0 0 1-14 0zM5 6H2v2a4 4 0 0 0 4 4m13-6h3v2a4 4 0 0 1-4 4"/>',
};
document.querySelectorAll('[data-icon]').forEach(node => {
  const name = node.dataset.icon;
  node.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.chess}</svg>`;
});

const query = new URLSearchParams(location.search);
const initialTheme = query.get('theme') || localStorage.getItem('chess67-theme') || 'light';
if (query.has('preview')) document.documentElement.dataset.preview = 'true';
function setTheme(theme) {
  const resolvedTheme = theme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
  document.documentElement.dataset.theme = resolvedTheme;
  localStorage.setItem('chess67-theme', theme);
  const name = resolvedTheme === 'dark' ? 'sun' : 'moon';
  document.querySelectorAll('[data-theme-toggle] [data-icon]').forEach(icon => {
    icon.dataset.icon = name;
    icon.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  });
  document.querySelectorAll('[data-theme-select]').forEach(select => { select.value = theme; });
}
setTheme(initialTheme);
document.querySelectorAll('[data-theme-toggle]').forEach(button => button.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
}));
document.querySelectorAll('[data-theme-select]').forEach(select => select.addEventListener('change', () => setTheme(select.value)));
document.querySelectorAll('[data-action="no-op"]').forEach(button => button.addEventListener('click', e => e.preventDefault()));
