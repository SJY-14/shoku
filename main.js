// SHOKU homepage interactions: reveal on scroll, count-up stats, meal-flow toggle, scenario calculator, design-loop ring.

// nav border + reveal
const nav = document.querySelector('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); countUp(e.target); }
}), { threshold: 0.18 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// count-up numbers
function countUp(root) {
  root.querySelectorAll('[data-count]').forEach(b => {
    const end = parseFloat(b.dataset.count), dec = +(b.dataset.dec || 0), pre = b.dataset.pre || '';
    const t0 = performance.now(), dur = 1400;
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
      b.textContent = pre + v.toFixed(dec);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// meal flow (home / shared site)
const FLOW = {
  home: {
    steps: [
      ['Restock', 'Prepared ingredients go into refrigerated and dry stores. That is the only routine job for a person.'],
      ['Choose a meal', 'Pick one of the dishes. A metering head draws each ingredient from its store in recipe order.'],
      ['Cook', 'Shared cooking stations heat, fry and simmer the portion; rice is prepared alongside.'],
      ['Serve', 'The finished meal is carried along the serving rails and presented at the front.'],
      ['Return & wash', 'Return the dishes. Leftovers go to the waste path, and dishes are washed with water from the hot-water store.'],
    ],
    note: 'Home appliance design concept. The public illustration above is not the detailed CAD. The described functions are design targets, not demonstrated performance. Engineering targets: home-cooked quality, at least ten dishes, zero routine internal maintenance by the user.'
  },
  site: {
    steps: [
      ['Swap one cart', 'Once a day a worker swaps an exchange cart: it brings ingredients, rice, detergent and filters, and takes waste away (≈4 min/day on paper).'],
      ['Order', 'Diners order at the machine in an office or dormitory without a canteen.'],
      ['Cook', 'Rice cooks in the serving bowl on its own induction coil; the drum cooks the topping and pours it over.'],
      ['Serve', 'Design estimate: 7.5 gyudon meals per hour from one machine, zero operator touches per meal.'],
      ['Return & wash', 'The returned bowl stays on the carousel: flipped, emptied, soaked, washed and dried in place.'],
    ],
    note: 'Shared-site variant from our earlier concept study (not the home appliance design). Figures are design calculations, untested.'
  }
};
const stepsEl = document.getElementById('steps'), noteEl = document.getElementById('flow-note');
let flowTimer;
function renderFlow(mode) {
  const f = FLOW[mode];
  stepsEl.innerHTML = f.steps.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('');
  noteEl.textContent = f.note;
  const items = [...stepsEl.children];
  let i = 0;
  const open = k => { items.forEach((li, j) => li.classList.toggle('open', j === k)); i = k; };
  items.forEach((li, k) => li.addEventListener('click', () => { clearInterval(flowTimer); open(k); }));
  open(0);
  clearInterval(flowTimer);
  flowTimer = setInterval(() => open((i + 1) % items.length), 3800);
}
document.querySelectorAll('.toggle button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.toggle button').forEach(x => x.classList.toggle('on', x === b));
  renderFlow(b.dataset.mode);
}));
renderFlow('home');

// scenario calculator
const HH = 12.9e6;
const adopt = document.getElementById('adopt'), price = document.getElementById('price');
function calc() {
  const a = +adopt.value / 100, p = +price.value * 1000;
  const units = HH * a, rev = units * p;
  document.getElementById('adopt-o').textContent = (+adopt.value).toFixed(1) + '%';
  document.getElementById('price-o').textContent = '¥' + (+price.value) + 'k';
  document.getElementById('units').textContent = Math.round(units).toLocaleString('en-US');
  document.getElementById('rev').textContent = rev >= 1e12 ? '¥' + (rev / 1e12).toFixed(2) + 'T' : '¥' + (rev / 1e9).toFixed(1) + 'B';
}
[adopt, price].forEach(el => el.addEventListener('input', calc));
calc();

// design loop ring
const LOOP = [
  { t: 'Goals → hard constraints', d: 'Product goals become falsifiable engineering requirements: ten dishes at home-cooked quality, zero routine internal maintenance, a meal within an hour. Nothing passes on “looks plausible”.', m: '10', ml: 'required dishes, each with defined core elements' },
  { t: 'Independent concepts', d: 'Several AI design agents work in isolated contexts from a blank page, so they cannot copy one another. Each must show how all requirements hold in one design.', m: '10', ml: 'independent concepts submitted per round' },
  { t: 'Cross-falsification', d: 'Agents attack each other’s designs, and different model families review each other. In one review a claim of 51 feasible dishes from 30 ingredient bins was corrected to 18.', m: '51 → 18', ml: 'an over-claim caught before it reached a decision' },
  { t: 'Detailed engineering', d: 'The surviving concept is built as real CAD, checked by re-importing every solid, swept for collisions, and coupled to load, heat, water and timing models. Errors are found and fixed by the loop itself.', m: '706', ml: 'part numbers and 4,580 placements in one full-layout register; an earlier 378-part STEP re-imported all 2,127 solids (CAD results)' },
  { t: 'Reproduce, then decide', d: 'Every number is traced to a source and recomputed before it is accepted. In one simulation a mechanism lost its travel under load and wear; the loop changed the geometry and recovered the margin.', m: '−0.062 → +0.108 mm', ml: 'travel margin restored after a load-and-wear check' },
];
const nodes = [...document.querySelectorAll('.node')], run = document.querySelector('.ring-run');
const panel = document.getElementById('panel');
let li = 0, loopTimer;
function showLoop(i) {
  li = i;
  nodes.forEach((n, j) => n.classList.toggle('on', j === i));
  run.style.strokeDashoffset = 942 * (1 - (i + 1) / LOOP.length);
  const s = LOOP[i];
  document.getElementById('p-stage').textContent = `Stage ${i + 1} of ${LOOP.length}`;
  document.getElementById('p-title').textContent = s.t;
  document.getElementById('p-text').textContent = s.d;
  document.getElementById('p-metric').textContent = s.m;
  document.getElementById('p-mlabel').textContent = s.ml;
  panel.classList.remove('fade'); void panel.offsetWidth; panel.classList.add('fade');
}
nodes.forEach((n, i) => n.addEventListener('click', () => { clearInterval(loopTimer); showLoop(i); }));
showLoop(0);
loopTimer = setInterval(() => showLoop((li + 1) % LOOP.length), 5000);

// drawing gallery (revisions kept separate)
const G = {
  concept: { note: 'Functional diagrams, not an engineering layout.', items: [
    ['overview', 'The meal machine', 'Four conceptual functions: ingredients, preparation, serving and cleanup.'],
    ['meal-cycle', 'One complete meal cycle', 'From replenishing ingredients to returning used dishes.'],
  ]},
  use: { note: 'Two potential deployment scenarios; neither is operating today.', items: [
    ['home-use', 'At home', 'A home appliance scenario under exploration.'],
    ['shared-use', 'At a shared site', 'A direct meal service scenario under exploration.'],
  ]},
  engineering: { note: 'Public overview of our design approach. Physical validation remains ahead.', items: [
    ['engineering', 'The engineering loop', 'Parallel exploration, independent review, modelling and revision.'],
  ]},
};
const grid = document.getElementById('grid'), gnote = document.getElementById('gnote');
const lb = document.getElementById('lb'), lbImg = document.getElementById('lb-img'), lbCap = document.getElementById('lb-cap');
function showGallery(key) {
  const g = G[key];
  gnote.textContent = g.note;
  grid.innerHTML = g.items.map(([f, t, c]) => `<figure class="shot" data-f="${f}" data-t="${t}" data-c="${c}"><img loading="lazy" src="assets/public/${f}.svg" alt="${t}"><figcaption><b>${t}</b><span>${c}</span></figcaption></figure>`).join('');
  grid.classList.remove('fade'); void grid.offsetWidth; grid.classList.add('fade');
}
document.querySelectorAll('.gtabs button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.gtabs button').forEach(x => x.classList.toggle('on', x === b));
  showGallery(b.dataset.g);
}));
grid.addEventListener('click', e => {
  const fig = e.target.closest('.shot'); if (!fig) return;
  lbImg.src = `assets/public/${fig.dataset.f}.svg`; lbImg.alt = fig.dataset.t;
  lbCap.innerHTML = `<b>${fig.dataset.t}</b> — ${fig.dataset.c}`;
  lb.hidden = false;
});
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-x')) lb.hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });
showGallery('concept');
