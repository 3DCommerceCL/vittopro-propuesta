(function () {
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var escritorio = window.matchMedia('(min-width: 961px)');
  var header = document.getElementById('header');
  var wsp = document.querySelector('.wsp');
  function alScroll() { header.classList.toggle('compacto', window.scrollY > 40); wsp.classList.toggle('visible', window.scrollY > 420); }
  alScroll(); window.addEventListener('scroll', alScroll, { passive: true });
  var hamb = document.getElementById('hamburguesa');
  function cerrarMovil() {
    header.classList.remove('menu-abierto'); hamb.setAttribute('aria-expanded', 'false');
    hamb.setAttribute('aria-label', 'Abrir menú'); document.body.style.overflow = '';
  }
  hamb.addEventListener('click', function () {
    var abrir = !header.classList.contains('menu-abierto');
    header.classList.toggle('menu-abierto', abrir);
    hamb.setAttribute('aria-expanded', String(abrir));
    hamb.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = abrir ? 'hidden' : '';
  });
  document.querySelectorAll('#menu-panel a').forEach(function (a) { a.addEventListener('click', cerrarMovil); });
  var items = document.querySelectorAll('.menu > li');
  function cerrarTodos(salvo) {
    items.forEach(function (li) {
      if (li === salvo) return; li.classList.remove('abierto');
      var b = li.querySelector(':scope > button'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  items.forEach(function (li) {
    var boton = li.querySelector(':scope > button'); if (!boton) return;
    var t;
    function abrir(si) { li.classList.toggle('abierto', si); boton.setAttribute('aria-expanded', String(si)); }
    boton.addEventListener('click', function () { var si = !li.classList.contains('abierto'); cerrarTodos(li); abrir(si); });
    li.addEventListener('mouseenter', function () { if (!escritorio.matches) return; clearTimeout(t); cerrarTodos(li); abrir(true); });
    li.addEventListener('mouseleave', function () { if (!escritorio.matches) return; t = setTimeout(function () { abrir(false); }, 160); });
    li.addEventListener('focusout', function (e) { if (escritorio.matches && !li.contains(e.relatedTarget)) abrir(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var abierto = document.querySelector('.menu > li.abierto > button');
    cerrarTodos(); if (abierto) abierto.focus();
    if (header.classList.contains('menu-abierto')) { cerrarMovil(); hamb.focus(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.menu')) cerrarTodos(); });
  var hero = document.querySelector('.hero[aria-roledescription]');
  if (hero) (function () {
  var diapos = hero.querySelectorAll('.diapo');
  var puntos = hero.querySelector('.puntos');
  var actual = 0, timer = null, pausado = reducir, DUR = 6500;
  diapos.forEach(function (d, i) {
    var b = document.createElement('button'); b.type = 'button';
    b.setAttribute('aria-label', 'Ir a la diapositiva ' + (i + 1));
    b.addEventListener('click', function () { ir(i, true); });
    puntos.appendChild(b);
  });
  var botones = puntos.querySelectorAll('button');
  function ir(n, manual) {
    actual = (n + diapos.length) % diapos.length;
    diapos.forEach(function (d, i) {
      var si = i === actual; d.classList.toggle('activa', si); d.setAttribute('aria-hidden', String(!si));
      d.querySelectorAll('a').forEach(function (a) { a.tabIndex = si ? 0 : -1; });
      var img = d.querySelector('img'); if (si && img.loading === 'lazy') img.loading = 'eager';
    });
    botones.forEach(function (b, i) {
      b.setAttribute('aria-current', String(i === actual));
      if (i === actual) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
    });
    var sig = diapos[(actual + 1) % diapos.length].querySelector('img'); if (sig.loading === 'lazy') sig.loading = 'eager';
    programar();
  }
  function programar() { clearTimeout(timer); if (!pausado) timer = setTimeout(function () { ir(actual + 1); }, DUR); }
  hero.style.setProperty('--duracion', DUR + 'ms');
  document.getElementById('siguiente').addEventListener('click', function () { ir(actual + 1, true); });
  document.getElementById('anterior').addEventListener('click', function () { ir(actual - 1, true); });
  var bPausa = document.getElementById('pausa');
  function ponerPausa(si) {
    pausado = si; hero.classList.toggle('pausado', si);
    bPausa.setAttribute('aria-label', si ? 'Reanudar carrusel' : 'Pausar carrusel');
    bPausa.innerHTML = si ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
                          : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>';
    programar();
  }
  bPausa.addEventListener('click', function () { ponerPausa(!pausado); });
  hero.addEventListener('mouseenter', function () { if (!pausado) { clearTimeout(timer); hero.classList.add('pausado'); } });
  hero.addEventListener('mouseleave', function () { if (!pausado) { hero.classList.remove('pausado'); ir(actual); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else programar(); });
  var x0 = null;
  hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) ir(actual + (dx < 0 ? 1 : -1), true);
  });
  if (reducir) ponerPausa(true);
  ir(0);
  })();
  var cinta = document.getElementById('cinta');
  if (cinta) Array.prototype.slice.call(cinta.children).forEach(function (li) {
    var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('img').alt = ''; cinta.appendChild(c);
  });
  function contar(el) {
    var fin = +el.dataset.contar, t0 = null;
    function paso(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(paso); }
    el.textContent = '0'; requestAnimationFrame(paso);
  }
  document.querySelectorAll('.escalonado').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (h, i) { h.style.setProperty('--i', i); });
  });
  if ('IntersectionObserver' in window && !reducir) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target, raiz = e.rootBounds ? e.rootBounds.height : innerHeight;
        if (e.isIntersecting && (e.intersectionRatio >= 0.12 || e.intersectionRect.height > raiz * 0.25)) {
          el.classList.add('visible');
          if (!el.dataset.contado) { el.dataset.contado = 1; el.querySelectorAll('[data-contar]').forEach(contar); }
        } else if (!e.isIntersecting) {
          el.classList.remove('visible');
          el.classList.toggle('arriba', e.boundingClientRect.top < 0);
        }
      });
    }, { threshold: [0, 0.12, 0.25], rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.aparece').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.aparece').forEach(function (el) { el.classList.add('visible'); });
  }
  var filtros = document.querySelectorAll('.filtros button');
  filtros.forEach(function (b) {
    b.addEventListener('click', function () {
      filtros.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      var f = b.dataset.filtro;
      document.querySelectorAll('.producto').forEach(function (p) {
        p.classList.toggle('oculto', f !== 'todo' && p.dataset.cat.split(' ').indexOf(f) < 0);
      });
    });
  });
  document.querySelectorAll('form[data-cotizar]').forEach(function (f) {
    function mensaje() {
      var lineas = ['Hola VittoPro, quiero cotizar.', 'Nombre: ' + f.nombre.value.trim()];
      if (f.empresa && f.empresa.value.trim()) lineas.push('Empresa: ' + f.empresa.value.trim());
      if (f.tipo) lineas.push('Necesito: ' + f.tipo.value);
      if (f.cantidad && f.cantidad.value.trim()) lineas.push('Cantidad aprox.: ' + f.cantidad.value.trim());
      if (f.fecha && f.fecha.value) lineas.push('Fecha de entrega: ' + f.fecha.value.split('-').reverse().join('-'));
      if (f.detalle && f.detalle.value.trim()) lineas.push('Detalle: ' + f.detalle.value.trim());
      return lineas;
    }
    function valido() {
      if (f.nombre.value.trim()) { f.nombre.setCustomValidity(''); return true; }
      f.nombre.setCustomValidity('Escribe tu nombre'); f.nombre.reportValidity(); f.nombre.focus(); return false;
    }
    f.nombre.addEventListener('input', function () { f.nombre.setCustomValidity(''); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!valido()) return;
      window.open('https://wa.me/56950832436?text=' + encodeURIComponent(mensaje().join('\n')), '_blank', 'noopener');
    });
    var correo = f.querySelector('[data-correo]');
    if (correo) correo.addEventListener('click', function () {
      if (!valido()) return;
      var asunto = 'Cotización' + (f.empresa && f.empresa.value.trim() ? ' · ' + f.empresa.value.trim() : '');
      location.href = 'mailto:contacto@vittopro.cl?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(mensaje().join('\n'));
    });
  });
  var pedido = new URLSearchParams(location.search).get('producto');
  var fp = document.querySelector('form[data-cotizar]');
  if (pedido && fp && fp.detalle && !fp.detalle.value) fp.detalle.value = 'Me interesa: ' + pedido.slice(0, 120);
  var visor = document.getElementById('visor');
  if (visor && visor.showModal) {
    var fotos = Array.prototype.slice.call(document.querySelectorAll('[data-ampliar]')), iv = 0;
    var vImg = visor.querySelector('img'), vTxt = visor.querySelector('figcaption');
    function mostrar(i) {
      iv = (i + fotos.length) % fotos.length; var a = fotos[iv];
      vImg.src = a.getAttribute('href'); vImg.alt = a.querySelector('img').alt; vTxt.textContent = a.dataset.ampliar || a.querySelector('img').alt;
    }
    fotos.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); mostrar(i); visor.showModal(); }); });
    visor.querySelector('.v-cerrar').addEventListener('click', function () { visor.close(); });
    visor.querySelector('.v-ant').addEventListener('click', function () { mostrar(iv - 1); });
    visor.querySelector('.v-sig').addEventListener('click', function () { mostrar(iv + 1); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
    visor.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostrar(iv - 1); if (e.key === 'ArrowRight') mostrar(iv + 1); });
  }
  document.querySelectorAll('[data-copiar]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = b.dataset.copiar || location.href, txt = b.textContent;
      function listo() { b.textContent = '¡Enlace copiado!'; setTimeout(function () { b.textContent = txt; }, 1800); }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(listo, function () { prompt('Copia el enlace:', url); });
      else prompt('Copia el enlace:', url);
    });
  });
  (function () {
    var sub = document.getElementById('sub-novedades');
    var grilla = document.querySelector('#novedades .novedades');
    var script = document.querySelector('script[src*="js/vittopro.js"]');
    if (!script || document.querySelector('link[rel="https://api.w.org/"]') || (!sub && !grilla) || !window.fetch) return;
    var base = script.src.replace(/js\/vittopro\.js.*$/, '');
    var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    function texto(html) { return new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim(); }
    function palabras(t, n) { var p = t.split(/\s+/); return p.length > n ? p.slice(0, n).join(' ') + '…' : t; }
    function el(tag, clase, txt) { var e = document.createElement(tag); if (clase) e.className = clase; if (txt != null) e.textContent = txt; return e; }
    fetch(base + 'wp-json/wp/v2/posts?per_page=4&_embed=wp:featuredmedia', { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (notas) {
        if (!Array.isArray(notas) || !notas.length) return;
        notas = notas.map(function (n) {
          var f = new Date(n.date), mes = MESES[f.getMonth()];
          var media = n._embedded && n._embedded['wp:featuredmedia'] && n._embedded['wp:featuredmedia'][0];
          var tam = media && media.media_details && media.media_details.sizes || {};
          var img = (tam['vp-tarjeta'] || tam.medium_large || tam.large || {}).source_url || (media && media.source_url);
          return { link: n.link, titulo: texto(n.title.rendered), fecha: n.date.slice(0, 10),
            corta: f.getDate() + ' ' + mes.slice(0, 3) + ' ' + f.getFullYear(),
            mes: mes.charAt(0).toUpperCase() + mes.slice(1) + ' ' + f.getFullYear(),
            resumen: palabras(texto(n.excerpt.rendered), 16), img: img, alt: media ? media.alt_text || '' : '' };
        });
        if (sub) {
          sub.querySelectorAll('a:not(:last-child)').forEach(function (a) { a.remove(); });
          notas.forEach(function (n) {
            var a = el('a'); a.href = n.link; a.textContent = n.titulo; a.appendChild(el('small', null, n.mes));
            sub.insertBefore(a, sub.lastElementChild);
          });
        }
        if (grilla) {
          grilla.textContent = '';
          notas.forEach(function (n, i) {
            var a = el('a', 'nota aparece visible'); a.href = n.link;
            if (i) a.dataset.retraso = i;
            var fig = el('figure');
            if (n.img) { var im = el('img'); im.src = n.img; im.alt = n.alt; im.loading = 'lazy'; im.width = 811; im.height = 507; fig.appendChild(im); }
            var d = el('div'), t = el('time', null, n.corta); t.setAttribute('datetime', n.fecha);
            d.appendChild(t); d.appendChild(el('h3', null, n.titulo)); d.appendChild(el('p', null, n.resumen)); d.appendChild(el('span', 'mas', 'Leer más →'));
            a.appendChild(fig); a.appendChild(d); grilla.appendChild(a);
          });
        }
      })
      .catch(function () {  });
  })();
  (function () {
    var v = document.querySelector('.vitrina-3d');
    if (!v) return;
    var mv = v.querySelector('model-viewer');
    var pie = v.querySelector('.vitrina-pie');
    var botones = [].slice.call(v.querySelectorAll('.vitrina-botones button'));
    var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cargada = false, actual = 0, tocado = false, manual = false, visible = false, reloj = null, respaldo = null;
    var t0 = Date.now();
    if (!quieto) setInterval(function () {
      if (manual || !visible || document.hidden || !mv.loaded || mv.classList.contains('cambiando')) return;
      var o = botones[actual].getAttribute('data-orbita').split(' ');
      mv.cameraOrbit = (parseFloat(o[0]) + 30 * Math.sin((Date.now() - t0) / 1600)).toFixed(1) + 'deg ' + o[1] + ' ' + o[2];
    }, 50);
    function cargar() {
      if (cargada) return;
      cargada = true;
      var s = document.createElement('script');
      s.type = 'module';
      s.src = v.getAttribute('data-lib');
      document.head.appendChild(s);
    }
    function mostrar() { mv.classList.remove('cambiando'); clearTimeout(respaldo); }
    function elegir(i) {
      if (i === actual) return;
      actual = i;
      var b = botones[i];
      botones.forEach(function (x, k) { x.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      pie.querySelector('strong').textContent = b.getAttribute('data-nombre');
      pie.querySelector('span').textContent = b.getAttribute('data-detalle');
      mv.classList.add('cambiando');
      setTimeout(function () {
        var p = mv.querySelector('img[slot="poster"]');
        if (p) { p.src = b.getAttribute('data-poster'); p.alt = b.getAttribute('data-alt'); }
        mv.setAttribute('alt', b.getAttribute('data-alt'));
        mv.setAttribute('camera-orbit', b.getAttribute('data-orbita'));
        mv.setAttribute('src', b.getAttribute('data-src'));
        respaldo = setTimeout(mostrar, 2500);  // si el modelo tarda o no carga, igual vuelve a verse el visor
      }, 320);
    }
    mv.addEventListener('load', function () { if (mv.jumpCameraToGoal) mv.jumpCameraToGoal(); mostrar(); });
    function parar() { tocado = true; if (reloj) { clearInterval(reloj); reloj = null; } }
    if (!quieto) reloj = setInterval(function () {
      if (!tocado && visible && !document.hidden) elegir((actual + 1) % botones.length);
    }, 7000);
    botones.forEach(function (b, i) {
      b.addEventListener('click', function () { parar(); cargar(); elegir(i); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var k = (i + d + botones.length) % botones.length;
        botones[k].focus(); botones[k].click();
      });
    });
    function aMano() { manual = true; parar(); }
    mv.addEventListener('pointerdown', aMano);
    mv.addEventListener('wheel', aMano, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visible = e.isIntersecting; if (visible) cargar(); });
      }, { rootMargin: '250px 0px' }).observe(v);
    } else { visible = true; cargar(); }
  })();
  document.getElementById('anio').textContent = new Date().getFullYear();
})();
