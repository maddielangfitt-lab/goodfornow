// ---------- Scale each 1440×1024 artboard to the viewport width ----------
const root = document.documentElement;
function fitStages() {
  root.style.setProperty('--stage-scale', String(document.documentElement.clientWidth / 1440));
}
fitStages();
window.addEventListener('resize', fitStages);

// ---------- Header: highlight the chapter currently in view ----------
const navLinks = [...document.querySelectorAll('[data-nav]')];
const chapterObserver = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const chapter = e.target.dataset.chapter;
    navLinks.forEach((a) => {
      if (a.dataset.nav === chapter) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('[data-chapter]').forEach((s) => chapterObserver.observe(s));

// ---------- Use: materials explorer ----------
const MATERIALS = {
  particleboard: { name: 'Particleboard or MDF', pct: '63.8%', share: 63.75,
    where: 'Panels, drawer components, and structural surfaces',
    use: 'Moisture can cause swelling, while repeated assembly and disassembly may weaken screw connections.' },
  metal: { name: 'Metal', pct: '16.85%', share: 16.85,
    where: 'Drawer slides, screws, brackets, and connecting hardware',
    use: 'Repeated movement can loosen connections and wear down drawer mechanisms. Moisture may cause rusting and corrosion.' },
  solidwood: { name: 'Solid wood', pct: '13.05%', share: 13.05,
    where: 'Structural supports, drawer components, and framing.',
    use: 'Can develop scratches, dents, and cracks but has the ability to be sanded, repaired, and refinished.' },
  plastic: { name: 'Plastic', pct: '4.8%', share: 4.8,
    where: 'Drawer guides, protective caps, connectors, and small fittings.',
    use: 'Repeated friction and stress can cause components to wear, crack, or become brittle over time.' },
  other: { name: 'Other materials', pct: '1.55%', share: 1.55,
    where: 'Adhesives, surface coatings, finishes, and other minor components.',
    use: 'Finishes may scratch or peel, while adhesives can weaken with moisture, heat, or repeated stress.' },
};

const barHits = document.getElementById('bar-hits');
for (const [key, m] of Object.entries(MATERIALS)) {
  const b = document.createElement('button');
  b.className = 'bar-hit';
  b.dataset.mat = key;
  b.style.cssText = `position:relative;flex:0 0 ${m.share}%`;
  b.setAttribute('aria-label', `${m.name}, ${m.pct}`);
  barHits.appendChild(b);
}

function selectMaterial(key) {
  const m = MATERIALS[key];
  document.getElementById('mat-name').textContent = m.name;
  document.getElementById('mat-pct').textContent = m.pct;
  document.getElementById('mat-where').textContent = m.where;
  document.getElementById('mat-use').textContent = m.use;
  document.querySelectorAll('#materials [data-mat]').forEach((el) =>
    el.setAttribute('aria-pressed', String(el.dataset.mat === key)));
}
document.getElementById('materials').addEventListener('click', (e) => {
  const t = e.target.closest('[data-mat]');
  if (t) selectMaterial(t.dataset.mat);
});
selectMaterial('particleboard');

// ---------- Disposal: year timeline drives the waffle chart ----------
// Tonnage from the six Disposal frames (EPA furniture & furnishings in MSW).
const YEARS = [
  { year: 1980, tons: 4750000, dotTop: 614 },
  { year: 1990, tons: 6800000, dotTop: 674 },
  { year: 2000, tons: 8100000, dotTop: 739 },
  { year: 2005, tons: 9300000, dotTop: 777 },
  { year: 2010, tons: 10800000, dotTop: 815 },
  { year: 2018, tons: 12100000, dotTop: 869 },
];
const CELL = { left: 934, bottom: 877, colStep: 43.95, rowStep: 43.6, w: 17.95, cols: 10 };
const MAX_CELLS = Math.ceil(Math.max(...YEARS.map((y) => y.tons)) / 100000);

const waffle = document.getElementById('waffle');
const cells = [];
for (let i = 0; i < MAX_CELLS; i++) {
  const c = document.createElement('div');
  c.className = 'waffle-cell';
  c.style.cssText = `position:absolute;left:${CELL.left + (i % CELL.cols) * CELL.colStep}px;top:${CELL.bottom - Math.floor(i / CELL.cols) * CELL.rowStep}px`;
  waffle.appendChild(c);
  cells.push(c);
}

const yearsGroup = document.getElementById('years');
const yearButtons = YEARS.map((y) => {
  const b = document.createElement('button');
  b.className = 'year-btn';
  b.style.cssText = `position:absolute;top:${y.dotTop - 0.5}px`;
  b.innerHTML = `<span>${y.year}</span><span class="dot"></span>`;
  b.addEventListener('click', () => selectYear(y.year));
  yearsGroup.appendChild(b);
  return b;
});

function selectYear(year) {
  const y = YEARS.find((d) => d.year === year);
  const units = y.tons / 100000;
  cells.forEach((c, i) => {
    const fill = Math.max(0, Math.min(1, units - i));
    c.style.opacity = fill > 0 ? '1' : '0';
    c.style.width = `${CELL.w * (fill || 1)}px`;
  });
  const rows = Math.ceil(units / CELL.cols);
  const topRow = CELL.bottom - (rows - 1) * CELL.rowStep;
  const tonsTop = Math.min(411, topRow - 44);
  const tonsEl = document.getElementById('tons');
  tonsEl.textContent = `${y.tons.toLocaleString('en-US')} tons`;
  tonsEl.style.top = `${tonsTop}px`;
  document.getElementById('waffle-title').style.top = `${Math.min(262, tonsTop - 149)}px`;
  waffle.setAttribute('aria-label', `${y.year}: ${y.tons.toLocaleString('en-US')} tons of furniture waste; each square is 100,000 tons`);
  yearButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(YEARS[i].year === year)));
}
yearsGroup.addEventListener('keydown', (e) => {
  if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const i = yearButtons.indexOf(document.activeElement);
  const next = yearButtons[Math.max(0, Math.min(YEARS.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
  next.focus(); next.click();
});
selectYear(1980);
