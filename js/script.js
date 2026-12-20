document.getElementById('year').textContent = new Date().getFullYear();

var pageViews = document.getElementById('busuanzi_value_site_pv');
if (location.origin === 'https://sikygu.github.io') {
  var counterScript = document.createElement('script');
  counterScript.async = true;
  counterScript.src = 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';
  document.head.appendChild(counterScript);
} else {
  var liveCounter = document.createElement('a');
  liveCounter.href = 'https://sikygu.github.io/#page-views';
  liveCounter.textContent = 'View on live site';
  pageViews.replaceChildren(liveCounter);
}

const search = document.querySelector('#paperSearch');
const filters = document.querySelector('.filters');
const groups = document.querySelectorAll('.paper-group');
const papers = document.querySelectorAll('.paper');
// Keep figure labels and interactive controls out of publication searches.
const paperText = new Map(Array.from(papers, paper => [paper, paper.textContent.toLowerCase()]));
const empty = document.querySelector('#empty');
const choices = Array.from(filters.querySelectorAll('button'));
const navigation = Array.from(document.querySelectorAll('#siteNav a'));
let activeGroup = 'all';

function updateList() {
  const query = search.value.trim().toLowerCase();
  for (const button of choices) {
    button.setAttribute('aria-pressed', button.dataset.show === activeGroup);
  }
  for (const paper of papers) {
    paper.hidden = !paperText.get(paper).includes(query);
  }
  let any = false;
  for (const group of groups) {
    const eligible = activeGroup === 'all' || activeGroup === group.dataset.group;
    group.hidden = !eligible || !group.querySelector('.paper:not([hidden])');
    if (!group.hidden) any = true;
  }
  empty.hidden = any;
  document.querySelector('.contributions').hidden = !any;
}

function resetList() {
  activeGroup = 'all';
  search.value = '';
  updateList();
}

filters.hidden = false;
search.addEventListener('input', updateList);
for (const button of choices) {
  button.addEventListener('click', () => {
    activeGroup = button.dataset.show;
    updateList();
  });
}
document.querySelector('#clear').addEventListener('click', () => {
  resetList();
  search.focus();
});

function revealCitation(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target?.classList.contains('paper')) return;
  if (target.closest('[hidden]')) resetList();
}

document.addEventListener('click', event => {
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor) revealCitation(anchor.hash);
});
window.addEventListener('hashchange', () => revealCitation(location.hash));
function markCurrent() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = bottom ? navigation.at(-1) : null;
  if (!current) {
    for (const link of navigation) {
      const section = document.getElementById(link.hash.slice(1));
      if (section.getBoundingClientRect().top <= 145) current = link;
    }
  }
  for (const link of navigation) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('scroll', markCurrent, { passive: true });
markCurrent();
