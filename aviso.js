/* =========================================================
   AVISO DE CIERRE — REDDI Soluciones Integrales
   NO hace falta editar este archivo. Todo se maneja desde
   aviso.json (fechas, título y mensaje).
   El contenido de las páginas no cambia (Google ve lo mismo):
   solo se agrega la franja y se apagan los contactos.
   Probar sin esperar la fecha: agrega ?aviso=1 a la URL.
   ========================================================= */
(function () {
  var DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio',
               'agosto','septiembre','octubre','noviembre','diciembre'];
  var forzar = /[?&]aviso=1\b/.test(location.search);

  function fecha(txt) {            // "2026-12-20" -> fecha local
    var p = String(txt || '').split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  fetch('/aviso.json', {cache: 'no-store'})
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) {
      if (!cfg || (!cfg.activo && !forzar)) return;
      var ini = fecha(cfg.desde);
      var fin = fecha(cfg.hasta); fin.setHours(23, 59, 59);
      var hoy = new Date();
      if (!forzar && (isNaN(ini) || isNaN(fin) || hoy < ini || hoy > fin)) return;

      var vuelve = fecha(cfg.hasta); vuelve.setDate(vuelve.getDate() + 1);
      var vuelta = DIAS[vuelve.getDay()] + ' ' + vuelve.getDate() + ' de ' + MESES[vuelve.getMonth()];
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { mostrar(cfg, vuelta); });
      } else {
        mostrar(cfg, vuelta);
      }
    })
    .catch(function () {});

  function mostrar(cfg, vuelta) {
    var st = document.createElement('style');
    st.textContent = ''
      + '#reddi-aviso{position:fixed;top:0;left:0;right:0;z-index:200;'
      + 'background:linear-gradient(135deg,#0057FF,#00C2FF);color:#fff;'
      + 'font-family:"DM Sans",system-ui,sans-serif;font-size:14px;line-height:1.4;'
      + 'padding:10px 16px;text-align:center;box-shadow:0 4px 20px rgba(0,0,0,.35)}'
      + '#reddi-aviso strong{font-family:"Rajdhani",sans-serif;font-size:16px;letter-spacing:.04em;text-transform:uppercase}'
      + '#navbar{top:var(--aviso-h,0px)!important}'
      + 'body{padding-top:var(--aviso-h,0px)}'
      + '.wa-float,.nav-tel{display:none!important}'
      + '.aviso-off{opacity:.55;cursor:default!important;pointer-events:none;'
      + 'background:#1c1c35!important;color:#e8eaf6!important;box-shadow:none!important;'
      + 'border:1px solid rgba(255,255,255,.12)!important}'
      + '.aviso-txt{color:inherit!important;text-decoration:none!important;cursor:default}'
      + '.aviso-form{background:#161628;border:1px solid rgba(255,255,255,.08);'
      + 'border-radius:14px;padding:28px;text-align:center;color:#e8eaf6}';
    document.head.appendChild(st);

    // 1. Franja arriba
    var b = document.createElement('div');
    b.id = 'reddi-aviso';
    b.setAttribute('role', 'status');
    b.innerHTML = '<strong>' + esc(cfg.titulo || 'Cerrado temporalmente') + '</strong><br>'
      + esc(cfg.mensaje || 'No estamos tomando servicios por ahora.')
      + ' Retomamos el ' + vuelta + '.';
    document.body.insertBefore(b, document.body.firstChild);
    function medir() {
      document.documentElement.style.setProperty('--aviso-h', b.offsetHeight + 'px');
    }
    medir();
    window.addEventListener('resize', medir);

    // 2. Contactos (también los que se crean después)
    function apagar() {
      var links = document.querySelectorAll('a[href*="wa.me"],a[href^="tel:"],a[href^="mailto:"]');
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        a.removeAttribute('href');
        a.removeAttribute('target');
        a.setAttribute('aria-disabled', 'true');
        if (a.textContent.replace(/\s/g, '').length < 3) {      // íconos sin texto
          a.style.display = 'none';
        } else if (/btn|cta/.test(a.className)) {
          a.textContent = 'Volvemos el ' + vuelta;
          a.classList.add('aviso-off');
        } else {
          a.classList.add('aviso-txt');
        }
      }
      var forms = document.querySelectorAll('form');
      for (var j = 0; j < forms.length; j++) {
        var d = document.createElement('div');
        d.className = 'aviso-form';
        d.innerHTML = '<strong style="font-family:Rajdhani,sans-serif;font-size:20px">'
          + 'Solicitudes en pausa</strong><p style="margin-top:8px;color:#8888aa">'
          + 'Volvemos a agendar servicios el ' + vuelta + '.</p>';
        forms[j].replaceWith(d);
      }
    }
    apagar();
    new MutationObserver(apagar).observe(document.body, {childList: true, subtree: true});
  }
})();
