// Перевірка гри. Запуск: node_modules/electron/dist/electron --no-sandbox tests.js <logic|bal|live|profile|shot> <номер або назва> <папка для знімків>
const { app, BrowserWindow } = require('electron'), fs = require('fs'), os = require('os'), path = require('path');
const [mode, arg = '0', out = os.tmpdir()] = process.argv.slice(-3)[0].endsWith('tests.js') ? process.argv.slice(-2) : process.argv.slice(-3);
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'arena-test-'))); // власний профіль: збереження гравця не чіпаємо
const helpers = `
globalThis.need = (ok, what) => { if (!ok) throw Error(what); };
globalThis.run = (n, f) => { for (let i = 0; i < n; i++) { player.hp = player.maxHp; player.xp = 0; if (state === 'upgrade') resume(); f?.(); update(1/60); if (i % 20 === 0) draw(1/60); } };
globalThis.stage3 = (n) => { stage = n; startStage(); };
globalThis.look5 = (n = 24) => { player.hp = player.maxHp; for (let i = 0; i < n * 60; i++) { if (state === 'upgrade') buttonsEl.children[0].click(); player.hp = player.maxHp; pointer = { x: W/2 + Math.cos(i/120)*100, y: H/2 + Math.sin(i/120)*100 }; update(1/60); } if (state === 'upgrade') buttonsEl.children[0].click(); pointer = null; task = null; overlay.hidden = true; };`;
const LOGIC = `(() => { muted = true; const log = [];
  for (let s = 0; s < SKINS.length; s++) { Object.assign(mods, { skin: s, weapon: s % WEAPONS.length, back: s % BACKS.length, aura: s % AURAS.length }); start(); run(300); player.charge = 100; useUlt(); run(120); }
  log.push('classes');
  for (let w = 0; w < WEAPONS.length; w++) { mods.weapon = w; start(); player.level = 11; player.xp = player.need; levelUp(); buttonsEl.children[0].click(); need(player.evolved && player.looks.evolution, 'evolution ' + w); run(700); need(kills > 0, 'kills ' + w); }
  log.push('weapons');
  for (const type in ENEMIES) { start(); need(ENEMY_MODELS[type], 'model ' + type); const e = spawnEnemy(type, 0, { at: { x: 0, y: 0, r: 160 } }); draw(1/60); need(herd[type].body.count > 0 && herd[type].leg.count > 1, 'drawn ' + type); run(120, () => player.safe = 1); hit(e, 1e12); run(60); }
  log.push('enemies');
  start(); for (const k in SUPERS) { player.supers[k] = true; evolve(k); } run(900); for (const [n] of UPGRADES) evolve(n); wear(); draw(1/60); log.push('supers');
  for (let i = 1; i <= STAGES.length; i++) { start(); stage3(i); run(90); } log.push('worlds');
  for (const k in EVENTS) { start(); time = 60; nextEvent = 9e9; EVENTS[k](); run(200); } log.push('events');
  TASKS.forEach((t, i) => { start(); time = 40; nextShrine = nextEvent = nextTask = 9e9; task = t(); task.from = task.count(); task.end = time + task.time; task.hits = player.hits; const b = player.bonus;
    if (task.safe) run(760, () => player.safe = 1); else { kills += 1e4; player.gems += 1e4; player.elites += 9; run(1); } need(player.tasks === 1 && player.bonus > b && !task, 'task ' + i); });
  start(); run(1); time = 31; nextEvent = nextTask = 9e9; run(1); need(shrine, 'shrine'); for (let i = 0; i < 260 && state === 'play'; i++) { player.x = shrine.x; player.y = shrine.y; player.hp = 99; player.xp = 0; update(1/60); } need(player.shrines === 1 && state === 'upgrade', 'claim'); resume();
  offerDeal(); need(buttonsEl.children.length === 3, 'deal'); buttonsEl.children[0].click(); log.push('tasks, shrines');
  start(); time = FINAL_TIME; nextEvent = nextTask = nextShrine = 9e9; run(100); const o = enemies.find(e => e.type === 'overlord'); need(o, 'overlord'); const h = o.hp; for (let i = 0; i < 60; i++) { hit(o, 1e12); run(1); } need((h - o.hp) / o.maxHp < .06, 'guard'); delete o.guard; hit(o, 1e12); player.xp = 0; player.hp = 99; update(1/60); need($('title').textContent === 'ПЕРЕМОГА!', 'victory'); log.push('final');
  resume(); const before = save.coins; player.supers = {}; player.hp = -1; update(1/60); need(state === 'over' && save.coins > before, 'bank');
  save.coins = 1e5; save.shop = {}; menu(); shop(); buttonsEl.children[0].click(); need(save.coins < 1e5, 'shop'); relics(); buttonsEl.children[0].click(); need(save.worn.length === 1, 'relic'); pets(); buttonsEl.children[0].click(); goals(); settings(); menu(); for (const p in PETS) { save.pets[p] = 1; mods.pet = p; wear(); start(); run(200); } mods.pet = ''; save.worn = [];
  start(); useDash(); const x = player.x, y = player.y; run(15); need(Math.hypot(player.x - x, player.y - y) > 60, 'dash'); togglePause(); need(state === 'pause', 'pause'); resume(); log.push('menus, pets, dash');
  start(); evolve('Леза'); evolve('Леза'); draw(1/60); need($('skillbar').children.length === 1 && $('skillbar').textContent.endsWith('2'), 'skill bar'); for (const [n] of UPGRADES) need(ICONS[n], 'icon ' + n); for (const k in SUPERS) need(ICONS[k], 'icon ' + k); for (const k in SHOP) need(ICONS[SHOP[k][0]], 'shop icon ' + k); log.push('icons');
  need(renderer.getContext().getError() === 0, 'gl error'); return 'OK ' + log.join(', '); })()`;
