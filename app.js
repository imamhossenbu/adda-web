const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const labels = { live: 'সার্ভারে চলছে', works: 'চলছে, ছবি নমুনা', design: 'শুধু নকশা' };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const all = [];
const names = Object.fromEntries(STEPS.flatMap((s) => s.screens.map((x) => [x[0], x[1]])));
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
    const to = [...new Set((LINKS[file] ?? []).filter((l) => Array.isArray(l) && !l[0].startsWith('ফিরে')).map((l) => names[l[1]]))].slice(0, 3);
    if (to.length) card.append(el('span', 'then', `→ ${to.join(', ')}`));
    card.addEventListener('click', () => show(file));
    grid.append(card);
  }
  section.append(grid);
  main.append(section);
});

// ---- walking through the app
const by = Object.fromEntries(all.map((s) => [s.file, s]));
const big = document.getElementById('big'), pic = big.querySelector('.phone img'), cap = big.querySelector('figcaption'), spots = big.querySelector('.spots');
let way = [];
function links(file) {
  const l = LINKS[file] ?? [], width = l[0] === W ? W : 150;
  return l.filter(Array.isArray).map(([name, to, x1, y1, x2, y2]) => ({ name, to, box: x1 === undefined ? null : [x1 / width, y1 / (width * 20 / 9), (x2 - x1) / width, (y2 - y1) / (width * 20 / 9)] }));
}
function draw() {
  const s = by[way.at(-1)];
  pic.src = `screens/${s.file}.jpg`;
  pic.alt = s.name;
  history.replaceState(null, '', `#/${s.file}`);
  const go = (to) => () => { way.push(to); draw(); };
  const list = el('ul', 'leads');
  spots.replaceChildren();
  for (const l of links(s.file)) {
    const b = el('button', '', l.name), li = el('li');
    b.append(el('span', '', `→ ${by[l.to].name}`));
    b.onclick = go(l.to);
    li.append(b);
    list.append(li);
    if (!l.box) continue;
    const spot = el('button', 'spot');
    spot.setAttribute('aria-label', `${l.name}: ${by[l.to].name}`);
    spot.title = `${l.name} → ${by[l.to].name}`;
    ['left', 'top', 'width', 'height'].forEach((k, i) => { spot.style[k] = `${l.box[i] * 100}%`; });
    spot.onclick = go(l.to);
    b.onmouseenter = () => spot.classList.add('hot');
    b.onmouseleave = () => spot.classList.remove('hot');
    spots.append(spot);
  }
  const undo = el('button', 'undo', '‹ আগের পর্দা');
  undo.disabled = way.length < 2;
  undo.onclick = () => { way.pop(); draw(); };
  cap.replaceChildren(undo, el('strong', '', s.name), el('span', '', s.text), el('b', s.state, labels[s.state]), el('small', '', 'এখান থেকে যাওয়া যায়:'), list);
  cap.scrollTop = 0;
  for (const l of links(s.file)) new Image().src = `screens/${l.to}.jpg`;
}
function show(file) { way = [file]; draw(); if (!big.open) big.showModal(); }
document.getElementById('go').onclick = () => show('d-welcome');
big.querySelector('.shut').onclick = () => big.close();
big.addEventListener('close', () => history.replaceState(null, '', location.pathname));
if (by[location.hash.slice(2)]) show(location.hash.slice(2));

// The step on screen is marked in the bar.
const seen = new IntersectionObserver((list) => {
  for (const x of list) if (x.isIntersecting) for (const a of nav.children) {
    const on = a.hash === `#${x.target.id}`;
    a.classList.toggle('on', on);
    if (on) nav.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' });
  }
}, { rootMargin: '-25% 0px -70% 0px' });
document.querySelectorAll('section').forEach((s) => seen.observe(s));
