// PadsForHer prototype: hash routing and the interactive bits. No data leaves the page.
(function () {
  const screens = ['cover', 'signin', 'home', 'learn', 'track', 'circle', 'give', 'points', 'pharmacy', 'register'];
  const tabOf = { cover: '', signin: '', home: 'home', learn: 'learn', track: 'track', circle: 'circle', give: 'circle', points: 'circle', pharmacy: '', register: '' };

  let current = null, lastScreen = null;
  function show() {
    const id = screens.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'cover';
    document.body.classList.toggle('noTabs', id === 'signin' || id === 'cover' || id === 'pharmacy' || id === 'register');
    document.body.classList.toggle('coverOn', id === 'cover');
    if (id !== current) { lastScreen = current; current = id; }
    document.querySelectorAll('.screen').forEach((s) => {
      const on = s.id === id;
      s.classList.toggle('on', on);
      if (on) { const w = s.querySelector('.rise'); w.classList.remove('rise'); void w.offsetWidth; w.classList.add('rise'); }
    });
    document.querySelectorAll('.tabbar a').forEach((a) => {
      const on = a.dataset.tab === tabOf[id];
      a.classList.toggle('on', on);
      a.querySelector('.pill').style.background = on ? a.dataset.tint : 'transparent';
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const phone = document.querySelector('.phone');
    phone.scrollTop = 0; window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', show);

  function chips(el, labels, initial, multi) {
    let picked = multi ? new Set(initial) : initial;
    el.innerHTML = '';
    labels.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chipbtn' + (el.id === 'flows' ? ' flow' : ''); b.textContent = label;
      const sync = () => { const on = multi ? picked.has(label) : picked === label; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
      b.onclick = () => {
        if (multi) { picked.has(label) ? picked.delete(label) : picked.add(label); el.querySelectorAll('button').forEach((x) => x._sync()); }
        else { picked = label; el.querySelectorAll('button').forEach((x) => x._sync()); }
      };
      b._sync = sync; sync(); el.appendChild(b);
    });
  }

  // Sign in (prototype: no account check yet)
  const tints = { 'A girl who needs support': '#FBE3F1', 'I just want to track my period': '#ECE8FF', 'A big sis or big bro who wants to give': '#FFE6BF', 'A pharmacy or sponsor': '#D9F2E4', 'A nurse, teacher or volunteer': '#FFF0D9' };
  const rEl = document.getElementById('roles'); let role = 'A girl who needs support';
  Object.keys(tints).forEach((label) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'role fun'; b.textContent = label;
    b._sync = () => { const on = role === label; b.style.background = on ? tints[label] : '#fff'; b.style.borderColor = on ? '#D83C8D' : '#F5DCE8'; b.setAttribute('aria-pressed', on); };
    b.onclick = () => { role = label; rEl.querySelectorAll('button').forEach((x) => x._sync()); };
    b._sync(); rEl.appendChild(b);
  });
  document.getElementById('signinForm').addEventListener('submit', (e) => { e.preventDefault(); location.hash = role.startsWith('A big') ? '#give' : role.startsWith('A pharmacy') ? '#pharmacy' : role.startsWith('A nurse') ? '#register' : role.startsWith('I just') ? '#track' : '#home'; });

  // Learn
  chips(document.getElementById('ages'), ['All ages', '9–12', '13–17', 'Parents'], 'All ages');
  const topics = [
    ['1', 'Your first period', '6 short reads · audio in Yoruba, Igbo, Hausa', '#FBE3F1', '#D83C8D'],
    ['2', 'Pads: how to use and dispose', '4 reads · 1 video', '#FFF0D9', '#9A5B00'],
    ['3', 'Cramps and pain', 'When it is normal, when to see a nurse', '#E3F2EA', '#1F6B4A'],
    ['4', 'Myths and facts', '12 myths answered', '#ECE6FA', '#5B2A86'],
    ['5', 'Body changes', 'Puberty, explained simply', '#FBE3F1', '#D83C8D'],
    ['6', 'Staying safe', 'Your body is yours · who to tell', '#E3F2EA', '#1F6B4A']
  ];
  const tEl = document.getElementById('topics');
  function renderTopics(q) {
    tEl.innerHTML = '';
    topics.filter((t) => !q || (t[1] + ' ' + t[2]).toLowerCase().includes(q)).forEach(([n, title, meta, tint, ink]) => {
      const a = document.createElement('a'); a.href = '#learn'; a.className = 'topic fun';
      a.innerHTML = `<span class="num" style="background:${tint};color:${ink}">${n}</span><span class="col gap4" style="flex:1;min-width:0"><b style="font-size:15px">${title}</b><small class="muted">${meta}</small></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5E5A80" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`;
      tEl.appendChild(a);
    });
  }
  renderTopics('');
  document.getElementById('q').addEventListener('input', (e) => renderTopics(e.target.value.trim().toLowerCase()));

  // Tracker: December 2026 starts on a Tuesday (Monday-first grid)
  const cal = document.getElementById('cal');
  cal.appendChild(Object.assign(document.createElement('span'), { className: 'd' }));
  for (let d = 1; d <= 31; d++) {
    const s = document.createElement('span'); s.className = 'd'; s.textContent = d;
    if (d >= 16 && d <= 18) s.classList.add('p');
    if (d > 18 && d <= 20) s.classList.add('e');
    if (d === 18) { s.classList.add('t'); s.setAttribute('aria-label', '18 December, today'); }
    cal.appendChild(s);
  }
  chips(document.getElementById('flows'), ['Light', 'Medium', 'Heavy'], 'Medium');
  chips(document.getElementById('feels'), ['Cramps', 'Tired', 'Headache', 'Sad', 'Happy', 'Missed school'], ['Cramps'], true);

  // Pad circle numbers (sample data): everyone sees requests and how many were replied to
  const circle = { req: 128, rep: 96 };
  function renderStats() {
    const wait = circle.req - circle.rep, pct = Math.round(circle.rep / circle.req * 100);
    document.querySelectorAll('.sReq').forEach((e) => e.textContent = circle.req);
    document.querySelectorAll('.sRep').forEach((e) => e.textContent = circle.rep);
    document.querySelectorAll('.sWait').forEach((e) => e.textContent = wait);
    document.querySelectorAll('.sBar').forEach((e) => e.style.width = pct + '%');
    document.querySelectorAll('.sPct').forEach((e) => e.textContent = pct + '% of girls who asked got their pads');
  }
  renderStats();

  // Pad circle: ask (1 a month)
  const askBtn = document.getElementById('askBtn');
  askBtn.onclick = () => {
    document.getElementById('askForm').hidden = true;
    document.getElementById('sentCard').hidden = false;
    document.getElementById('limitText').textContent = 'Your next request opens on 18 Jan.';
    askBtn.textContent = 'Next request: 18 Jan'; askBtn.disabled = true;
    circle.req++; renderStats();
  };

  // Pad circle: give
  let helped = 4;
  const asks = [['Girl, 13', 'Kajola · 1 pack · asked 2h ago'], ['Girl, 15', 'Akure South · 1 pack · asked today'], ['Girl, 11', 'Kajola · first period · asked today'], ['Girl, 14', 'Oke-Aro · 1 pack · asked yesterday'], ['Girl, 16', 'Akure South · 1 pack · asked yesterday']];
  const aEl = document.getElementById('asks');
  asks.forEach(([who, meta]) => {
    const row = document.createElement('div'); row.className = 'ask';
    row.innerHTML = `<span class="col gap4" style="flex:1;min-width:0"><b style="font-size:15px">${who}</b><small class="muted">${meta}</small></span>`;
    const b = document.createElement('button'); b.className = 'pay'; b.textContent = 'Send ₦1,200';
    b.onclick = () => { if (b.classList.contains('done')) return; b.classList.add('done'); b.textContent = 'Sent'; helped++; document.getElementById('helped').textContent = helped; circle.rep++; renderStats(); };
    row.appendChild(b); aEl.appendChild(row);
  });

  // Back goes to the screen she came from (falls back to the circle)
  document.getElementById('backBtn').addEventListener('click', (e) => { e.preventDefault(); location.hash = '#' + (lastScreen && lastScreen !== 'points' ? lastScreen : 'circle'); });

  // Pharmacy pad points (pads, not cash)
  const pts = [['[PHARMACY NAME], Kajola', '1.2 km · open till 8pm', 32, 'PadsForHer'], ['[PHARMACY NAME], Oke-Aro', '2.6 km · open till 9pm', 7, '[SPONSOR]'], ['[PHARMACY NAME], Akure South', '3.9 km · open 24 hours', 18, '[SPONSOR]']];
  const pEl = document.getElementById('points-list');
  pts.forEach(([name, meta, packs, sponsor]) => {
    const c = document.createElement('div'); c.className = 'card col gap8';
    const bar = (n) => `<div style="height:8px;border-radius:4px;background:#FBE0EC;overflow:hidden"><div style="height:8px;width:${Math.min(100, n * 2)}%;background:${n < 10 ? '#D9573E' : '#1F6B4A'}"></div></div>`;
    c.innerHTML = `<div class="row between gap8"><span class="col gap4"><b style="font-size:15px">${name}</b><small class="muted">${meta}</small></span><span class="badge-ok" style="white-space:nowrap">✓ Verified</span></div><div class="barw">${bar(packs)}</div><div class="row between"><small class="strong left">${packs} packs left · ${sponsor}</small></div>`;
    const b = document.createElement('button'); b.className = 'pay bigbtn'; b.style.cssText = 'height:36px;padding:0 12px;font-size:12px;border-radius:10px'; b.textContent = 'Donate 10 packs';
    b.onclick = () => { if (b.disabled) return; packs += 10; c.querySelector('.barw').innerHTML = bar(packs); c.querySelector('.left').textContent = packs + ' packs left · ' + sponsor; b.textContent = 'Thank you!'; b.disabled = true; };
    c.lastElementChild.appendChild(b); pEl.appendChild(c);
  });

  // Pharmacy pickup check (sample data; the real photo comes from verification and is never stored on the pharmacy's phone)
  let hideTimer;
  document.getElementById('checkForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const r = document.getElementById('pResult'); r.hidden = false;
    const g = document.getElementById('giveBtn'); g.disabled = false; g.textContent = 'Matches · give 1 pack';
    clearTimeout(hideTimer); hideTimer = setTimeout(() => { r.hidden = true; }, 120000);
  });
  document.getElementById('giveBtn').onclick = (e) => { e.target.textContent = 'Pack given ✓'; e.target.disabled = true; setTimeout(() => { document.getElementById('pResult').hidden = true; }, 1500); };
  document.getElementById('noMatch').onclick = () => { document.getElementById('pResult').hidden = true; alert('Thank you. PadsForHer has been told and will follow up. Do not give pads with this code.'); };

  // Register a girl with no phone: photo stays on this device in the prototype (nothing is uploaded)
  let photoURL = '';
  document.getElementById('photoIn').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (photoURL) URL.revokeObjectURL(photoURL); photoURL = URL.createObjectURL(f);
    const s = document.getElementById('photoSlot'); s.style.backgroundImage = `url(${photoURL})`; document.getElementById('photoLabel').textContent = '';
  });
  document.getElementById('regBtn').onclick = () => {
    if (!document.getElementById('consent').checked) { alert('Please confirm her parent or guardian agreed first.'); return; }
    const code = 'PFH-' + String(Math.floor(1000 + Math.random() * 9000));
    document.getElementById('cardCode').textContent = code;
    const name = document.getElementById('gName').value.trim() || '[HER NAME]';
    const place = document.getElementById('gPlace').value.trim() || '[COMMUNITY]';
    document.getElementById('cardWho').textContent = name + ' · ' + place;
    const cp = document.getElementById('cardPhoto');
    if (photoURL) { cp.style.backgroundImage = `url(${photoURL})`; cp.style.backgroundSize = 'cover'; cp.textContent = ''; }
    document.getElementById('regForm').hidden = true; document.getElementById('padCard').hidden = false;
  };
  document.getElementById('regAgain').onclick = () => {
    document.querySelectorAll('#regForm input').forEach((i) => { if (i.type === 'checkbox') i.checked = false; else i.value = ''; });
    if (photoURL) { URL.revokeObjectURL(photoURL); photoURL = ''; }
    document.getElementById('photoSlot').style.backgroundImage = ''; document.getElementById('photoLabel').textContent = 'Her photo';
    const cp = document.getElementById('cardPhoto'); cp.style.backgroundImage = ''; cp.textContent = 'Photo';
    document.getElementById('padCard').hidden = true; document.getElementById('regForm').hidden = false;
  };

  show();
})();
