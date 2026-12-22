// Fills the printable poster (poster.html) in the saved or requested language.
import { translator, languages } from './i18n.js';
import { handArt, padsArt } from './art.js';
const saved = (() => { try { return JSON.parse(localStorage.getItem('cpr.settings'))?.lang; } catch { return null; } })();
const lang = [new URLSearchParams(location.search).get('lang'), saved].find(l => languages.includes(l)) ?? 'vi';
const t = translator(lang);
document.documentElement.lang = lang;
for (const el of document.querySelectorAll('[data-i18n]')) el.innerHTML = t(el.dataset.i18n);
for (const el of document.querySelectorAll('[data-i18n-list]')) el.innerHTML = t(el.dataset.i18nList).map(s => `<li><span>${s}</span></li>`).join('');
document.getElementById('art-hands').innerHTML = handArt('adult', t('how.title'));
document.getElementById('art-pads').innerHTML = padsArt(t('aed.padsLabel'));
document.getElementById('print').onclick = () => print();
