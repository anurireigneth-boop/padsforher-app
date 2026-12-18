// PadsForHer prototype: hash routing and the interactive bits. No data leaves the page.
(function () {
  const screens = ['home', 'learn', 'track', 'circle', 'give'];
  const tabOf = { home: 'home', learn: 'learn', track: 'track', circle: 'circle', give: 'circle' };

  function show() {
    const id = screens.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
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

  // Learn
  chips(document.getElementById('ages'), ['All ages', '9–12', '13–17', 'Parents'], 'All ages');
  const topics = [
    ['1', 'Your first period', '6 short reads · audio in Yoruba, Igbo, Hausa', '#FBE3EA', '#A3184A'],
    ['2', 'Pads: how to use and dispose', '4 reads · 1 video', '#FFF0D9', '#9A5B00'],
    ['3', 'Cramps and pain', 'When it is normal, when to see a nurse', '#E3F2EA', '#1F6B4A'],
    ['4', 'Myths and facts', '12 myths answered', '#ECE6FA', '#5B2A86'],
    ['5', 'Body changes', 'Puberty, explained simply', '#FBE3EA', '#A3184A'],
    ['6', 'Staying safe', 'Your body is yours · who to tell', '#E3F2EA', '#1F6B4A']
  ];
  const tEl = document.getElementById('topics');
  function renderTopics(q) {
    tEl.innerHTML = '';
    topics.filter((t) => !q || (t[1] + ' ' + t[2]).toLowerCase().includes(q)).forEach(([n, title, meta, tint, ink]) => {
      const a = document.createElement('a'); a.href = '#learn'; a.className = 'topic fun';
      a.innerHTML = `<span class="num" style="background:${tint};color:${ink}">${n}</span><span class="col gap4" style="flex:1;min-width:0"><b style="font-size:15px">${title}</b><small class="muted">${meta}</small></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B5560" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`;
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

  // Pad circle: ask (1 a month)
  const askBtn = document.getElementById('askBtn');
  askBtn.onclick = () => {
    document.getElementById('askForm').hidden = true;
    document.getElementById('sentCard').hidden = false;
    document.getElementById('limitText').textContent = 'Your next request opens on 18 Jan.';
    askBtn.textContent = 'Next request: 18 Jan'; askBtn.disabled = true;
  };

  // Pad circle: give
  let helped = 4;
  const asks = [['Girl, 13', 'Kajola · 1 pack · asked 2h ago'], ['Girl, 15', 'Akure South · 1 pack · asked today'], ['Girl, 11', 'Kajola · first period · asked today']];
  const aEl = document.getElementById('asks');
  asks.forEach(([who, meta]) => {
    const row = document.createElement('div'); row.className = 'ask';
    row.innerHTML = `<span class="col gap4" style="flex:1;min-width:0"><b style="font-size:15px">${who}</b><small class="muted">${meta}</small></span>`;
    const b = document.createElement('button'); b.className = 'pay'; b.textContent = 'Send ₦ for pads';
    b.onclick = () => { if (b.classList.contains('done')) return; b.classList.add('done'); b.textContent = 'Sent'; helped++; document.getElementById('helped').textContent = helped + ' girls'; };
    row.appendChild(b); aEl.appendChild(row);
  });

  show();
})();
