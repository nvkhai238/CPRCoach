// Reveal the page after 1.5 s even if app.js fails to load, so an emergency page is never blank.
setTimeout(() => document.documentElement.classList.add('ready'), 1500);
