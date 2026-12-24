/* Xova home page: language, the scroll that drives the stage, and the plain screen strip. */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Language ----------
     English is written in the HTML. The other languages are here. */
  const TEXT = {
    en: {},
    tr: {
      title: 'Xova Software: mobil uygulamalar ve oyunlar',
      description: 'Xova bağımsız bir yazılım stüdyosu. Fotoğraf onarımından bitki bakımına, mesajlarla anlatılan bir korku hikâyesine kadar App Store’da on uygulama ve oyun.',
      skip: 'Stüdyo bölümüne geç', menu: 'Menü', studio: 'Stüdyo', support: 'Destek', privacy: 'Gizlilik', terms: 'Koşullar', contact: 'İletişim',
      pause: 'Animasyonu durdur', dock: 'Uygulamalar ve oyunlar', apps: 'Uygulamalar', games: 'Oyunlar', store: 'App Store’da incele',
      intro: 'Xova bağımsız bir yazılım stüdyosu.\nUygulama ve oyun yapıyoruz.',
      invite: 'On tanesi App Store’da. Aşağıdan birini seç ya da kaydırmaya devam et: dört harf sana onu canlandırsın.',
      pixivo: 'Eski aile fotoğraflarını onarır, renklendirir, netleştirir; istersen kısa bir videoyla canlandırır. Abonelik yok.',
      setwise: 'Antrenman sırasında geçen haftaki ağırlığını ve tekrarını gösterir, her seti kaydeder, sırada ne deneyeceğine karar vermene yardım eder. 700’den fazla egzersiz var, kendininkini de ekleyebilirsin.',
      tatarai: 'Bitkinin fotoğrafını çek. TatarAI türünü, sorununu ve sırada ne yapman gerektiğini söyler; önerilerini bölgene ve mevsime göre verir.',
      xovapdf: 'Kâğıdı tarayıp içinde arama yapılabilen PDF’e çevirir. Word, Excel ve fotoğrafları dönüştürür; birleştirir, böler, sıkıştırır, şifreler. Hepsi telefonunda, internetsiz.',
      ciftligim: 'Tarlalarını haritada çiz, bitki sağlığını uydudan izle; ekimi, hasadı, geliri ve gideri tek yerde tut.',
      lumira: 'Altı yapay zekâ eğitmeniyle yedi dilde sesli pratik yap. Kahve sipariş et, iş görüşmesine gir, konuşma bitince hatalarını düzeltilmiş gör.',
      earlyaccessempire: 'Garajda başla, kampüse taşın. Oyun çıkar, ekip kur, trendleri yakala; sen yokken de kazanmaya devam et. Reklamsız, internetsiz oynanır.',
      gecevardiyasi: 'Mesajlarla anlatılan bir korku hikâyesi. Saat 02.14, boşaltılmış bir köyden 112’ye mesaj geliyor. Operatör sensin. Zeynep’e ne yazacaksın? İlk bölüm ücretsiz.',
      consolecafe: 'Boş bir dükkândan ikinci şubeye uzanan bir konsol kafe işlet. Müşteriyi karşıla, masayı kur, ödemeyi al, turnuva düzenle.',
      stackhunter: 'Para dolu bir çukurun başındasın. Elle, kovayla, kürekle, vakumla topla; sayma makinesini besle, sıralamada yarış.',
      statement: 'Biz Xova, mobil uygulamalar ve oyunlar geliştiren bağımsız bir yazılım stüdyosuyuz. Özenli tasarımı ve akıllı teknolojiyi gündelik işlere koşuyoruz.',
      screens: 'Harflerin arkasında', previous: 'Önceki ekranlar', next: 'Sonraki ekranlar', shot: '{} ekran görüntüsü', tutor: 'Lumira AI’daki yapay zekâ eğitmenlerinden biri',
      help: 'Destek, gizlilik ve koşullar', pick: 'Uygulamanı v’nin içinden seç.',
      write: 'Bir sorun, bir iş birliği ya da aklından çıkmayan bir fikir mi var? Bize yaz.', copy: 'Adresi kopyala', copied: 'Kopyalandı'
    },
    de: {
      title: 'Xova Software: mobile Apps und Spiele',
      description: 'Xova ist ein unabhängiges Softwarestudio. Zehn Apps und Spiele im App Store, von der Fotorestaurierung über Pflanzenpflege bis zur Horrorgeschichte in Textnachrichten.',
      skip: 'Zum Studio springen', menu: 'Menü', studio: 'Studio', support: 'Support', privacy: 'Datenschutz', terms: 'AGB', contact: 'Kontakt',
      pause: 'Animation anhalten', dock: 'Apps und Spiele', apps: 'Apps', games: 'Spiele', store: 'Im App Store ansehen',
      intro: 'Xova ist ein unabhängiges Softwarestudio.\nWir machen Apps und Spiele.',
      invite: 'Zehn davon gibt es im App Store. Wähle unten eine aus oder scroll weiter: Die vier Buchstaben spielen sie dir vor.',
      pixivo: 'Restauriert, koloriert und schärft alte Familienfotos und erweckt sie als kurze Videos zum Leben. Kein Abo.',
      setwise: 'Zeigt dir beim Training Gewicht und Wiederholungen vom letzten Mal, protokolliert jeden Satz und hilft dir zu entscheiden, was du als Nächstes versuchst. Über 700 Übungen, eigene kannst du ergänzen.',
      tatarai: 'Fotografiere eine Pflanze. TatarAI sagt dir, was es ist, was ihr fehlt und was als Nächstes zu tun ist, passend zu Region und Jahreszeit.',
      xovapdf: 'Scannt Papier in durchsuchbare PDFs, wandelt Word, Excel und Fotos um, führt zusammen, teilt, komprimiert und schützt mit Passwort. Alles offline auf deinem iPhone.',
      ciftligim: 'Zeichne deine Felder auf der Karte ein, verfolge die Pflanzengesundheit per Satellit und halte Aussaat, Ernte, Einnahmen und Ausgaben an einem Ort fest.',
      lumira: 'Übe laut sprechen mit sechs KI-Tutoren in sieben Sprachen. Bestell einen Kaffee, besteh ein Vorstellungsgespräch und sieh danach deine Fehler korrigiert.',
      earlyaccessempire: 'Fang in einer Garage an und leite am Ende einen Campus. Mach Spiele, stell ein Team ein, erwisch die Trends und verdiene weiter, während du weg bist. Ohne Werbung, auch offline.',
      gecevardiyasi: 'Eine Horrorgeschichte in Textnachrichten. Um 02:14 Uhr erreicht den Notruf 112 eine Nachricht aus einem evakuierten Dorf. Du sitzt am Pult. Was schreibst du Zeynep? Kapitel eins ist kostenlos.',
      consolecafe: 'Führe ein Konsolencafé vom leeren Raum bis zur zweiten Filiale. Kunden begrüßen, Tische ausstatten, kassieren, Turniere veranstalten.',
      stackhunter: 'Du stehst vor einer Grube voller Geld. Hol es mit Hand, Eimer, Schaufel oder Sauger heraus, füttere die Zählmaschine und jage die Bestenliste.',
      statement: 'Wir sind Xova, ein unabhängiges Softwarestudio für Apps und Spiele. Durchdachtes Design und intelligente Technik, eingesetzt für ganz alltägliche Dinge.',
      screens: 'Hinter den Buchstaben', previous: 'Vorherige Screens', next: 'Nächste Screens', shot: 'Screenshot von {}', tutor: 'Eine der KI-Tutorinnen in Lumira AI',
      help: 'Support, Datenschutz und AGB', pick: 'Hol deine App aus dem v.',
      write: 'Eine Frage, eine Zusammenarbeit oder eine Idee, die dich nicht loslässt? Schreib uns.', copy: 'Adresse kopieren', copied: 'Kopiert'
    }
  };
  $$('[data-i18n]').forEach(el => { TEXT.en[el.dataset.i18n] = el.textContent; });
  $$('[data-i18n-label]').forEach(el => { TEXT.en[el.dataset.i18nLabel] = el.getAttribute('aria-label'); });
  Object.assign(TEXT.en, { title: document.title, description: $('meta[name="description"]').content, shot: 'Screenshot of {}', tutor: 'One of the AI tutors in Lumira AI', copied: 'Copied' });

  /* Words the letters use, on stage and in the rooms after it. */
  const WORDS = {
    en: { plant: ['Sunflower', 'Helianthus annuus'], leaf: ['Leaf spot'], pages: '4 pages, 1 PDF', area: ['1.2 ha', '1.8 ha', '0.9 ha', '1.5 ha'], stages: ['Garage', 'Office', 'Campus'], night: ['hello', 'is anyone there'], emptied: n => `${n}% emptied`,
      who: 'We’re Xova, an independent software studio making mobile apps and games.', design: ['thoughtful', 'design'], tech: ['intelligent', 'technology'], both: 'We put both to work on everyday things.' },
    tr: { plant: ['Ayçiçeği', 'Helianthus annuus'], leaf: ['Yaprak lekesi'], pages: '4 sayfa, 1 PDF', area: ['12 dönüm', '18 dönüm', '9 dönüm', '15 dönüm'], stages: ['Garaj', 'Ofis', 'Kampüs'], night: ['merhaba', 'orada biri var mı'], emptied: n => `%${n} boşaldı`,
      who: 'Biz Xova, mobil uygulamalar ve oyunlar geliştiren bağımsız bir yazılım stüdyosuyuz.', design: ['özenli', 'tasarım'], tech: ['akıllı', 'teknoloji'], both: 'İkisini de gündelik işlere koşuyoruz.' },
    de: { plant: ['Sonnenblume', 'Helianthus annuus'], leaf: ['Blattflecken'], pages: '4 Seiten, 1 PDF', area: ['1,2 ha', '1,8 ha', '0,9 ha', '1,5 ha'], stages: ['Garage', 'Büro', 'Campus'], night: ['hallo', 'ist da jemand'], emptied: n => `${n} % geleert`,
      who: 'Wir sind Xova, ein unabhängiges Softwarestudio für Apps und Spiele.', design: ['durchdachtes', 'Design'], tech: ['intelligente', 'Technik'], both: 'Beides setzen wir für ganz alltägliche Dinge ein.' }
  };

  const store = {
    get() { try { return localStorage.getItem('xova-lang'); } catch { return null; } },
    set(v) { try { localStorage.setItem('xova-lang', v); } catch { /* private mode */ } }
  };
  const known = v => (TEXT[v] ? v : null);
  let lang = known(new URLSearchParams(location.search).get('lang')) || known(store.get()) || known((navigator.language || '').slice(0, 2)) || 'en';

  function translate() {
    const t = TEXT[lang];
    root.lang = lang;
    document.title = t.title;
    $('meta[name="description"]').content = t.description;
    $('link[rel="canonical"]').href = 'https://xovaapps.com/' + (lang === 'en' ? '' : '?lang=' + lang);
    $$('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n]; });
    $$('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t[el.dataset.i18nLabel]));
    $$('[data-shot]').forEach(el => { el.alt = el.dataset.shot === 'Lumira AI' ? t.tutor : t.shot.replace('{}', el.dataset.shot); });
    $$('a[data-tr]').forEach(a => { a.dataset.en ??= a.getAttribute('href'); a.href = lang === 'tr' ? a.dataset.tr : a.dataset.en; });
    $$('.langs a').forEach(a => (a.hreflang === lang ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  $$('.langs a').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    lang = a.hreflang;
    store.set(lang);
    try { history.replaceState(null, '', '?lang=' + lang + location.hash); } catch { /* sandboxed */ }
    translate();
    stage?.words(WORDS[lang]);
    solos?.words();
  }));

  /* ---------- Stage ---------- */
  const HERO = .6, ACT = .8, EXIT = 1.1;
  const acts = $('.acts'), stageEl = $('.stage'), panels = $$('.panel'), links = $$('.dock a');
  const below = $$('main > section:not(.acts), footer');
  const ids = links.map(a => a.hash.slice(1)), last = ids.length - 1;
  const theme = $('meta[name="theme-color"]');
  const able = !!(window.createStage && window.createSolos && window.Path2D && CanvasRenderingContext2D.prototype.roundRect);
  const tall = matchMedia('(min-height: 500px)');
  let stage = null, solos = null, live = false, night = false, preview = null, index = -1, exit = 0, timer = 0, unit = 0, place = null;

  const jump = top => scrollTo({ top, behavior: 'instant' });

  /* The stage needs some height. A phone turned sideways gets the plain list, and the stage again once it is upright. */
  function fit() {
    const on = able && tall.matches, from = place, was = live;
    live = on;
    root.classList.toggle('live', on);
    root.classList.toggle('flat', !on);
    if (on) {
      stage ??= window.createStage({
        canvas: $('canvas', stageEl), frame: $('.box'), words: WORDS[lang],
        onNight: v => { night = v; dress(); }
      });
    }
    root.style.setProperty('--w', on ? stage.measure() + 'px' : 'var(--page)');
    const solo = on && !stage.calm;
    root.classList.toggle('solo', solo);
    if (solo) solos ??= window.createSolos({ t: () => TEXT[lang], words: () => WORDS[lang] });
    solos?.fit(solo);
    if (from && (on !== was || (on && unit !== stageEl.offsetHeight))) restore(from, was);
    unit = stageEl.offsetHeight;
    follow();
  }
  /* A new window size keeps the reader at the same act, or at the same line further down. */
  function restore({ el, part, u, act, end }, was) {
    if (end) jump(root.scrollHeight);
    else if (el) { const r = el.getBoundingClientRect(); jump(scrollY + r.top + part * r.height); }
    else if (live && was) jump(u * stageEl.offsetHeight);
    else if (live || act < 0) go(act);
    else panels[act + 1].scrollIntoView({ behavior: 'instant' });
  }
  function dress() {
    acts.classList.toggle('night', live && night);
    theme.content = exit > .64 ? '#FFFFFF' : live && night ? '#030818' : '#1B55EC';
  }
  function show() {
    const i = preview ?? index;
    stage?.show(ids[i] || 'rest');
    panels.forEach((p, n) => p.classList.toggle('is-on', n === i + 1));
    links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  function follow() {
    const u = live ? scrollY / stageEl.offsetHeight : 0, end = HERO + ACT * ids.length;
    const passed = live ? Math.floor((u - HERO) / ACT) : panels.filter(p => p.getBoundingClientRect().top < innerHeight * .4).length - 2;
    const act = clamp(passed, -1, last), el = below.filter(s => s.getBoundingClientRect().top <= 0).pop(), r = el?.getBoundingClientRect();
    place = { el, part: r ? -r.top / r.height : 0, u, act, end: scrollY + innerHeight > root.scrollHeight - 3 };
    exit = live && !stage.calm ? clamp((u - end) / EXIT, 0, 1) : 0;
    stage?.exit(exit);
    stageEl.classList.toggle('leaving', exit > .04);
    index = !live || exit > 0 ? -1 : act;
    dress();
    show();
  }
  function go(i) {
    jump(live && i >= 0 ? (HERO + ACT * (i + .4)) * stageEl.offsetHeight : 0);
    follow();
  }
  function arrive() {
    const id = location.hash.slice(1), i = id === 'apps' ? 0 : ids.indexOf(id);
    if (live && i >= 0) requestAnimationFrame(() => go(i));
  }

  /* Fonts, icons and app screens are made ready behind the loading screen, and quietly when there is none. */
  async function ready(font) {
    const loader = window.loader, icons = links.map(a => $('img', a)), all = 1 + icons.length + 10;
    let n = 0;
    const step = () => loader?.to(.2 + .8 * ++n / all);
    if (loader) {
      stage?.pause(true);
      loader.then(() => stage?.pause($('.pause').getAttribute('aria-pressed') === 'true'));
    }
    await Promise.all([font, ...icons.map(i => (i.decode ? i.decode().catch(() => {}) : 0))].map(p => Promise.resolve(p).then(step)));
    if (solos && !loader) await new Promise(r => (window.requestIdleCallback || setTimeout)(r));
    await solos?.prepare(step);
    loader?.to(1);
  }

  translate();
  fit();
  arrive();
  addEventListener('resize', fit);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', fit);
  addEventListener('hashchange', arrive);
  /* Scrolling wins over a preview, or the stage would stick while the pointer rests on the dock. */
  addEventListener('scroll', () => { clearTimeout(timer); preview = null; follow(); }, { passive: true });

  if (able) {
    new ResizeObserver(() => { if (live) root.style.setProperty('--w', stage.measure() + 'px'); }).observe($('.box'));
    const font = document.fonts?.load('700 20px Manrope', 'aığşİ').then(() => { stage?.words(WORDS[lang]); solos?.words(); }, () => {});
    ready(font);

    links.forEach((a, i) => {
      a.addEventListener('click', e => {
        if (!live || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        preview = null;
        try { history.replaceState(null, '', a.hash); } catch { /* sandboxed */ }
        go(i);
      });
      a.addEventListener('pointerenter', e => {
        if (!live || e.pointerType !== 'mouse') return;
        clearTimeout(timer);
        timer = setTimeout(() => { preview = i; show(); }, 130);
      });
    });
    $('.dock').addEventListener('pointerleave', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { preview = null; show(); }, 220);
    });
    /* The keyboard brings its own act on stage, and brings the stage back when it has already left. */
    panels.forEach((p, n) => p.addEventListener('focusin', () => { if (live && !p.classList.contains('is-on')) go(n - 1); }));
    $('.dock').addEventListener('focusin', () => { if (live && exit > 0) go(last); });
    addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!live || !step || e.metaKey || e.ctrlKey || e.altKey || exit > 0 || scrollY > acts.offsetHeight || e.target.closest?.('.strip')) return;
      e.preventDefault();
      go(clamp(index + step, -1, last));
    });
    const pause = $('.pause');
    pause.addEventListener('click', () => {
      const on = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', on);
      stage.pause(on);
    });
  }

  /* ---------- Address ---------- */
  const copy = $('.copy');
  copy.addEventListener('click', async () => {
    const address = $('.mail').getAttribute('aria-label');
    try { await navigator.clipboard.writeText(address); } catch {
      const field = Object.assign(document.createElement('textarea'), { value: address });
      document.body.append(field); field.select();
      const done = document.execCommand('copy');
      field.remove(); copy.focus();
      if (!done) return;
    }
    copy.textContent = TEXT[lang].copied;
    setTimeout(() => { copy.textContent = TEXT[lang].copy; }, 1800);
  });

  /* ---------- Screens ---------- */
  const strip = $('.strip'), steps = $$('[data-step]');
  const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const ends = () => {
    steps[0].disabled = strip.scrollLeft < 8;
    steps[1].disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 8;
  };
  steps.forEach(b => b.addEventListener('click', () => strip.scrollBy({ left: b.dataset.step * strip.clientWidth * .7, behavior: smooth() })));
  strip.addEventListener('scroll', ends, { passive: true });
  addEventListener('resize', ends);
  ends();
})();
