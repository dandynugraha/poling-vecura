/* Voting "mau belajar docking bareng Dandy?"
   Anonim: tidak ada nama, email, atau nomor yang diminta maupun dikirim.
   Yang disimpan cuma pilihan, tanggal usulan, jenis perangkat, dan satu kode
   acak di HP kamu sendiri supaya satu orang tidak kehitung dua kali dan masih
   bisa ganti jawaban. */
(function () {
  'use strict';
  var C = window.POLL_CONFIG;
  var $ = function (s) { return document.querySelector(s); };

  var LS_ID = 'vcf26_poll_id';
  var LS_VOTE = 'vcf26_poll_vote';
  var LS_SND = 'vcf26_poll_sound';

  var state = { vote: null, date: '', sending: false };

  /* ---------- kode anonim, cuma hidup di HP yang dipakai ---------- */
  function voterId() {
    var v = '';
    try { v = localStorage.getItem(LS_ID) || ''; } catch (e) {}
    if (!v) {
      v = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
      try { localStorage.setItem(LS_ID, v); } catch (e) {}
    }
    return v;
  }
  function remember(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function recall(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }

  /* ================= musik: masuk pelan, keluar pelan, lalu mengulang =======
     Pakai Web Audio supaya naik turunnya suara juga jalan di iPhone, karena di
     sana .volume pada elemen audio memang diabaikan. Kalau browsernya tidak
     mendukung, baru jatuh ke cara biasa. */
  var FADE_IN = 1.6, FADE_OUT = 2.2, LOW = 0.12, FULL = 1;
  var sfx = $('#sfx'), sndOn = recall(LS_SND) !== 'off';
  var actx = null, gain = null, wired = false, playing = false, dipping = false, rafId = 0;

  function wire() {
    if (wired) return;
    wired = true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      actx = new AC();
      gain = actx.createGain();
      gain.gain.value = 0;
      actx.createMediaElementSource(sfx).connect(gain);
      gain.connect(actx.destination);
    } catch (e) { actx = null; gain = null; }
  }

  /** Geser suara ke `to` dalam `ms` milidetik, halus. */
  function ramp(to, ms) {
    if (gain && actx) {
      var t = actx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(to, t + Math.max(ms, 30) / 1000);
      return;
    }
    cancelAnimationFrame(rafId);                 // cadangan: tanpa Web Audio
    var from = sfx.volume, t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / Math.max(ms, 30));
      try { sfx.volume = from + (to - from) * k; } catch (e) {}
      if (k < 1) rafId = requestAnimationFrame(step);
    })(t0);
  }

  function startSfx() {
    if (!sndOn) return;
    wire();
    if (actx && actx.state === 'suspended') actx.resume();
    if (!gain) { try { sfx.volume = 0; } catch (e) {} }
    try {
      var p = sfx.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) { return; }
    playing = true; dipping = false;
    ramp(FULL, FADE_IN * 1000);
  }

  function stopSfx() {
    if (!playing) return;
    playing = false;
    ramp(0, 700);
    setTimeout(function () { if (!playing) { try { sfx.pause(); } catch (e) {} } }, 760);
  }

  /* Menjelang ujung lagu suaranya diturunkan, begitu mengulang dinaikkan lagi,
     jadi sambungannya tidak terdengar memotong. */
  sfx.addEventListener('timeupdate', function () {
    if (!playing) return;
    var d = sfx.duration;
    if (!isFinite(d) || d < FADE_OUT * 2) return;
    var left = d - sfx.currentTime;
    if (left <= FADE_OUT && !dipping) { dipping = true; ramp(LOW, left * 1000); }
    else if (left > FADE_OUT && dipping) { dipping = false; ramp(FULL, FADE_IN * 1000); }
  });

  function paintSnd() {
    var b = $('#snd');
    b.classList.toggle('off', !sndOn);
    b.setAttribute('aria-label', sndOn ? 'Matikan musik' : 'Nyalakan musik');
  }
  $('#snd').addEventListener('click', function () {
    sndOn = !sndOn;
    remember(LS_SND, sndOn ? 'on' : 'off');
    paintSnd();
    if (sndOn) startSfx(); else stopSfx();
  });
  paintSnd();

  /* ---------- hal-hal kecil ---------- */
  var tmo;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(tmo); tmo = setTimeout(function () { t.classList.remove('on'); }, 3400);
  }
  function show(id) {
    ['vVote', 'vDate', 'vDone'].forEach(function (v) {
      $('#' + v).classList.toggle('live', v === id);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function device() {
    var w = window.innerWidth, ua = navigator.userAgent;
    var os = /iPhone|iPad|iPod/i.test(ua) ? 'iOS'
      : /Android/i.test(ua) ? 'Android'
      : /Mac/i.test(ua) ? 'Mac' : /Windows/i.test(ua) ? 'Windows' : 'Lainnya';
    return (w < 700 ? 'HP' : w < 1024 ? 'Tablet' : 'Laptop') + ' / ' + os;
  }
  function iso(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  /** "2027-01-10" jadi "Minggu, 10 Januari 2027". Dirakit sendiri supaya
      hasilnya sama di semua HP, tidak ikut bahasa sistem. */
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function pretty(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
  }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cols = ['#34B780', '#09C682', '#ECFFF7', '#073F4C'];
    for (var i = 0; i < 16; i++) {
      var d = document.createElement('i');
      d.className = 'pop';
      d.style.left = (8 + Math.random() * 84) + 'vw';
      d.style.top = (-6 - Math.random() * 12) + 'vh';
      d.style.background = cols[i % cols.length];
      d.style.animationDelay = (Math.random() * 0.35) + 's';
      document.body.appendChild(d);
      setTimeout(function (el) { return function () { el.remove(); }; }(d), 2200);
    }
  }

  /* ---------- bicara ke Apps Script lewat JSONP ---------- */
  var jc = 0;
  function call(params, done, fail) {
    var name = '__poll_cb_' + (++jc) + '_' + Date.now();
    var s = document.createElement('script');
    var killed = false;
    var timer = setTimeout(function () { cleanup(); if (!killed) { killed = true; fail && fail('timeout'); } }, 15000);
    function cleanup() {
      clearTimeout(timer);
      try { delete window[name]; } catch (e) { window[name] = undefined; }
      if (s.parentNode) s.parentNode.removeChild(s);
    }
    window[name] = function (res) { if (killed) return; killed = true; cleanup(); done(res); };
    var q = [];
    for (var k in params) if (params.hasOwnProperty(k)) {
      q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    }
    q.push('callback=' + name);
    s.src = C.endpoint + '?' + q.join('&');
    s.onerror = function () { if (killed) return; killed = true; cleanup(); fail && fail('network'); };
    document.head.appendChild(s);
  }

  /* ---------- 1. pilihan voting ---------- */
  var host = $('#opts');
  C.options.forEach(function (o) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.dataset.id = o.id;
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
    b.innerHTML = '<img class="pic" src="' + o.pic + '" alt="">' +
      '<span class="lab">' + o.label + '<span class="note">' + o.note + '</span></span>' +
      '<span class="tickbox" aria-hidden="true"></span>';
    b.addEventListener('click', function () { pick(o.id); });
    host.appendChild(b);
  });

  function pick(id) {
    state.vote = id;
    [].forEach.call(host.children, function (b) {
      var on = b.dataset.id === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    startSfx();          // lagunya masuk pelan begitu dipilih, lalu mengulang
    confetti();
    var o = C.options.filter(function (x) { return x.id === id; })[0];
    $('#echo').textContent = 'Pilihan kamu: ' + o.label;
    setTimeout(function () { show('vDate'); }, 420);
  }

  /* ---------- 2. tanggal usulan ---------- */
  var inp = $('#exact'), box = inp.closest('.datebox');
  (function () {
    var a = new Date(); a.setDate(a.getDate() + (C.dateFrom || 0));
    var b = new Date(); b.setDate(b.getDate() + (C.dateDays || 180));
    inp.min = iso(a); inp.max = iso(b);
  })();
  function onDate() {
    state.date = inp.value || '';
    $('#prettyDate').textContent = state.date ? pretty(state.date) : '';
    if (state.date) {
      box.classList.remove('bad');
      $('#dateHint').classList.remove('bad');
      $('#dateHint').textContent = 'Satu tanggal aja, yang menurut kamu paling gampang.';
    }
  }
  inp.addEventListener('change', onDate);
  inp.addEventListener('input', onDate);
  $('#backBtn').addEventListener('click', function () { show('vVote'); });

  /* ---------- 3. kirim ---------- */
  $('#sendBtn').addEventListener('click', function () {
    if (state.sending) return;
    if (!state.date) {
      $('#dateHint').textContent = 'Isi dulu tanggalnya ya, satu aja.';
      $('#dateHint').classList.add('bad');
      box.classList.add('bad');
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    submit();
  });

  function labelOf(id) {
    var f = C.options.filter(function (x) { return x.id === id; })[0];
    return f ? f.label : '';
  }

  function submit() {
    if (!C.endpoint) {                 // belum ditempel alamat /exec-nya
      toast('Alamat tujuannya belum diisi. Lihat js/config.js.');
      return;
    }
    state.sending = true;
    $('#send').classList.add('on');
    var body = {
      poll: C.poll,
      sheet: C.sheet,
      voterId: voterId(),
      vote: state.vote,
      voteLabel: labelOf(state.vote),
      date: state.date,
      dateLabel: pretty(state.date),
      device: device()
    };
    call({ action: 'poll', pollPayload: JSON.stringify(body) }, function (res) {
      state.sending = false;
      $('#send').classList.remove('on');
      if (res && res.ok && res.stats) {
        remember(LS_VOTE, state.vote);
        finish(res.stats);
        toast(res.updated ? 'Jawaban kamu diperbarui.' : 'Suara kamu sudah masuk.');
      } else {
        toast(res && res.error ? 'Belum bisa dikirim. Script Apps Script-nya perlu diperbarui dulu.'
          : 'Gagal mengirim. Coba lagi sebentar ya.');
      }
    }, function () {
      state.sending = false;
      $('#send').classList.remove('on');
      toast('Koneksinya lagi putus. Coba lagi ya.');
    });
  }

  /* ---------- 4. layar hasil ---------- */
  function finish(stats) {
    $('#doneTitle').textContent = C.thanks[state.vote] || 'Makasih ya!';
    paintStats(stats);
    show('vDone');
    confetti();
  }

  function paintStats(st) {
    var bars = $('#bars');
    bars.innerHTML = '';
    var counts = (st && st.votes) || {};
    var total = 0;
    C.options.forEach(function (o) { total += (+counts[o.id] || 0); });
    if (!total) total = 1;

    C.options.forEach(function (o) {
      var n = +counts[o.id] || 0;
      var pct = Math.round(n / total * 100);
      var mine = state.vote === o.id;
      var d = document.createElement('div');
      d.className = 'bar' + (mine ? ' mine' : '');
      d.innerHTML = '<div class="brow"><span class="bname"><img src="' + o.pic + '" alt="">' +
        '<span>' + o.label + (mine ? '<span class="me">pilihan kamu</span>' : '') + '</span></span>' +
        '<span class="bpct">' + pct + '%</span></div>' +
        '<span class="btrack"><i class="bfill"></i></span>';
      bars.appendChild(d);
      setTimeout(function () { d.querySelector('.bfill').style.width = Math.max(pct, 2) + '%'; }, 60);
    });

    var real = (st && st.total) || 0;
    $('#total').textContent = real
      ? real + (real === 1 ? ' orang sudah voting' : ' orang sudah ikut voting')
      : 'Kamu yang pertama voting. Ajak yang lain ya.';

    var w = $('#winner');
    var top = st && st.topDate && pretty(st.topDate);
    if (top) {
      w.classList.remove('hide');
      w.innerHTML = 'Tanggal yang paling banyak diusulin sejauh ini: <b>' + top + '</b>' +
        (st.topDateCount > 1 ? ' (' + st.topDateCount + ' suara)' : '') + '.';
    } else {
      w.classList.add('hide');
    }
  }

  $('#againBtn').addEventListener('click', function () {
    show('vVote');
    toast('Pilih lagi, nanti jawaban lama kamu ditimpa.');
  });

  $('#shareBtn').addEventListener('click', function () {
    var url = location.href.split('#')[0].split('?')[0];
    var txt = 'Mau belajar molecular docking tanpa ngoding bareng Dandy? Voting dulu di sini:';
    if (navigator.share) {
      navigator.share({ title: 'Voting belajar docking', text: txt, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { toast('Link-nya sudah disalin.'); },
        function () { toast(url); });
    } else {
      toast(url);
    }
  });

  /* ---------- kalau sudah pernah voting dari HP ini ---------- */
  var was = recall(LS_VOTE);
  if (was && C.options.some(function (o) { return o.id === was; })) {
    state.vote = was;
    $('#voteHint').textContent = 'Kamu sudah pernah voting dari perangkat ini. Pilih lagi kalau mau ganti jawaban.';
    [].forEach.call(host.children, function (b) {
      if (b.dataset.id === was) { b.classList.add('on'); b.setAttribute('aria-checked', 'true'); }
    });
    if (C.endpoint) call({ action: 'stats', poll: C.poll, sheet: C.sheet }, function (res) {
      if (res && res.ok && res.stats) {
        $('#doneTitle').textContent = 'Kamu sudah voting';
        paintStats(res.stats);
        show('vDone');
      }
    }, function () {});
  }
})();
