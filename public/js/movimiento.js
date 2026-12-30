// public/js/movimiento.js — movimiento e interacción del sitio (código propio, sin bibliotecas)
// Sin JavaScript la página se ve completa: este archivo solo agrega comportamiento.
// Con "reducir movimiento" activado en el equipo no hay apariciones, conteos ni esquemas animados.
(function () {
  'use strict';
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hayObservador = 'IntersectionObserver' in window;
  function todos(selector, base) { return Array.prototype.slice.call((base || document).querySelectorAll(selector)); }

  // Ejecuta la acción una sola vez, cuando el elemento entra en pantalla
  function alEntrar(elementos, accion) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        accion(e.target);
      });
      // El margen superior incluye lo que quedó arriba: si se baja de golpe, nada queda sin mostrarse
    }, { threshold: 0.12, rootMargin: '100000px 0px 0px 0px' });
    elementos.forEach(function (el) { obs.observe(el); });
  }

  // ── Aparición de contenidos y línea de los pasos ──────────────────────────
  // Solo se preparan los que están más abajo de la pantalla inicial: lo que ya se ve no parpadea.
  function prepararApariciones() {
    var selector = '.grilla > *, .titulo-seccion, .bajada, .hub-caja, .mapa, .caja-blanca, .logo-cliente, .cta-final';
    var abajo = function (el) { return el.getBoundingClientRect().top > window.innerHeight; };
    var items = todos(selector).filter(function (el) {
      return !el.closest('.hero') && !el.parentElement.closest(selector) && abajo(el);
    });
    items.forEach(function (el) {
      var hermanos = Array.prototype.filter.call(el.parentElement.children, function (h) { return items.indexOf(h) >= 0; });
      el.style.setProperty('--i', Math.min(hermanos.indexOf(el), 6));
    });
    items.forEach(function (el) { el.classList.add('aparece'); });
    alEntrar(items, function (el) {
      el.classList.add('visto');
      // Al terminar se quitan las clases para que la tarjeta recupere sus propias transiciones
      setTimeout(function () { el.classList.remove('aparece', 'visto'); el.style.removeProperty('--i'); }, 1000);
    });
    var pasos = todos('.pasos').filter(abajo);
    pasos.forEach(function (el) { el.classList.add('sin-linea'); });
    alEntrar(pasos, function (el) { el.classList.remove('sin-linea'); });
  }

  // ── Cifras que cuentan hasta su valor ─────────────────────────────────────
  // El valor real está en el HTML. Los textos con más de un número ("2 o 3") no se tocan.
  function contar(el) {
    var texto = el.textContent;
    var numeros = texto.match(/\d[\d.]*/g);
    if (!numeros || numeros.length !== 1) return;
    var final = Number(numeros[0].replace(/\./g, ''));
    var inicio = null;
    requestAnimationFrame(function cuadro(ahora) {
      if (inicio === null) inicio = ahora;
      var avance = Math.min((ahora - inicio) / 1100, 1);
      var valor = Math.round(final * (1 - Math.pow(1 - avance, 3)));
      el.textContent = avance < 1 ? texto.replace(numeros[0], valor.toLocaleString('es-AR')) : texto;
      if (avance < 1) requestAnimationFrame(cuadro);
    });
  }

  // ── Esquemas animados: botón de pausa y detención fuera de pantalla ───────
  function prepararEsquema(caja) {
    var svg = caja.querySelector('svg[data-esquema]');
    var boton = caja.querySelector('.boton-pausa');
    var pausado = false;
    var enPantalla = true;
    function aplicar() {
      var detener = pausado || !enPantalla;
      caja.classList.toggle('en-pausa', detener);
      if (detener) svg.pauseAnimations(); else svg.unpauseAnimations();
      boton.textContent = pausado ? 'Reanudar animación' : 'Pausar animación';
    }
    boton.hidden = false;
    boton.addEventListener('click', function () { pausado = !pausado; aplicar(); });
    if (hayObservador) {
      new IntersectionObserver(function (e) { enPantalla = e[e.length - 1].isIntersecting; aplicar(); }).observe(svg);
    }
  }

  // ── Mapa de módulos interactivo ───────────────────────────────────────────
  // Cada vínculo tiene un id "<pre>-v-AAA-BBB"; cada módulo, un recorte "<pre>-cl-AAA".
  function prepararMapa(mapa) {
    var svg = mapa.querySelector('svg[data-esquema]');
    var partes = function (id) { return id.split('-v-')[1].split('-'); };
    var vinculos = todos('.m-op, .m-as', svg).map(function (p) { return { el: p, une: partes(p.id) }; });
    var acompanan = todos('.m-pulsos circle', svg).map(function (c) {
      return { el: c, une: partes(c.querySelector('mpath').getAttribute('href')) };
    }).concat(todos('.m-et[data-v]', svg).map(function (t) { return { el: t, une: t.getAttribute('data-v').split('-') }; }));
    var modulos = todos('.m-nodo', svg).map(function (g) {
      return {
        el: g,
        id: g.querySelector('clipPath').id.split('-cl-')[1],
        nombre: todos('.m-tit', g).map(function (t) { return t.textContent.trim(); }).join(' ')
      };
    });
    var fijo = null;

    function relacionados(id) {
      var otros = [];
      vinculos.forEach(function (v) {
        var i = v.une.indexOf(id);
        if (i >= 0) otros.push(v.une[1 - i]);
      });
      return otros;
    }
    // Los integradores (GR, Desarrollos especiales, CDS Web) comparten la base con todos: no se atenúan
    var conVinculo = modulos.filter(function (m) { return relacionados(m.id).length > 0; });

    function resaltar(id) {
      var visibles = id ? relacionados(id).concat(id) : [];
      vinculos.concat(acompanan).forEach(function (v) { v.el.classList.toggle('atenuado', !!id && v.une.indexOf(id) < 0); });
      conVinculo.forEach(function (m) { m.el.classList.toggle('atenuado', !!id && visibles.indexOf(m.id) < 0); });
    }
    function fijar(id) {
      fijo = id;
      conVinculo.forEach(function (m) { m.el.setAttribute('aria-pressed', String(m.id === fijo)); });
      resaltar(fijo);
    }

    svg.setAttribute('role', 'group'); // "img" ocultaría los botones a los lectores de pantalla
    conVinculo.forEach(function (m) {
      var otros = modulos.filter(function (o) { return relacionados(m.id).indexOf(o.id) >= 0; }).map(function (o) { return o.nombre; });
      m.el.setAttribute('role', 'button');
      m.el.setAttribute('tabindex', '0');
      m.el.setAttribute('aria-pressed', 'false');
      m.el.setAttribute('aria-label', m.nombre + '. Se conecta con: ' + otros.join('; '));
      m.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') resaltar(m.id); });
      m.el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') resaltar(fijo); });
      m.el.addEventListener('click', function () { fijar(fijo === m.id ? null : m.id); });
      m.el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fijar(fijo === m.id ? null : m.id); }
        if (e.key === 'Escape') fijar(null);
      });
    });
    var consejo = mapa.querySelector('.mapa-consejo');
    if (consejo) consejo.hidden = false;
  }

  // ── Visor de capturas con solapas ─────────────────────────────────────────
  function prepararVisor(visor) {
    var paneles = todos('[data-panel]', visor);
    var solapas = document.createElement('div');
    solapas.className = 'visor-solapas';
    solapas.setAttribute('role', 'tablist');
    solapas.setAttribute('aria-label', visor.getAttribute('data-visor'));
    var botones = paneles.map(function (panel, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'solapa-' + i;
      b.textContent = panel.getAttribute('data-panel');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'panel-' + i);
      b.addEventListener('click', function () { elegir(i); });
      panel.id = 'panel-' + i;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', b.id);
      solapas.appendChild(b);
      return b;
    });
    function elegir(n) {
      botones.forEach(function (b, i) {
        b.setAttribute('aria-selected', String(i === n));
        b.tabIndex = i === n ? 0 : -1;
        paneles[i].classList.toggle('activo', i === n);
      });
    }
    solapas.addEventListener('keydown', function (e) {
      var actual = botones.indexOf(document.activeElement);
      var ultimo = botones.length - 1;
      var destino = { ArrowRight: actual === ultimo ? 0 : actual + 1, ArrowLeft: actual === 0 ? ultimo : actual - 1, Home: 0, End: ultimo }[e.key];
      if (actual < 0 || destino === undefined) return;
      e.preventDefault();
      elegir(destino);
      botones[destino].focus();
    });
    visor.parentElement.insertBefore(solapas, visor);
    visor.className = 'visor';
    elegir(0);
  }

  todos('[data-visor]').forEach(prepararVisor);
  todos('.mapa').forEach(prepararMapa);
  if (!calmo) {
    todos('.hub, .mapa').forEach(prepararEsquema);
    if (hayObservador) {
      prepararApariciones();
      alEntrar(todos('.cifra-valor'), contar);
    }
  }
})();