const BAL = seed => `(() => { muted = true; Object.assign(mods, { skin: ${seed} % SKINS.length, weapon: ${seed} % WEAPONS.length, mode: 0 }); start(); const t0 = performance.now(); let won = '', most = 0, n = 0;
  while (performance.now() - t0 < 50000 && time < 900) { n++;
    if (state === 'upgrade') buttonsEl.children[Math.floor(Math.random() * Math.min(3, buttonsEl.children.length))].click();
    if (state === 'over') { if (player.hp > 0) { won ||= formatTime(time); resume(); } else break; }
    if (n % 6 === 1) { let fx = 0, fy = 0; for (const e of enemies) { const dx = player.x - e.x, dy = player.y - e.y, d = Math.hypot(dx, dy) - e.r; if (d < 170) { const f = 1 / Math.max(6, d) ** 1.5; fx += dx * f / (d + e.r); fy += dy * f / (d + e.r); } }
      for (const b of enemyShots) { const dx = player.x - b.x, dy = player.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 110) { fx += dx / d * .02; fy += dy / d * .02; } }
      let g = null, best = 260; for (const q of gems) { const d = Math.hypot(q.x - player.x, q.y - player.y); if (d < best) { best = d; g = q; } } if (g) { fx += (g.x - player.x) / (best + 1) * .012; fy += (g.y - player.y) / (best + 1) * .012; }
      if (shrine) { const d = Math.hypot(shrine.x - player.x, shrine.y - player.y) || 1; if (d > 40) { fx += (shrine.x - player.x) / d * .01; fy += (shrine.y - player.y) / d * .01; } }
      const l = Math.hypot(fx, fy); pointer = l > .002 ? { x: W/2 + fx / l * 100, y: H/2 + fy / l * 100 } : null;
      if (player.charge >= 100) useUlt(); if (player.hurt > 0) useDash(); }
    update(1/60); most = Math.max(most, enemies.length); }
  return SKINS[mods.skin].name + '/' + WEAPONS[mods.weapon].name + ' ' + (won ? 'WON ' + won + ', ' : '') + (player.hp > 0 ? 'alive ' : 'died ') + formatTime(time) + ' kills ' + kills + ' most ' + most + ' by ' + player.killer; })()`;
const LIVE = `new Promise(done => { const gl = renderer.getContext(); start(); muted = true; stage = 3; startStage(); const fps = [], all = ['swarm','normal','fast','mage','tank','bomber','golem','boar','shaman'];
  const phase = (count, next) => { let n = 0, t0 = performance.now(); const f = () => { if (state !== 'play') resume(); player.hp = player.maxHp; player.damage = .01; while (enemies.length < count) spawnEnemy(randomType()); n++; const el = performance.now() - t0; if (el > 5000) { fps.push(count + ' mobs: ' + (n / el * 1000).toFixed(0)); next(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); };
  phase(300, () => phase(900, () => phase(1500, () => done('FPS ' + fps.join(', ') + ' quality ' + quality.toFixed(2) + ' glerr ' + gl.getError())))); })`;
