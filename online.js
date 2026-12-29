// Лише на сайті: таблиця рекордів, «Поділитися», робота всередині Telegram. У застосунках (file:) гра лишається повністю без мережі.
const online = (() => {
  const API = 'https://mnpjthvruhksxradjrok.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_7ofXsSEomHZyoEhzGdyHkw_0ErcqYb-'; // публічний ключ, як у Melodix
  const HOME = '../orbita/', BOT = 'OrbitWWbot', SITE = 'https://sk1ttels.github.io/arena-game/';
  const site = /^https?:$/.test(location.protocol), get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  let saved = ''; try { saved = sessionStorage.getItem('__telegram__initParams') || ''; } catch {}
  const inside = site && (saved.includes('tgWebAppData') || location.hash.includes('tgWebAppData='));
  let tg = null, run = null;
  const id = () => { let v = get('arena-id'); if (!v) { v = crypto.randomUUID(); set('arena-id', v); } return v; }; // таємний номер гравця, у таблиці його не видно
  const nick = () => get('arena-nick') || (tg?.initDataUnsafe?.user?.first_name || '').trim().slice(0, 20);
  const rpc = async (name, args) => {
    const r = await fetch(API + name, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: AbortSignal.timeout?.(10000) });
    if (!r.ok) throw Error(name + ' ' + r.status);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  };
  // Сервер запам'ятовує початок забігу, тому не можна надіслати час, довший за справжній
  let begun = Promise.resolve();
  function begin(kind) { run = null; if (site && kind === 0) begun = rpc('arena_begin', { p_player: id() }).then(() => true, () => false); }
  async function send() {
    const r = run, name = nick(); if (!r || [...name].length < 2) return;
    run = null; if (!await begun) return;
    await rpc('arena_submit', { p_player: id(), p_name: name, p_seconds: r.seconds, p_kills: r.kills, p_mode: r.mode }).catch(() => {});
  }
  let sending = Promise.resolve();
  function finish(kind, seconds, killed, mode) { if (site && kind === 0) { run = { seconds: Math.floor(seconds), kills: killed, mode }; sending = send(); } }
  // Іскри спільні з Ігротекою та Melodix: одна скарбничка на тій самій адресі сайту
  function sparks(seconds) {
    if (!site || !(inside || get('orbit.stars'))) return 0;
    const n = Math.min(20, Math.floor(seconds / 30)), num = k => Number(get(k)) || 0;
    if (n) set('orbit.stars', num('orbit.stars') + n);
    if (seconds > num('orbit.best.arena')) set('orbit.best.arena', Math.floor(seconds));
    set('orbit.at', Date.now()); return n;
  }
  async function share(button, seconds, killed) {
    const t = `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`, text = LANG === 'en' ? `I survived ${t} in Arena and killed ${killed} enemies. Can you last longer?` : `Мій результат в «Арені»: ${t}, знищено ворогів: ${killed}. Протримаєшся довше?`;
    if (tg) return tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${BOT}?startapp=g_arena`)}&text=${encodeURIComponent(text)}`);
    if (touch && navigator.share) return navigator.share({ text, url: SITE }).catch(() => {});
    const full = `${text}\n${SITE}`;
    try { await navigator.clipboard.writeText(full); } catch { const a = document.createElement('textarea'); a.value = full; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
    button.textContent = '✅ Скопійовано';
  }
  const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  // Особистий подарунок власника гри: таємне посилання #gift=… відкриває всі скіни в цьому браузері. Тут лише відбиток ключа
  const GIFT = 'cac807482209c8da05521dc5c8ed39c3c44057950027c7efa9a21d833c4dfc7c';
  async function gift() {
    const key = location.hash.match(/^#gift=([\w-]{20,64})$/)?.[1]; if (!site || !key || !crypto.subtle) return;
    history.replaceState(history.state, '', location.pathname + location.search);
    const mark = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map(b => b.toString(16).padStart(2, '0')).join('');
    if (mark !== GIFT) return;
    for (const k in GUNS) save.guns[k] = true; for (const a of AURAS) if (a[2]) save.auras[a[0]] = true; store(); if (state === 'menu') menu();
  }
  const keep = text => { const v = text.trim().replace(/\s+/g, ' '); if ([...v].length < 2) return ''; set('arena-nick', v); return v; };
  // Реєстрація: лише нік, без пошти й пароля. Забіг, зіграний до неї, теж потрапить у таблицю
  function register() {
    const had = nick(); state = 'shop';
    show(had ? 'Мій профіль' : 'Реєстрація', 'Придумай нік, і твій рекорд з’явиться в таблиці гравців. Пошта й пароль не потрібні. Нік бачать усі', [['Назад', menu]]); overlay.className = 'shop board';
    const form = el('form', ''), field = Object.assign(el('input', ''), { value: had, maxLength: 20, placeholder: 'Твій нік' }), go = el('button', had ? 'Зберегти' : 'Зареєструватися'), note = el('small', '');
    field.dataset.raw = ''; for (const t of ['keydown', 'keyup']) field.addEventListener(t, e => e.stopPropagation());
    form.append(field, go); form.onsubmit = async e => {
      e.preventDefault(); const v = keep(field.value); if (!v) { note.textContent = 'Нік: від 2 до 20 символів'; return; }
      go.disabled = true; await (sending = send()); await rpc('arena_rename', { p_player: id(), p_name: v }).catch(() => {}); if (form.isConnected) board();
    };
    $('text').after(form, note); boardParts = [form, note]; if (!touch) field.focus();
  }
  const profile = () => { const b = el('button', ''), name = nick(); b.id = 'profile'; if (name) { const s = el('span', name); s.dataset.raw = ''; b.append('👤 ', s); } else { b.className = 'new'; b.textContent = 'Реєстрація'; } b.onclick = () => { b.blur(); register(); }; return b; };
  // Екран рекордів: гра викликає його з меню
  async function board() {
    state = 'shop'; show('Рекорди гравців', 'Режим «Виживання». Твій нік і рекорд бачать усі', [['Назад', menu]]); overlay.className = 'shop wide board';
    const form = el('form', ''), field = Object.assign(el('input', ''), { value: nick(), maxLength: 20, placeholder: 'Твій нік' }), save = el('button', 'Зберегти'), note = el('small', ''), list = el('div', 'Завантажую…', 'rows');
    field.dataset.raw = ''; for (const t of ['keydown', 'keyup']) field.addEventListener(t, e => e.stopPropagation()); // літери не керують грою
    form.append(field, save); form.onsubmit = async e => {
      e.preventDefault(); const v = keep(field.value); if (!v) { note.textContent = 'Нік: від 2 до 20 символів'; return; }
      note.textContent = 'Нік збережено. Зіграй у «Виживання», і рекорд з’явиться тут';
      await (sending = send()); rpc('arena_rename', { p_player: id(), p_name: v }).catch(() => {}).then(fill);
    };
    async function fill() {
      try {
        await sending; const rows = await rpc('arena_top', { p_player: id() });
        if (rows.some(r => r.me)) note.textContent = '';
        list.replaceChildren(...rows.length ? rows.map(r => { const d = el('div', '', r.me ? 'me' : ''), name = el('span', r.name); name.dataset.raw = ''; d.append(el('b', r.place), name, el('small', `Складність: ${MODES[r.mode]?.name ?? '?'}`), el('small', `⚔️ ${r.kills}`), el('b', formatTime(r.seconds))); return d; }) : [el('p', 'Поки порожньо. Стань першим!')]);
      } catch { list.textContent = 'Рекорди зараз недоступні. Спробуй пізніше'; }
    }
    $('text').after(form, note, list); boardParts = [form, note, list]; fill();
  }
  let boardParts = [];
  const clear = () => { boardParts.forEach(e => e.remove()); boardParts = []; };
  if (inside) {
    document.documentElement.classList.add('in-telegram');
    const sdk = document.createElement('script'); sdk.src = 'https://telegram.org/js/telegram-web-app.js';
    sdk.onload = () => {
      tg = window.Telegram?.WebApp; if (!tg) return;
      const can = v => tg.isVersionAtLeast(v), quiet = f => { try { f(); } catch {} };
      quiet(() => { tg.ready(); tg.expand(); });
      if (can('7.7')) quiet(() => tg.disableVerticalSwipes()); // джойстик не згортає гру
      if (can('6.1')) quiet(() => { tg.setHeaderColor('#120a1e'); tg.BackButton.onClick(() => { if (state === 'play') togglePause(); else if (state === 'shop') menu(); else location.href = HOME; }); tg.BackButton.show(); });
      if (can('8.0')) quiet(() => tg.onEvent('fullscreenChanged', () => setFull(tg.isFullscreen)));
      if (can('8.0') && /^(android|ios)/.test(tg.platform)) quiet(() => tg.requestFullscreen());
    };
    document.head.append(sdk);
  }
  // Повний екран у Telegram вмикає сам Telegram (версія 8.0+); інакше гра пробує звичайний спосіб
  const full = () => { if (!tg?.isVersionAtLeast('8.0')) return false; if (tg.isFullscreen) tg.exitFullscreen(); else tg.requestFullscreen(); return true; };
  return { site, inside, full, begin, finish, sparks, share, board, register, profile, nick, gift, clear };
})();
