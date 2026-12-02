// Интерактив поверх готового HTML. Без этого файла страницы читаются полностью,
// не работают только корзина, переключение вкуса на первом экране и галерея.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- корзина в localStorage (на боевом сайте будет сервер) ---------- */
  const KEY = 'ganaga-proto-cart';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const paint = () => { const n = Object.values(read()).reduce((a, b) => a + b, 0); $$('[data-count]').forEach(el => (el.textContent = n)); };
  let timer;
  function add(slug, name, qty = 1) {
    const c = read(); c[slug] = (c[slug] || 0) + qty; localStorage.setItem(KEY, JSON.stringify(c));
    paint();
    const t = $('.toast'); $('[data-toast]', t).textContent = `${name}: ${qty} шт. в корзине`;
    t.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  paint();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) { e.preventDefault(); add(b.dataset.add, b.dataset.name); }
  });

  /* ---------- первый экран: выбор вкуса без перехода на страницу ---------- */
  const stage = $('.hero__stage');
  if (stage) {
    const img = $('img', stage), heroAdd = $('[data-hero-add]'), more = $('[data-stage-link]');
    $('.picker').addEventListener('click', e => {
      const row = e.target.closest('.picker__row');
      if (!row || e.metaKey || e.ctrlKey) return; // в новой вкладке открывается как обычная ссылка
      e.preventDefault();
      const d = row.dataset;
      $$('.picker__row').forEach(r => r.toggleAttribute('aria-current', r === row));
      stage.style.setProperty('--stage', d.bg); stage.style.setProperty('--stage-ink', d.ink);
      img.style.opacity = 0;
      setTimeout(() => {
        img.src = d.img; img.alt = `${d.kind} «${d.name}» GANAGA, банка 100 г`;
        img.decode().catch(() => {}).finally(() => (img.style.opacity = 1));
      }, 160);
      $('[data-stage-name]').textContent = d.name;
      heroAdd.dataset.add = d.slug; heroAdd.dataset.name = d.name;
      more.href = row.getAttribute('href');
    });
  }

  /* ---------- страница вкуса ---------- */
  const main = $('[data-main]');
  if (main) {
    $('.thumbs')?.addEventListener('click', e => {
      const a = e.target.closest('[data-thumb]'); if (!a) return;
      e.preventDefault();
      $$('[data-thumb]').forEach(x => x.toggleAttribute('aria-current', x === a));
      main.src = a.getAttribute('href');
    });

    let qty = 1; const out = $('.qty output');
    $('.qty').addEventListener('click', e => {
      const d = e.target.closest('button')?.dataset.d; if (!d) return;
      qty = Math.max(1, Math.min(99, qty + Number(d))); out.textContent = qty;
    });
    const buy = $('[data-buy]');
    buy.addEventListener('click', () => add(buy.dataset.buy, buy.dataset.name, qty));

    // нижняя панель покупки на телефоне, когда основная кнопка ушла вверх
    const bar = $('.buybar'), box = $('.buybox');
    const sync = () => bar.classList.toggle('show', box.getBoundingClientRect().bottom < 0);
    addEventListener('scroll', sync, { passive: true }); sync();
  }

  /* ---------- ссылка на вопрос в FAQ (например, «Доставка») раскрывает ответ ---------- */
  const openTarget = () => { const el = location.hash && document.getElementById(location.hash.slice(1)); if (el?.tagName === 'DETAILS') el.open = true; };
  addEventListener('hashchange', openTarget); openTarget();

  /* ---------- тема: по умолчанию как в системе, выбор запоминается ---------- */
  const root = document.documentElement, toggle = $('[data-theme-toggle]');
  const sys = matchMedia('(prefers-color-scheme: dark)');
  const current = () => root.dataset.theme || (sys.matches ? 'dark' : 'light');
  const label = () => { toggle.textContent = current() === 'dark' ? 'Светлая тема' : 'Тёмная тема'; };
  if (toggle) {
    toggle.hidden = false; label();
    toggle.addEventListener('click', () => {
      root.dataset.theme = current() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('ganaga-theme', root.dataset.theme); } catch {}
      label();
    });
    sys.addEventListener('change', label);
  }

  /* ---------- мобильное меню: закрывать после перехода по якорю ---------- */
  const mnav = $('.mnav');
  mnav?.addEventListener('click', e => { if (e.target.closest('a')) mnav.open = false; });
})();