const PROFILE = `(() => { muted = true; start(); stage = 3; startStage(); player.damage = .01; while (enemies.length < 1500) spawnEnemy(randomType()); run(300); const out = [], clock2 = (name, f) => { const t = performance.now(); for (let i = 0; i < 60; i++) f(); out.push(name + ' ' + ((performance.now() - t) / 60).toFixed(2) + ' ms'); };
  clock2('update', () => { player.hp = player.maxHp; player.xp = 0; if (state === 'upgrade') resume(); update(1/60); }); clock2('separate', separate); clock2('enemies', () => { player.safe = 9; updateEnemies(1/60); }); clock2('draw', () => draw(1/60)); const gl = renderer.getContext(), px = new Uint8Array(4); clock2('draw+gpu', () => { draw(1/60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); });
  return 'PROFILE ' + out.join(', ') + ', drawn ' + Object.values(herd).reduce((a, h) => a + h.body.count, 0) + ', tris ' + Object.entries(herd).map(([k, h]) => k + ' ' + h.full.attributes.position.count / 3 + '>' + h.lite.attributes.position.count / 3).join(' '); })()`;
const GRID = (list, make) => `(() => { for (let i = 0; i < 60; i++) draw(.05); const d = document.createElement('div'); d.style = 'position:fixed;inset:0;z-index:9;background:#000;display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:240px'; document.body.append(d);
  const view = new THREE.PerspectiveCamera(32, canvas.width / canvas.height, .1, 100), floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: '#7fae4a' })); floor.rotation.x = -Math.PI / 2; floor.position.set(400, 0, 400); floor.receiveShadow = true; scene.add(floor); hero.visible = false;
  const mesh = (g, body, l, r) => { g.add(new THREE.Mesh(body, solid)); [l, r].forEach((q, i) => { const m = new THREE.Mesh(q, solid); m.position.set(i ? .15 : -.15, .6, 0); g.add(m); }); };
  for (const k of ${list}) { const g = new THREE.Group(); ${make}; g.position.set(400, 0, 400); g.rotation.y = .5; g.traverse(o => { o.castShadow = o.receiveShadow = true; }); scene.add(g);
    view.position.set(400, 2, 404.4); view.lookAt(400, 1.1, 400); sun.position.set(405, 12, 406); sun.target.position.set(400, 0, 400); sun.target.updateMatrixWorld(); renderer.setRenderTarget(null); renderer.render(scene, view);
    const c = document.createElement('canvas'); c.width = 512; c.height = 480; const h = canvas.height, w = h * 512 / 480; c.getContext('2d').drawImage(canvas, (canvas.width - w) / 2, 0, w, h, 0, 0, 512, 480); c.style = 'width:100%;height:240px'; d.append(c); scene.remove(g); } })()`;
