const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const labels = { live: 'সার্ভারে চলছে', works: 'চলছে, ছবি নমুনা', design: 'শুধু নকশা' };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const all = [];
const nav = document.getElementById('nav'), main = document.getElementById('main');
main.textContent = '';

STEPS.forEach((step, i) => {
  const link = el('a', '', `${bn(i + 1)}. ${step.name}`);
  link.href = `#${step.id}`;
  nav.append(link);
  const section = el('section');
  section.id = step.id;
  section.append(el('h2', '', `ধাপ ${bn(i + 1)}: ${step.name}`), el('p', 'about', step.text));
  const grid = el('div', 'grid');
  for (const [file, name, text, state] of step.screens) {
    const at = all.push({ file, name, text, state }) - 1;
    const card = el('button', 'card');
    const img = el('img');
    Object.assign(img, { src: `screens/${file}.jpg`, alt: '', width: 540, height: 1200, loading: at < 6 ? 'eager' : 'lazy' });
    card.append(img, el('strong', '', name), el('span', 'what', text), el('b', state, labels[state]));
    card.addEventListener('click', () => show(at));
    grid.append(card);
  }
  section.append(grid);
  main.append(section);
});

const big = document.getElementById('big'), pic = big.querySelector('img'), cap = big.querySelector('figcaption');
let now = 0;
function show(at) {
  now = (at + all.length) % all.length;
  const s = all[now];
  pic.src = `screens/${s.file}.jpg`;
  pic.alt = s.name;
  cap.replaceChildren(el('strong', '', s.name), el('span', '', s.text), el('b', s.state, labels[s.state]), el('small', '', `${bn(now + 1)} / ${bn(all.length)}`));
  if (!big.open) big.showModal();
}
big.querySelector('.shut').onclick = () => big.close();
big.querySelector('.prev').onclick = () => show(now - 1);
big.querySelector('.next').onclick = () => show(now + 1);
big.addEventListener('click', (e) => { if (e.target === big) big.close(); });
big.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(now - 1); if (e.key === 'ArrowRight') show(now + 1); });

// The step on screen is marked in the bar.
const seen = new IntersectionObserver((list) => {
  for (const x of list) if (x.isIntersecting) for (const a of nav.children) {
    const on = a.hash === `#${x.target.id}`;
    a.classList.toggle('on', on);
    if (on) nav.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' });
  }
}, { rootMargin: '-25% 0px -70% 0px' });
document.querySelectorAll('section').forEach((s) => seen.observe(s));
