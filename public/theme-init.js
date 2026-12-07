// Applies the saved (or system) theme before React renders, so there is no light/dark flash.
// Kept as a file (not inline) so the site can use a strict Content-Security-Policy.
try {
  var t = localStorage.getItem('odd-theme');
  if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
} catch (e) { /* storage unavailable */ }