const SHOTS = {
  mobs: GRID(`['swarm','normal','fast','mage','tank','bomber','golem','thief','boar','shaman','boss','demon','archmage','titan','overlord']`, 'mesh(g, herd[k].body.geometry, herd[k].leg.geometry, herd[k].leg.geometry)'),
  heroes: GRID('SKINS.map((_, i) => i)', 'mods.skin = k; mods.weapon = k % 7; wear(); draw(0); mesh(g, heroBody.geometry, heroLegs[0].geometry, heroLegs[1].geometry)'),
  fight: `mods.skin = 0; start(); look5(30); stage = 3; for (let i = 0; i < 90; i++) { const e = spawnEnemy(['swarm','normal','fast','mage','tank','bomber','golem','boar','shaman'][i % 9]); e.x = player.x + Math.cos(i * 2.4) * (90 + i * 4); e.y = player.y + Math.sin(i * 2.4) * (70 + i * 3); } update(1/60); overlay.hidden = true; state = 'play'; player.hp = 80; for (let i = 0; i < 40; i++) draw(.03)`,
  worlds: `(() => { const d = document.createElement('div'); d.style = 'position:fixed;inset:0;z-index:9;background:#000;display:grid;grid-template-columns:repeat(3,1fr)'; const pics = []; for (let i = 1; i <= STAGES.length; i++) { mods.skin = i % SKINS.length; start(); player.x = i * 3000; look5(3); stage = i; startStage(); chests = [{ x: player.x - 150, y: player.y + 60 }]; shrine = i % 2 ? { x: player.x + 170, y: player.y - 60, progress: 0, life: 30 } : null; Object.keys(DROPS).forEach((k, n) => drops.push({ x: player.x - 130 + n * 80, y: player.y + 130, kind: k, life: 20 })); enemies = []; for (let n = 0; n < 40; n++) draw(.05); const c = document.createElement('canvas'); c.width = 853; c.height = 480; c.getContext('2d').drawImage(canvas, 0, 0, 853, 480); c.style = 'width:100%'; pics.push(c); } d.append(...pics); document.body.append(d); })()`,
  pets: GRID(`Object.keys(PET_MODELS)`, 'g.add(new THREE.Mesh(model(PET_MODELS[k](), true), solid))'),
  hud: `mods.skin = 4; mods.weapon = 1; start(); look5(45); UPGRADES.slice(0, 9).forEach(([n], i) => { for (let q = 0; q <= i % 3; q++) evolve(n); }); for (const k of ['storm', 'clone', 'evolution']) { if (SUPERS[k]) player.supers[k] = true; evolve(k); } zones = []; boss = spawnEnemy('titan', 0, { main: true }); boss.drop = 0; boss.x = player.x + 260; boss.y = player.y - 150; state = 'play'; for (let i = 0; i < 40; i++) draw(.03)`,
  boom: `mods.skin = 1; start(); look5(20); stage = 1; startStage(); for (let i = 0; i < 60; i++) { const e = spawnEnemy(['swarm','normal','fast','tank'][i % 4]); e.x = player.x + Math.cos(i * 2.4) * (110 + i * 5); e.y = player.y + Math.sin(i * 2.4) * (90 + i * 4); } update(1/60); overlay.hidden = true; state = 'play'; for (let i = 0; i < 30; i++) draw(.03); blaze(player.x - 230, player.y - 40, 120); blaze(player.x + 220, player.y + 60, 170, '#ff5a2a', 1.6); for (let i = 0; i < 5; i++) draw(.04)`,
  petshop: `save.coins = 5000; menu(); pets(); for (let i = 0; i < 20; i++) draw(.03)`,
  pause: `start(); look5(20); togglePause(); for (let i = 0; i < 20; i++) draw(.03)`,
  cards: `mods.skin = 0; start(); look5(20); stage = 6; offer('Рівень героя 7', 'Вибери вміння', .9); for (let i = 0; i < 40; i++) draw(.03)`,
  crowd: `mods.skin = 1; start(); look5(20); stage = 3; startStage(); while (enemies.length < 900) spawnEnemy(randomType()); for (let i = 0; i < 260; i++) { player.hp = 90; player.xp = 0; if (state === 'upgrade') resume(); player.damage = .01; update(1/60); } overlay.hidden = true; state = 'play'; for (let i = 0; i < 40; i++) draw(.03)`,
  bosses: `mods.skin = 6; start(); look5(24); stage = 2; startStage(); BOSS_TYPES.forEach((b, i) => { const m = spawnEnemy(b, 0, { main: true }); m.drop = 0; m.x = player.x - 430 + i * 170; m.y = player.y - 190 + (i % 2) * 40; m.yaw = 0; boss = m; }); overlay.hidden = true; state = 'play'; for (let i = 0; i < 40; i++) draw(.03)`,
  icon: `Object.assign(mods, { skin: 0, weapon: 0, color: 0, back: 0, aura: 1 }); menu(); overlay.hidden = true; for (let i = 0; i < 60; i++) draw(.05); player.face = .6; cam.set(0, 1.9, 3.7); look.set(0, 1.2, 0); draw(0); const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), n = canvas.height; g.drawImage(canvas, (canvas.width - n) / 2, 0, n, n, 0, 0, 512, 512); c.style = 'position:fixed;left:0;top:0;z-index:9'; document.body.append(c)`,
  menu: `mods.skin = 7; menu(); for (let i = 0; i < 60; i++) draw(.05)`,
};
app.whenReady().then(async () => {
  const live = mode === 'live', w = new BrowserWindow({ width: live ? 2476 : 1280, height: live ? 1354 : 720, show: false, useContentSize: true, webPreferences: { backgroundThrottling: false, offscreen: !live } });
  w.webContents.on('console-message', (...a) => { const m = a[0].message ?? a[2]; if (/error/i.test(m)) console.log('CONSOLE', m); });
  await w.loadFile(process.env.PAGE || path.join(__dirname, 'index.html')); if (live) w.showInactive();
  const js = c => w.webContents.executeJavaScript(`(() => { try { return eval(${JSON.stringify(c)}) } catch (e) { return 'FAIL ' + e.stack } })()`).then(r => typeof r === 'string' && console.log(r));
  await js(helpers + ';0');
  if (!live) { await js('frame = () => 0; 0'); await new Promise(r => setTimeout(r, 200)); }
  await js(mode === 'logic' ? LOGIC : mode === 'bal' ? BAL(+arg) : mode === 'profile' ? PROFILE : live ? LIVE : '(() => {' + SHOTS[arg] + '})();0');
  if (mode === 'shot') { await new Promise(r => setTimeout(r, 400)); fs.writeFileSync(path.join(out, arg + '.png'), (await w.webContents.capturePage()).toPNG()); }
  app.quit();
}).catch(e => { console.log('FAIL', e.stack); app.exit(1); });
