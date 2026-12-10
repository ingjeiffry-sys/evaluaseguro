/* Participa: preguntas de participación en clase para proyectar. Banco por tema con niveles Fácil/Media/Difícil y pista, 15 formas de elegir
   al estudiante (sin repetir hasta que pasen todos, prioridad a quien menos ha participado), escalera de niveles, juegos y nota que pasa a la libreta.
   Los puntos de cada turno los calcula el servidor (Participa.gs). docente.html llama window.PARTICIPA(ctx). */
(function () {
  'use strict';
  var C = null, TIPOS = {}, V = null, SES = null;
  var $ = function (id) { return document.getElementById(id); };
  var NIV = { F: 'Fácil', M: 'Media', D: 'Difícil' }, NIVS = ['F', 'M', 'D'];
  var METODOS = [['ruleta', '🎡', 'Ruleta'], ['traga', '🎰', 'Tragamonedas'], ['palitos', '🥢', 'Palitos'], ['cartas', '🃏', 'Cartas boca abajo'], ['carrera', '🏎️', 'Carrera'],
    ['tombola', '🎱', 'Tómbola'], ['dado', '🎲', 'Dado'], ['caja', '🎁', 'Caja sorpresa'], ['clavos', '📍', 'Caída por clavos'], ['globos', '🎈', 'Globos'],
    ['rasca', '🪙', 'Rasca y gana'], ['pecera', '🐟', 'Pecera'], ['bomba', '💣', 'Bomba'], ['duelo', '⚔️', 'Duelo'], ['cohete', '🚀', 'Cohete']];
  var LIBRES = ['ruleta', 'palitos', 'cartas', 'dado', 'globos'];   // plan Gratis (EvaluaSeguro): estas 5; las demás son Pro
  function bloqueado(m) { return !!(C.panel && C.panel.yo && C.panel.yo.gratis) && LIBRES.indexOf(m) < 0; }
  var COLORES = ['#7c4dff', '#ff7043', '#26a69a', '#ffca28', '#42a5f5', '#ec407a', '#66bb6a', '#ab47bc', '#ffa726', '#29b6f6'];

  var css = document.createElement('style');
  css.textContent = '.pa-ed td{vertical-align:top;padding:4px}.pa-ed textarea{min-height:46px;font-size:13px;padding:6px}.pa-ed input,.pa-ed select{padding:6px 8px;font-size:13px}' +
    '.pa-n{display:inline-block;min-width:58px;text-align:center;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:700;color:#fff}.pa-nF{background:#43a047}.pa-nM{background:#fb8c00}.pa-nD{background:#e53935}' +
    '#paPro{position:fixed;inset:0;z-index:9000;background:radial-gradient(circle at 30% 20%,#2d1b69,#0d0a1f 70%);color:#fff;display:flex;flex-direction:column;font-family:inherit;overflow:auto}' +
    '#paPro .top{display:flex;gap:8px;align-items:center;padding:10px 16px;flex-wrap:wrap}#paPro .top b{font-size:20px;flex:1}#paPro .bt{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:9px 14px;font-size:16px;cursor:pointer}' +
    '#paPro .bt:hover{background:rgba(255,255,255,.22)}#paPro .bt.si{background:#43a047;border-color:#43a047}#paPro .bt.no{background:#e53935;border-color:#e53935}#paPro .bt.med{background:#fb8c00;border-color:#fb8c00}#paPro .bt.on{outline:3px solid #ffca28}' +
    '#paPro .esc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;gap:16px;min-height:0}' +
    '#paPro .met{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;width:min(980px,96vw)}#paPro .met button{font-size:15px;padding:14px 6px;border-radius:16px;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);cursor:pointer}' +
    '#paPro .met button span{display:block;font-size:34px}#paPro .met button.on{background:#7c4dff;border-color:#b388ff}' +
    '#paPro .nombre{font-size:clamp(34px,7vw,84px);font-weight:800;text-align:center;text-shadow:0 4px 24px rgba(124,77,255,.8);animation:paPop .5s}' +
    '#paPro .preg{background:rgba(255,255,255,.08);border-radius:24px;padding:22px 28px;width:min(1100px,96vw);font-size:clamp(22px,3.2vw,40px);text-align:center;line-height:1.3}' +
    '#paPro .ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;width:min(1100px,96vw)}#paPro .ops div{background:rgba(255,255,255,.12);border-radius:16px;padding:14px;font-size:clamp(18px,2.4vw,30px);text-align:center}' +
    '#paPro .ops div.fuera{opacity:.15}#paPro .ops div.ok{background:#43a047}#paPro .pista{background:#ffca28;color:#222;border-radius:14px;padding:10px 18px;font-size:22px}' +
    '#paPro .letras{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:900px}#paPro .letras button{width:44px;height:44px;font-size:20px;border-radius:10px;border:0;cursor:pointer}#paPro .letras button:disabled{opacity:.25}' +
    '#paPro .hueco{font-size:clamp(30px,5vw,60px);letter-spacing:.3em;font-weight:800}#paPro .tablero{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:1100px}' +
    '#paPro .tablero div{padding:10px 16px;border-radius:14px;background:rgba(255,255,255,.1);font-size:20px;transition:all .15s}#paPro .tablero div.luz{background:#ffca28;color:#222;transform:scale(1.15)}#paPro .tablero div.fuera{opacity:.15}' +
    '#paPro .carril{display:flex;align-items:center;gap:8px;width:min(1000px,94vw);margin:3px 0}#paPro .carril span{width:170px;text-align:right;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#paPro .carril i{flex:1;height:22px;background:rgba(255,255,255,.08);border-radius:11px;position:relative}#paPro .carril i b{position:absolute;left:0;top:-4px;font-size:24px;font-style:normal;transition:left .25s linear;transform:scaleX(-1)}' +
    '#paPro .reloj{font-size:64px;font-weight:800}#paPro .marcador{width:min(900px,96vw)}#paPro .marcador table{width:100%;border-collapse:collapse;font-size:18px}#paPro .marcador td,#paPro .marcador th{padding:6px 10px;border-bottom:1px solid rgba(255,255,255,.15);text-align:left}' +
    '#paPro .lista{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:1000px}#paPro .lista label{background:rgba(255,255,255,.1);border-radius:10px;padding:6px 10px;font-size:15px;cursor:pointer}#paPro .lista label.aus{opacity:.35;text-decoration:line-through}' +
    '@keyframes paPop{0%{transform:scale(.3);opacity:0}70%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}@keyframes paSac{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}' +
    '@keyframes paSube{to{transform:translateY(-120vh)}}@keyframes paNada{0%{transform:translateX(-10vw)}100%{transform:translateX(100vw)}}';
  document.head.appendChild(css);

  window.PARTICIPA = function (ctx) { C = ctx; lista(); };
  function err(e) { AVISO(e.message, 'error'); }
  function pag(h) { $('pagina').innerHTML = h; }
  function op(lista, sel) { return lista.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function nivel(n) { return '<span class="pa-n pa-n' + n + '">' + NIV[n] + '</span>'; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function mezcla(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /** Nota de un estudiante: puntos hasta el tope, llevados a la base. */
  function nota(cfg, pts) { return r2(Math.min(pts, cfg.tope) / cfg.tope * cfg.base); }
  window.PARTICIPA_NOTA = nota;   // para pruebas

  /* ---------- Sonido (Web Audio, sin archivos) ---------- */
  var AU = null;
  function tono(f, ms, tipo) {
    try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); var o = AU.createOscillator(), g = AU.createGain(); o.type = tipo || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.15, AU.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AU.currentTime + ms / 1000); o.connect(g); g.connect(AU.destination); o.start(); o.stop(AU.currentTime + ms / 1000); } catch (e) { /* sin sonido */ }
  }
  function tic() { tono(900, 40, 'square'); }
  function gana() { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tono(f, 180, 'triangle'); }, i * 110); }); }
  function falla() { tono(200, 350, 'sawtooth'); }

  /* ---------- Lista ---------- */
  function lista() {
    pag('<p class="suave">Cargando…</p>');
    C.A({ action: 'partLista' }).then(function (r) {
      TIPOS = r.tipos;
      pag(C.cabeza('Participa', 'Preguntas de participación para proyectar: elige al estudiante con 15 juegos y sube de Fácil a Difícil.', '<button class="btn primario" id="paNueva">+ Nueva</button>') +
        (r.lista.length ? '<div class="tarjeta desliza"><table class="tabla"><thead><tr><th>Título</th><th>Curso</th><th>Preguntas</th><th>Base</th><th>Turnos</th><th></th></tr></thead><tbody>' +
          r.lista.map(function (x) {
            return '<tr><td><b>' + esc(x.titulo) + '</b><br><small class="suave">' + esc(x.materia || '') + '</small></td><td>' + esc(x.curso) + (x.grupo ? ' · ' + esc(x.grupo) : '') + '</td>' +
              '<td>' + NIVS.map(function (n) { return x.niveles[n] ? nivel(n) + ' ' + x.niveles[n] : ''; }).join(' ') + '</td><td>' + x.config.base + '</td><td>' + x.turnos + '</td>' +
              '<td style="white-space:nowrap"><button class="btn primario mini" data-jugar="' + esc(x.id) + '">▶ Jugar</button> <button class="btn claro mini" data-ed="' + esc(x.id) + '">Editar</button> ' +
              '<button class="btn fantasma mini" data-del="' + esc(x.id) + '">Eliminar</button></td></tr>';
          }).join('') + '</tbody></table></div>'
          : '<div class="tarjeta"><p>Todavía no tienes participaciones. Crea una por tema (por ejemplo «Participación RA2 · Redes») con preguntas fáciles, medias y difíciles.</p></div>'));
      $('paNueva').onclick = function () { editor(null); };
      $('pagina').onclick = function (e) {
        var b = e.target.closest('[data-jugar],[data-ed],[data-del]'); if (!b) return;
        if (b.dataset.jugar) return jugar(b.dataset.jugar);
        if (b.dataset.ed) return C.A({ action: 'partVer', id: b.dataset.ed }).then(function (v) { editor(v.participa); }).catch(err);
        if (confirm('¿Eliminar esta participación? Las notas que ya pasaste a la libreta no se borran.')) C.A({ action: 'partEliminar', id: b.dataset.del }).then(lista).catch(err);
      };
    }).catch(err);
  }

  /* ---------- Editor ---------- */
  function editor(x) {
    var nueva = !x;
    x = x ? JSON.parse(JSON.stringify(x)) : { titulo: '', curso: C.panel.cursos[0] || '', grupo: '', materia: '', config: { turnos: 10, base: 10, puntos: { F: 1, M: 2, D: 3 }, pista: 0.5, escalera: true, inicio: 'F', tope: 6 }, preguntas: [] };
    var cfg = x.config, Q = x.preguntas;
    function fila(q, i) {
      return '<tr data-i="' + i + '"><td><select data-k="nivel">' + op(NIVS.map(function (n) { return [n, NIV[n]]; }), q.nivel) + '</select><br><select data-k="tipo" style="margin-top:4px">' +
        op(Object.keys(TIPOS).map(function (k) { return [k, TIPOS[k]]; }), q.tipo) + '</select></td>' +
        '<td><textarea data-k="enunciado" placeholder="Pregunta o instrucción">' + esc(q.enunciado || '') + '</textarea>' +
        (q.tipo === 'MC' ? '<textarea data-k="opciones" placeholder="Opciones, una por línea">' + esc((q.opciones || []).join('\n')) + '</textarea>' : '') + '</td>' +
        '<td><input data-k="correcta" value="' + esc(q.correcta || '') + '" placeholder="' + (q.tipo === 'VF' ? 'Verdadero o Falso' : q.tipo === 'AHORCADO' || q.tipo === 'REVUELTA' ? 'Palabra' : 'Respuesta') + '"></td>' +
        '<td><input data-k="pista" value="' + esc(q.pista || '') + '" placeholder="Pista (opcional)"></td>' +
        '<td><input data-k="para" value="' + esc(q.para || '') + '" placeholder="Para (opcional)" list="paEst"></td>' +
        '<td><input data-k="segundos" type="number" min="0" max="600" style="width:70px" value="' + (q.segundos || '') + '" placeholder="seg"></td>' +
        '<td><button class="btn fantasma mini" data-q="' + i + '">✕</button></td></tr>';
    }
    function leer() {
      document.querySelectorAll('#paQs tr[data-i]').forEach(function (tr) {
        var q = Q[tr.dataset.i]; tr.querySelectorAll('[data-k]').forEach(function (el) { q[el.dataset.k] = el.dataset.k === 'opciones' ? el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean) : el.value; });
      });
      x.titulo = $('paTit').value; x.materia = $('paMat').value; x.grupo = $('paGru').value; if (nueva) x.curso = $('paCur').value;
      cfg.turnos = Number($('paTur').value); cfg.base = Number($('paBase').value); cfg.pista = Number($('paPis').value); cfg.tope = Number($('paTope').value);
      NIVS.forEach(function (n) { cfg.puntos[n] = Number($('paP' + n).value); }); cfg.escalera = $('paEscal').checked; cfg.inicio = $('paIni').value;
    }
    function pintar() {
      var cuenta = NIVS.map(function (n) { return nivel(n) + ' ' + Q.filter(function (q) { return q.nivel === n; }).length; }).join(' ');
      pag(C.cabeza(nueva ? 'Nueva participación' : 'Editar participación', cuenta, '<button class="btn fantasma" id="paVolver">' + ICO('atras') + ' Volver</button> <button class="btn primario" id="paGuardar">Guardar</button>') +
        '<div class="tarjeta"><div class="fila"><label class="campo"><span>Título</span><input class="entrada" id="paTit" value="' + esc(x.titulo) + '" placeholder="Participación RA2 · Redes"></label>' +
        '<label class="campo"><span>Curso</span><select class="entrada" id="paCur"' + (nueva ? '' : ' disabled') + '>' + op((nueva ? C.panel.cursos : [x.curso]).map(function (c) { return [c, c]; }), x.curso) + '</select></label>' +
        '<label class="campo"><span>Grupo (opcional)</span><input class="entrada" id="paGru" value="' + esc(x.grupo || '') + '"></label>' +
        '<label class="campo"><span>Materia</span><input class="entrada" id="paMat" value="' + esc(x.materia || '') + '"></label></div>' +
        '<div class="fila"><label class="campo"><span>Preguntas por sesión (turnos)</span><input class="entrada" type="number" min="1" max="200" id="paTur" value="' + cfg.turnos + '"></label>' +
        '<label class="campo"><span>Nota sobre (base)</span><input class="entrada" type="number" min="1" max="1000" id="paBase" value="' + cfg.base + '"></label>' +
        NIVS.map(function (n) { return '<label class="campo"><span>Puntos ' + NIV[n] + '</span><input class="entrada" type="number" min="0" max="100" step="0.5" id="paP' + n + '" value="' + cfg.puntos[n] + '"></label>'; }).join('') +
        '<label class="campo"><span>La pista resta</span><input class="entrada" type="number" min="0" max="100" step="0.5" id="paPis" value="' + cfg.pista + '"></label>' +
        '<label class="campo"><span>Puntos para la nota máxima (tope)</span><input class="entrada" type="number" min="0.5" max="1000" step="0.5" id="paTope" value="' + cfg.tope + '"></label></div>' +
        '<div class="fila"><label class="campo"><span>Empieza en</span><select class="entrada" id="paIni">' + op(NIVS.map(function (n) { return [n, NIV[n]]; }), cfg.inicio) + '</select></label>' +
        '<label class="campo" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="paEscal"' + (cfg.escalera ? ' checked' : '') + '> <span>Escalera: si acierta, puede subir de nivel</span></label></div>' +
        '<p class="suave" id="paEj"></p></div>' +
        '<div class="tarjeta desliza"><table class="tabla pa-ed"><thead><tr><th>Nivel y tipo</th><th>Pregunta</th><th>Respuesta</th><th>Pista</th><th>Para</th><th>Tiempo</th><th></th></tr></thead><tbody id="paQs">' +
        Q.map(fila).join('') + '</tbody></table><datalist id="paEst"></datalist>' +
        '<p><button class="btn claro" id="paMas">+ Pregunta</button> <button class="btn claro" id="paIA">✨ Generar con IA</button></p>' +
        '<p class="suave">Juegos: <b>ahorcado</b> y <b>palabra revuelta</b> usan la respuesta como palabra; <b>reto con tiempo</b> muestra un reloj. «Para» = esa pregunta le sale solo a ese estudiante.</p></div>');
      function ejemplo() { var c = { tope: Number($('paTope').value) || 1, base: Number($('paBase').value) || 10 }, f = Number($('paPF').value) || 0; $('paEj').textContent = 'Ejemplo: quien acierta solo la fácil (' + f + ' pts) saca ' + nota(c, f) + ' de ' + c.base + '; con ' + c.tope + ' puntos o más saca ' + c.base + '.'; }
      ['paTope', 'paBase', 'paPF'].forEach(function (id) { $(id).oninput = ejemplo; }); ejemplo();
      C.A({ action: 'estudiantes', curso: x.curso }).then(function (r) { $('paEst').innerHTML = (r.estudiantes || r.lista || []).map(function (s) { return '<option value="' + esc(s.nombre || s) + '">'; }).join(''); }).catch(function () {});
      $('paVolver').onclick = lista;
      $('paMas').onclick = function () { leer(); Q.push({ nivel: Q.length ? Q[Q.length - 1].nivel : 'F', tipo: 'ORAL', enunciado: '', correcta: '', pista: '' }); pintar(); };
      $('paIA').onclick = function () { leer(); generar(); };
      $('paQs').onchange = function (e) { if (e.target.dataset.k === 'tipo') { leer(); pintar(); } };
      $('paQs').onclick = function (e) { var b = e.target.closest('[data-q]'); if (b) { leer(); Q.splice(Number(b.dataset.q), 1); pintar(); } };
      $('paGuardar').onclick = function () {
        leer(); this.disabled = true; var bt = this;
        C.A({ action: 'partGuardar', participa: x }).then(function (r) { x.id = r.id; AVISO('Guardada.', 'ok'); lista(); }).catch(function (e) { bt.disabled = false; err(e); });
      };
    }
    function generar() {
      C.modal('<h2>✨ Generar con IA</h2><label class="campo"><span>Tema</span><input class="entrada" id="giTema" placeholder="Ej.: direcciones IP y máscaras"></label>' +
        '<div class="fila">' + NIVS.map(function (n) { return '<label class="campo"><span>' + NIV[n] + '</span><input class="entrada" type="number" min="0" max="10" id="gi' + n + '" value="3"></label>'; }).join('') + '</div>' +
        '<p class="suave">Una sola generación (cuenta 1 en tu límite de IA). Cada pregunta trae su pista. No escribas nombres ni datos de estudiantes.</p>' +
        '<p><button class="btn primario" id="giOk">Generar</button> <button class="btn fantasma" id="giNo">Cancelar</button></p>');
      $('giNo').onclick = C.cerrarModal;
      $('giOk').onclick = function () {
        var tema = $('giTema').value.trim(), quiero = {}; NIVS.forEach(function (n) { quiero[n] = Math.max(0, Math.min(10, Number($('gi' + n).value) || 0)); });
        var total = quiero.F + quiero.M + quiero.D; if (!tema || !total) return AVISO('Escribe el tema y cuántas preguntas quieres.', 'error');
        this.disabled = true; this.textContent = 'Generando…';
        C.A({ action: 'generarIA', tema: tema + '. Preguntas para participación oral en clase; en "explicacion" pon una pista corta que ayude sin dar la respuesta.', tipos: ['MC', 'VF', 'CORTA'],
          cantidad: Math.min(30, total + 3), dificultad: 'MIXTA', materia: x.materia, curso: x.curso }).then(function (r) {
          var por = { F: [], M: [], D: [] }, resto = [];
          r.preguntas.forEach(function (q) {
            var d = String(q.dificultad || '').toLowerCase(), n = /^f/.test(d) ? 'F' : /^d/.test(d) ? 'D' : /^m/.test(d) ? 'M' : '';
            var p = { tipo: q.tipo === 'MC' ? 'MC' : q.tipo === 'VF' ? 'VF' : 'ORAL', enunciado: q.enunciado, opciones: q.tipo === 'MC' ? q.opciones : [], correcta: String(q.correcta || ''), pista: String(q.explicacion || '').slice(0, 300) };
            (n && por[n].length < quiero[n] ? por[n] : resto).push(p);
          });
          NIVS.forEach(function (n) { while (por[n].length < quiero[n] && resto.length) por[n].push(resto.shift()); por[n].forEach(function (p) { p.nivel = n; Q.push(p); }); });
          C.cerrarModal(); pintar(); AVISO('Listo (' + r.motor + '). Revisa las preguntas y guarda.', 'ok');
        }).catch(function (e) { C.cerrarModal(); err(e); });
      };
    }
    pintar();
  }

  /* ---------- Sesión en el proyector ---------- */
  function jugar(id) {
    if ($('paPro')) return;
    C.A({ action: 'partVer', id: id }).then(function (v) {
      V = v;
      SES = { metodo: 'ruleta', ausentes: {}, ronda: [], turnos: 0, usadas: {}, sesion: new Date().toISOString().slice(0, 16), cola: [] };
      var d = document.createElement('div'); d.id = 'paPro'; document.body.appendChild(d);
      document.addEventListener('keydown', teclas);
      inicioSesion();
    }).catch(err);
  }
  function teclas(e) { if (e.key === 'Escape' && $('paPro') && !document.fullscreenElement) cerrar(); }
  function cerrar() { var d = $('paPro'); if (d) d.remove(); document.removeEventListener('keydown', teclas); if (document.fullscreenElement) document.exitFullscreen(); lista(); }
  function pro(h) {
    var cfg = V.config;
    $('paPro').innerHTML = '<div class="top"><b>' + esc(V.participa.titulo) + ' · ' + esc(V.participa.curso) + '</b><span>Turno ' + Math.min(SES.turnos + 1, cfg.turnos) + ' de ' + cfg.turnos + '</span>' +
      '<button class="bt" data-a="pantalla">⛶</button><button class="bt" data-a="marcador">🏆 Marcador</button><button class="bt" data-a="metodos">🎯 Método</button><button class="bt" data-a="salir">Salir</button></div><div class="esc" id="paEsc">' + h + '</div>';
    $('paPro').onclick = function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.dataset.a;
      if (a === 'pantalla') return document.fullscreenElement ? document.exitFullscreen() : $('paPro').requestFullscreen && $('paPro').requestFullscreen();
      if (a === 'salir') return cerrar();
      if (a === 'marcador') return marcador();
      if (a === 'metodos') return inicioSesion();
      if (ACC[a]) ACC[a](b);
    };
  }
  var ACC = {};
  function presentes() { return V.estudiantes.filter(function (n) { return !SES.ausentes[n]; }); }

  function inicioSesion() {
    pro('<h2 style="margin:0">¿Cómo elegimos hoy?</h2><div class="met">' + METODOS.map(function (m) { return '<button data-a="met" data-m="' + m[0] + '" class="' + (SES.metodo === m[0] ? 'on' : '') + '"><span>' + (bloqueado(m[0]) ? '🔒' : m[1]) + '</span>' + m[2] + '</button>'; }).join('') +
      '<button data-a="met" data-m="azar"><span>✨</span>Sorpresa</button></div>' +
      '<p style="margin:0">Toca a los ausentes para quitarlos:</p><div class="lista">' + V.estudiantes.map(function (n) { return '<label data-a="aus" data-n="' + esc(n) + '" class="' + (SES.ausentes[n] ? 'aus' : '') + '">' + esc(n) + ' <small>(' + (V.acumulado[n] || { turnos: 0 }).turnos + ')</small></label>'; }).join('') + '</div>' +
      '<p><button class="bt si" data-a="elegir" style="font-size:24px;padding:14px 34px">¡Elegir estudiante!</button> <button class="bt" data-a="manual">Elegir yo</button></p>');
  }
  ACC.met = function (b) {
    if (bloqueado(b.dataset.m)) { if (window.ES_PRO) window.ES_PRO('Esta forma de elegir es del plan Pro. En el plan Gratis tienes Ruleta, Palitos, Cartas, Dado y Globos.'); return; }
    SES.metodo = b.dataset.m; document.querySelectorAll('#paPro .met button').forEach(function (x) { x.classList.toggle('on', x === b); }); };
  ACC.aus = function (b) { var n = b.dataset.n; SES.ausentes[n] = !SES.ausentes[n]; b.classList.toggle('aus', !!SES.ausentes[n]); };
  ACC.manual = function () {
    pro('<h2>Elige al estudiante</h2><div class="lista">' + presentes().map(function (n) { return '<label data-a="manualSi" data-n="' + esc(n) + '">' + esc(n) + '</label>'; }).join('') + '</div>');
  };
  ACC.manualSi = function (b) { turno(b.dataset.n); };
  ACC.elegir = function () {
    var pres = presentes(); if (!pres.length) return AVISO('No hay estudiantes presentes.', 'error');
    if (SES.turnos >= V.config.turnos) return marcador(true);
    var lista = METODOS.map(function (x) { return x[0]; }).filter(function (x) { return !bloqueado(x); });
    var g = elegir(pres), m = SES.metodo === 'azar' ? lista[Math.floor(Math.random() * lista.length)] : SES.metodo;
    if (m === 'duelo') { var otro = elegir(pres.filter(function (n) { return n !== g; })) || g; return ANIM.duelo(pres, g, otro); }
    ANIM[m](pres, g, function () { turno(g); });
  };

  /**
   * Justicia: ronda sin repetir (cuando pasan todos, empieza otra) y, dentro de la ronda, prioridad a quien menos turnos tiene en total.
   * Devuelve el nombre elegido y lo saca de la ronda.
   */
  function elegir(pres) {
    SES.ronda = SES.ronda.filter(function (n) { return pres.indexOf(n) >= 0; });
    if (!SES.ronda.length) SES.ronda = pres.slice();
    var min = Math.min.apply(null, SES.ronda.map(function (n) { return (V.acumulado[n] || { turnos: 0 }).turnos; }));
    var cand = SES.ronda.filter(function (n) { return (V.acumulado[n] || { turnos: 0 }).turnos === min; });
    var g = cand[Math.floor(Math.random() * cand.length)];
    SES.ronda.splice(SES.ronda.indexOf(g), 1);
    return g;
  }
  window.PARTICIPA_ELEGIR = function (v, s) { V = v; SES = s; return elegir(v.estudiantes.filter(function (n) { return !s.ausentes[n]; })); };   // para pruebas

  /* ---------- Las 15 animaciones: todas terminan en el estudiante ya elegido por elegir() ---------- */
  function muestra(pres, g, k) { var o = mezcla(pres.filter(function (n) { return n !== g; })).slice(0, k - 1); o.splice(Math.floor(Math.random() * (o.length + 1)), 0, g); return o; }
  /** Recorre los elementos con luz, cada vez más lento, y para en el elegido. */
  function luces(els, gi, vueltas, fin, cls) {
    var total = els.length * vueltas + gi, paso = 0;
    (function sig() {
      els.forEach(function (e) { e.classList.remove(cls || 'luz'); });
      els[paso % els.length].classList.add(cls || 'luz'); tic();
      if (paso >= total) return setTimeout(fin, 700);
      paso++; setTimeout(sig, 50 + Math.pow(paso / total, 3) * 380);
    })();
  }
  function tablero(nombres, extra) { return '<div class="tablero">' + nombres.map(function (n) { return '<div' + (extra ? ' style="' + extra + '"' : '') + '>' + esc(n) + '</div>'; }).join('') + '</div>'; }
  function revela(g, fin, emoji) { gana(); $('paEsc').innerHTML = '<div style="font-size:80px">' + (emoji || '🎉') + '</div><div class="nombre">' + esc(g) + '</div>'; setTimeout(fin, 1500); }
  var ANIM = {
    ruleta: function (pres, g, fin) {
      var ns = muestra(pres, g, 12), gi = ns.indexOf(g), N = ns.length, s = 2 * Math.PI / N;
      pro('<div style="position:relative"><div style="position:absolute;left:50%;top:-6px;transform:translateX(-50%);font-size:44px;z-index:2">🔻</div><canvas id="paRu" width="520" height="520" style="max-width:80vmin;max-height:68vh"></canvas></div>');
      var cv = $('paRu'), x = cv.getContext('2d');
      function dib(a) {
        x.clearRect(0, 0, 520, 520);
        ns.forEach(function (n, i) {
          x.beginPath(); x.moveTo(260, 260); x.arc(260, 260, 250, a + i * s, a + (i + 1) * s); x.fillStyle = COLORES[i % COLORES.length]; x.fill();
          x.save(); x.translate(260, 260); x.rotate(a + (i + 0.5) * s); x.fillStyle = '#fff'; x.font = 'bold ' + (N > 8 ? 17 : 21) + 'px sans-serif'; x.textAlign = 'right'; x.fillText(n.slice(0, 18), 238, 7); x.restore();
        });
      }
      var meta = -Math.PI / 2 - (gi + 0.5) * s + 2 * Math.PI * 6, t0 = null, dur = 4500, ult = -1;
      (function f(t) {
        t0 = t0 || t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3), a = meta * e; dib(a);
        var seg = Math.floor(a / s); if (seg !== ult) { ult = seg; tic(); }
        if (p < 1) requestAnimationFrame(f); else setTimeout(function () { revela(g, fin); }, 500);
      })(performance.now());
    },
    traga: function (pres, g, fin) {
      var ns = muestra(pres, g, 15), lista = [], i;
      for (i = 0; i < 4; i++) lista = lista.concat(mezcla(ns)); lista.push(g);
      pro('<div style="font-size:60px">🎰</div><div style="height:110px;overflow:hidden;border:6px solid #ffca28;border-radius:20px;width:min(700px,90vw);background:#000"><div id="paRe" style="transition:transform 4s cubic-bezier(.15,.8,.2,1)">' +
        lista.map(function (n) { return '<div style="height:110px;line-height:110px;text-align:center;font-size:44px;font-weight:800">' + esc(n) + '</div>'; }).join('') + '</div></div>');
      var tt = setInterval(tic, 90); requestAnimationFrame(function () { requestAnimationFrame(function () { $('paRe').style.transform = 'translateY(-' + (lista.length - 1) * 110 + 'px)'; }); });
      setTimeout(function () { clearInterval(tt); revela(g, fin, '💰'); }, 4300);
    },
    palitos: function (pres, g, fin) {
      var ns = muestra(pres, g, 14), gi = ns.indexOf(g);
      pro('<div style="font-size:30px">🥢 Sacando un palito…</div><div style="display:flex;gap:6px;align-items:flex-end;height:280px">' + ns.map(function (n, i) {
        return '<div class="pa-pa" style="width:34px;height:' + (220 + (i % 3) * 20) + 'px;background:linear-gradient(#ffe0b2,#d7a86e);border-radius:14px 14px 4px 4px;transition:transform .9s;writing-mode:vertical-rl;color:#5d4037;font-weight:700;padding-top:8px;font-size:14px;overflow:hidden">' + esc(n) + '</div>'; }).join('') +
        '</div><div style="width:min(620px,90vw);height:90px;background:#8d6e63;border-radius:0 0 40px 40px;margin-top:-80px"></div>');
      var els = Array.prototype.slice.call(document.querySelectorAll('.pa-pa'));
      luces(els, gi, 2, function () { els[gi].style.transform = 'translateY(-160px) rotate(8deg)'; setTimeout(function () { revela(g, fin, '🥢'); }, 1000); }, 'luz');
    },
    cartas: function (pres, g, fin) {
      var ns = muestra(pres, g, 12), gi = ns.indexOf(g);
      pro('<div class="tablero">' + ns.map(function (n, i) { return '<div class="pa-ca" data-i="' + i + '" style="width:130px;height:170px;display:flex;align-items:center;justify-content:center;font-size:44px;background:linear-gradient(135deg,#7c4dff,#311b92);border:3px solid #b388ff">🂠</div>'; }).join('') + '</div>');
      var els = Array.prototype.slice.call(document.querySelectorAll('.pa-ca'));
      luces(els, gi, 2, function () {
        var c = els[gi]; c.style.transition = 'transform .6s'; c.style.transform = 'rotateY(90deg)';
        setTimeout(function () { c.style.background = '#fff'; c.style.color = '#311b92'; c.style.fontSize = '18px'; c.textContent = g; c.style.transform = 'rotateY(0)'; gana(); setTimeout(function () { revela(g, fin, '🃏'); }, 1200); }, 600);
      });
    },
    carrera: function (pres, g, fin) {
      var ns = muestra(pres, g, 8), autos = ['🏎️', '🚗', '🚙', '🚕', '🚓', '🛻', '🚌', '🏍️'];
      pro('<div style="font-size:30px">🏁 ¡Carrera!</div>' + ns.map(function (n, i) { return '<div class="carril"><span>' + esc(n) + '</span><i><b id="paAu' + i + '">' + autos[i] + '</b></i>🏁</div>'; }).join(''));
      var pos = ns.map(function () { return 0; }), gi = ns.indexOf(g);
      var iv = setInterval(function () {
        tic();
        ns.forEach(function (n, i) { pos[i] = Math.min(i === gi ? 100 : 93, pos[i] + Math.random() * (i === gi ? 7 : 7.6)); $('paAu' + i).style.left = 'calc(' + pos[i] + '% - 28px)'; });
        if (pos[gi] >= 100) { clearInterval(iv); setTimeout(function () { revela(g, fin, '🏆'); }, 700); }
      }, 250);
    },
    tombola: function (pres, g, fin) {
      var ns = muestra(pres, g, 10);
      pro('<div id="paTo" style="position:relative;width:min(520px,80vw);height:340px;border:6px solid #ffca28;border-radius:50%;overflow:hidden;background:rgba(255,255,255,.05)">' +
        ns.map(function (n, i) { return '<div class="pa-bo" style="position:absolute;width:74px;height:74px;border-radius:50%;background:' + COLORES[i % 10] + ';display:flex;align-items:center;justify-content:center;font-size:11px;text-align:center;font-weight:700;padding:4px">' + esc(n.split(' ')[0]) + '</div>'; }).join('') + '</div>');
      var bs = Array.prototype.slice.call(document.querySelectorAll('.pa-bo')), W = $('paTo').clientWidth - 80, t = 0;
      var iv = setInterval(function () { t++; bs.forEach(function (b) { b.style.left = Math.random() * W + 'px'; b.style.top = Math.random() * 260 + 'px'; b.style.transition = 'all .2s'; }); if (t % 2) tic(); if (t > 18) { clearInterval(iv); revela(g, fin, '🎱'); } }, 200);
    },
    dado: function (pres, g, fin) {
      var ns = pres.slice(), gi = ns.indexOf(g);
      pro('<div style="display:flex;gap:30px;align-items:center;flex-wrap:wrap;justify-content:center"><div id="paDa" style="width:180px;height:180px;background:#fff;color:#311b92;border-radius:30px;font-size:90px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 40px rgba(0,0,0,.5)">?</div>' +
        '<div class="tablero" style="max-width:640px">' + ns.map(function (n, i) { return '<div class="pa-da">' + (i + 1) + '. ' + esc(n) + '</div>'; }).join('') + '</div></div>');
      var t = 0, d = $('paDa');
      var iv = setInterval(function () { t++; tic(); d.textContent = 1 + Math.floor(Math.random() * ns.length); d.style.transform = 'rotate(' + (Math.random() * 60 - 30) + 'deg)';
        if (t > 22) { clearInterval(iv); d.textContent = gi + 1; d.style.transform = ''; document.querySelectorAll('.pa-da')[gi].classList.add('luz'); setTimeout(function () { revela(g, fin, '🎲'); }, 1200); } }, 110);
    },
    caja: function (pres, g, fin) {
      pro('<div id="paCj" style="font-size:180px;animation:paSac .25s infinite">🎁</div><div style="font-size:26px">¿Quién estará adentro?</div>');
      var t = setInterval(tic, 250); setTimeout(function () { clearInterval(t); $('paCj').style.animation = 'paPop .5s'; $('paCj').textContent = '💥'; setTimeout(function () { revela(g, fin, '🎁'); }, 600); }, 2800);
    },
    clavos: function (pres, g, fin) {
      var ns = muestra(pres, g, 7), gi = ns.indexOf(g), W = Math.min(700, innerWidth * 0.9), cw = W / ns.length, h = '';
      for (var f = 0; f < 6; f++) for (var c = 0; c <= ns.length; c++) h += '<i style="position:absolute;width:10px;height:10px;border-radius:50%;background:#b388ff;left:' + (c * cw + (f % 2 ? cw / 2 : 0) - 5) + 'px;top:' + (50 + f * 42) + 'px"></i>';
      pro('<div style="position:relative;width:' + W + 'px;height:420px">' + h + '<b id="paBola" style="position:absolute;width:26px;height:26px;border-radius:50%;background:#ffca28;left:' + (W / 2 - 13) + 'px;top:0;transition:all .35s ease-in"></b>' +
        '<div style="position:absolute;bottom:0;left:0;right:0;display:flex">' + ns.map(function (n) { return '<div class="pa-cl" style="flex:1;border:2px solid rgba(255,255,255,.3);height:70px;font-size:12px;display:flex;align-items:center;justify-content:center;text-align:center">' + esc(n) + '</div>'; }).join('') + '</div></div>');
      var x = W / 2, meta = gi * cw + cw / 2, paso = 0, b = $('paBola');
      (function cae() {
        paso++; tic(); var falta = 6 - paso + 1; x += (meta - x) / falta + (falta > 1 ? (Math.random() < 0.5 ? -1 : 1) * cw / 2 : 0); x = Math.max(13, Math.min(W - 13, x));
        b.style.left = (x - 13) + 'px'; b.style.top = (paso >= 7 ? 360 : 40 + paso * 42) + 'px';
        if (paso < 7) setTimeout(cae, 380); else { document.querySelectorAll('.pa-cl')[gi].classList.add('luz'); document.querySelectorAll('.pa-cl')[gi].style.background = '#ffca28'; setTimeout(function () { revela(g, fin, '📍'); }, 1000); }
      })();
    },
    globos: function (pres, g, fin) {
      var ns = muestra(pres, g, 10);
      pro('<div class="tablero">' + ns.map(function (n, i) { return '<div class="pa-gl" style="background:none;text-align:center;font-size:15px"><span style="font-size:70px;display:block;filter:hue-rotate(' + i * 36 + 'deg)">🎈</span>' + esc(n) + '</div>'; }).join('') + '</div>');
      var els = Array.prototype.slice.call(document.querySelectorAll('.pa-gl')), orden = mezcla(els.filter(function (e, i) { return ns[i] !== g; }));
      (function pop() {
        var e = orden.shift(); if (!e) return setTimeout(function () { revela(g, fin, '🎈'); }, 600);
        tono(300 + Math.random() * 300, 80, 'square'); e.firstChild.textContent = '💥'; setTimeout(function () { e.classList.add('fuera'); }, 200); setTimeout(pop, 380);
      })();
    },
    rasca: function (pres, g, fin) {
      pro('<div style="position:relative;width:min(640px,90vw);height:200px;background:#fff;color:#311b92;border-radius:24px;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:800">' + esc(g) +
        '<canvas id="paRa" width="640" height="200" style="position:absolute;inset:0;width:100%;height:100%;border-radius:24px;cursor:crosshair"></canvas></div><div style="font-size:22px">Rasca con el ratón o espera…</div>');
      var cv = $('paRa'), x = cv.getContext('2d'); x.fillStyle = '#b0bec5'; x.fillRect(0, 0, 640, 200); x.fillStyle = '#78909c'; x.font = 'bold 36px sans-serif'; x.fillText('🪙 RASCA AQUÍ 🪙', 170, 110);
      x.globalCompositeOperation = 'destination-out'; var hecho = false;
      function borra(px, py) { x.beginPath(); x.arc(px, py, 34, 0, 7); x.fill(); }
      cv.onmousemove = function (e) { if (e.buttons) { var r = cv.getBoundingClientRect(); borra((e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 200 / r.height); } };
      var k = 0, iv = setInterval(function () { k++; tic(); for (var j = 0; j < 4; j++) borra(Math.random() * 640, Math.random() * 200); if (k > 40 && !hecho) { hecho = true; clearInterval(iv); x.clearRect(0, 0, 640, 200); setTimeout(function () { revela(g, fin, '🪙'); }, 900); } }, 80);
    },
    pecera: function (pres, g, fin) {
      var ns = muestra(pres, g, 7);
      pro('<div style="position:relative;width:min(900px,94vw);height:380px;background:linear-gradient(#0277bd,#01579b);border-radius:30px;overflow:hidden"><div id="paAnz" style="position:absolute;left:50%;top:-200px;font-size:40px;transition:top 1s">🪝</div>' +
        ns.map(function (n, i) { return '<div class="pa-pe" style="position:absolute;top:' + (40 + i * 46) + 'px;white-space:nowrap;font-size:18px;animation:paNada ' + (5 + Math.random() * 4) + 's linear ' + (-Math.random() * 5) + 's infinite">🐟 ' + esc(n) + '</div>'; }).join('') + '</div>');
      setTimeout(function () { $('paAnz').style.top = '150px'; tic(); }, 1200);
      setTimeout(function () { document.querySelectorAll('.pa-pe').forEach(function (e, i) { if (ns[i] !== g) e.style.opacity = '.2'; else { e.style.animation = 'none'; e.style.left = '42%'; e.style.top = '190px'; e.style.fontSize = '34px'; } }); gana(); }, 3200);
      setTimeout(function () { revela(g, fin, '🎣'); }, 4600);
    },
    bomba: function (pres, g, fin) {
      var ns = muestra(pres, g, 12), gi = ns.indexOf(g);
      pro('<div id="paBo" style="font-size:90px">💣</div>' + tablero(ns));
      var els = Array.prototype.slice.call(document.querySelectorAll('#paEsc .tablero div'));
      luces(els, gi, 3, function () { $('paBo').textContent = '💥'; tono(80, 600, 'sawtooth'); setTimeout(function () { revela(g, fin, '💥'); }, 700); });
    },
    duelo: function (pres, g, otro) {
      pro('<div style="display:flex;gap:30px;align-items:center;flex-wrap:wrap;justify-content:center"><div class="nombre" style="font-size:48px">' + esc(g) + '</div><div style="font-size:90px;animation:paSac .4s infinite">⚔️</div><div class="nombre" style="font-size:48px">' + esc(otro) + '</div></div>' +
        '<p style="font-size:22px;text-align:center">Los dos piensan la misma pregunta. ¿Quién responde?</p><p><button class="bt" data-a="duelo1" data-n="' + esc(g) + '">' + esc(g) + '</button> <button class="bt" data-a="duelo1" data-n="' + esc(otro) + '">' + esc(otro) + '</button></p>');
      gana(); if (otro !== g && SES.ronda.indexOf(otro) >= 0) SES.ronda.splice(SES.ronda.indexOf(otro), 1); else if (otro !== g) SES.ronda.push(otro);
      SES.duelo = otro !== g ? [g, otro] : null;
    },
    cohete: function (pres, g, fin) {
      pro('<div class="reloj" id="paCu">3</div><div id="paCo" style="font-size:140px">🚀</div>');
      var n = 3;
      var iv = setInterval(function () { n--; tono(440, 150); if (n > 0) $('paCu').textContent = n; else { clearInterval(iv); $('paCu').textContent = '¡Despegue!'; tono(880, 400); $('paCo').style.animation = 'paSube 1.4s ease-in forwards'; setTimeout(function () { revela(g, fin, '🌟'); }, 1400); } }, 900);
    }
  };
  ACC.duelo1 = function (b) {
    var quien = b.dataset.n, otro = SES.duelo && SES.duelo[0] === quien ? SES.duelo[1] : SES.duelo ? SES.duelo[0] : null;
    if (otro && SES.ronda.indexOf(otro) < 0) SES.ronda.push(otro);   // el que no respondió vuelve a la ronda
    if (SES.ronda.indexOf(quien) >= 0) SES.ronda.splice(SES.ronda.indexOf(quien), 1);
    turno(quien);
  };

  /* ---------- Turno: pregunta por nivel, pista, escalera ---------- */
  function buscaPregunta(n, quien) {
    var qs = V.participa.preguntas, libre = function (q) { return !SES.usadas[q.id]; };
    var suya = qs.filter(function (q) { return q.nivel === n && q.para && norm(q.para) === norm(quien) && libre(q); });
    if (suya.length) return suya[0];
    var resto = qs.filter(function (q) { return q.nivel === n && !q.para && libre(q); });
    if (!resto.length) { qs.filter(function (q) { return q.nivel === n && !q.para; }).forEach(function (q) { delete SES.usadas[q.id]; }); resto = qs.filter(function (q) { return q.nivel === n && !q.para; }); }   // se acabaron: se repiten
    return resto.length ? resto[Math.floor(Math.random() * resto.length)] : null;
  }
  window.PARTICIPA_BUSCA = function (v, s, n, quien) { V = v; SES = s; return buscaPregunta(n, quien); };   // para pruebas
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function turno(quien) { SES.quien = quien; SES.ganados = 0; SES.duelo = null; pregunta(V.config.inicio); }
  function pregunta(n) {
    var q = buscaPregunta(n, SES.quien);
    if (!q) { var otros = NIVS.filter(function (x) { return x !== n && buscaPregunta(x, SES.quien); }); if (!otros.length) return AVISO('No hay preguntas en el banco.', 'error'); q = buscaPregunta(otros[0], SES.quien); n = otros[0]; }
    SES.usadas[q.id] = 1; SES.q = q; SES.nivel = n; SES.pista = false; SES.comodin = false;
    var cuerpo = '';
    if (q.tipo === 'MC') cuerpo = '<div class="ops">' + q.opciones.map(function (o, i) { return '<div data-o="' + esc(o) + '">' + 'ABCDEFGH'[i] + ') ' + esc(o) + '</div>'; }).join('') + '</div>';
    if (q.tipo === 'VF') cuerpo = '<div class="ops"><div data-o="Verdadero">✔ Verdadero</div><div data-o="Falso">✘ Falso</div></div>';
    if (q.tipo === 'AHORCADO') { SES.letras = {}; SES.fallos = 0; cuerpo = '<div id="paAh" style="font-size:60px">😀</div><div class="hueco" id="paHu"></div><div class="letras">' + 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').map(function (l) { return '<button data-a="letra" data-l="' + l + '">' + l + '</button>'; }).join('') + '</div>'; }
    if (q.tipo === 'REVUELTA') cuerpo = '<div class="hueco">' + esc(mezcla(q.correcta.toUpperCase().replace(/ /g, '').split('')).join('')) + '</div>';
    var seg = q.segundos || (q.tipo === 'RETO' ? 30 : 0);
    pro('<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:center"><div class="nombre" style="font-size:clamp(28px,4vw,52px)">' + esc(SES.quien) + '</div>' + '<span class="pa-n pa-n' + n + '" style="font-size:22px;padding:6px 18px">' + NIV[n] + '</span>' +
      (SES.ganados ? '<span style="font-size:20px">Lleva ' + r2(SES.ganados) + ' pts</span>' : '') + '</div>' +
      (q.enunciado ? '<div class="preg">' + esc(q.enunciado).replace(/\n/g, '<br>') + '</div>' : '') + cuerpo +
      (seg ? '<div class="reloj" id="paRl">' + seg + '</div>' : '') + '<div id="paPi"></div><div id="paRes"></div>' +
      '<p style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' + (q.pista ? '<button class="bt" data-a="pista">💡 Pista (−' + V.config.pista + ')</button>' : '') +
      (q.tipo === 'MC' && q.opciones.length > 2 ? '<button class="bt" data-a="c5050">½ 50/50</button>' : '') + '<button class="bt" data-a="amigo">🤝 Ayuda de un compañero</button>' +
      '<button class="bt" data-a="ver">👁 Ver respuesta</button></p>' +
      '<p style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="bt si" data-a="res" data-r="OK">✔ Correcto</button><button class="bt med" data-a="res" data-r="MEDIO">½ A medias</button>' +
      '<button class="bt no" data-a="res" data-r="NO">✘ Incorrecto</button><button class="bt" data-a="res" data-r="PASO">↷ Pasa</button></p>');
    if (q.tipo === 'AHORCADO') pintaAhorcado();
    clearInterval(SES.reloj);
    if (seg) { var t = seg; SES.reloj = setInterval(function () { t--; var r = $('paRl'); if (!r) return clearInterval(SES.reloj); r.textContent = t; if (t <= 5 && t > 0) tic(); if (t <= 0) { clearInterval(SES.reloj); r.textContent = '⏰'; falla(); } }, 1000); }
  }
  function pintaAhorcado() {
    var w = SES.q.correcta.toUpperCase(), ok = true;
    $('paHu').textContent = w.split('').map(function (c) { if (c === ' ') return ' '; var v = SES.letras[quitaTilde(c)]; if (!v) ok = false; return v ? c : '_'; }).join('');
    $('paAh').textContent = ['😀', '🙂', '😐', '😟', '😨', '😱', '💀'][Math.min(6, SES.fallos)];
    if (ok) { gana(); $('paRes').innerHTML = '<div class="pista" style="background:#43a047;color:#fff">¡Completó la palabra!</div>'; }
  }
  function quitaTilde(c) { return c === 'Ñ' ? 'Ñ' : c.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  ACC.letra = function (b) {
    var l = b.dataset.l; b.disabled = true; SES.letras[l] = 1;
    if (SES.q.correcta.toUpperCase().split('').some(function (c) { return quitaTilde(c) === l; })) tic(); else { SES.fallos++; falla(); }
    pintaAhorcado();
  };
  ACC.pista = function (b) { SES.pista = true; b.disabled = true; $('paPi').innerHTML = '<div class="pista">💡 ' + esc(SES.q.pista) + '</div>'; };
  ACC.c5050 = function (b) {
    b.disabled = true; var malas = mezcla(SES.q.opciones.filter(function (o) { return o !== SES.q.correcta; })).slice(0, SES.q.opciones.length - 2);
    document.querySelectorAll('#paPro .ops div').forEach(function (d) { if (malas.indexOf(d.dataset.o) >= 0) d.classList.add('fuera'); });
  };
  ACC.amigo = function (b) { b.disabled = true; var otros = presentes().filter(function (n) { return n !== SES.quien; }); var a = otros[Math.floor(Math.random() * otros.length)]; $('paPi').innerHTML += '<div class="pista" style="background:#42a5f5;color:#fff">🤝 Le puede ayudar: <b>' + esc(a || '—') + '</b></div>'; };
  ACC.ver = function () {
    var q = SES.q; document.querySelectorAll('#paPro .ops div').forEach(function (d) { if (d.dataset.o === q.correcta) d.classList.add('ok'); });
    if (q.tipo === 'AHORCADO') { q.correcta.toUpperCase().split('').forEach(function (c) { SES.letras[quitaTilde(c)] = 1; }); pintaAhorcado(); }
    if (q.correcta && q.tipo !== 'MC' && q.tipo !== 'VF') $('paRes').innerHTML = '<div class="pista" style="background:#fff">✅ ' + esc(q.correcta) + '</div>';
  };
  ACC.res = function (b) {
    clearInterval(SES.reloj);
    var r = b.dataset.r, t = { estudiante: SES.quien, nivel: SES.nivel, resultado: r, pista: SES.pista };
    document.querySelectorAll('#paPro [data-a="res"]').forEach(function (x) { x.disabled = true; });
    C.A({ action: 'partAnotar', id: V.participa.id, sesion: SES.sesion, turnos: [t] }).then(function (x) {
      var pts = x.puntos[0], a = V.acumulado[SES.quien] = V.acumulado[SES.quien] || { turnos: 0, puntos: 0 };
      a.turnos++; a.puntos = r2(a.puntos + pts); SES.ganados += pts; SES.turnos++;
      if (r === 'OK') gana(); else if (r === 'NO') falla();
      var sig = NIVS[NIVS.indexOf(SES.nivel) + 1], puede = r === 'OK' && V.config.escalera && sig && buscaPregunta(sig, SES.quien);
      var fin = SES.turnos >= V.config.turnos;
      pro('<div class="nombre">' + esc(SES.quien) + '</div><div style="font-size:40px">' + (pts > 0 ? '+' + pts + ' puntos' : r === 'PASO' ? 'Pasó' : '0 puntos') + '</div>' +
        '<div style="font-size:22px">Total: ' + a.puntos + ' pts · nota ' + nota(V.config, a.puntos) + ' / ' + V.config.base + '</div>' +
        (puede && !fin ? '<p style="font-size:28px">¿Te arriesgas a subir a ' + NIV[sig] + '? (vale ' + V.config.puntos[sig] + ')</p><p><button class="bt si" data-a="subir" style="font-size:22px">⬆ Subo a ' + NIV[sig] + '</button> <button class="bt" data-a="otro" style="font-size:22px">Me quedo aquí</button></p>'
          : '<p><button class="bt si" data-a="' + (fin ? 'final' : 'otro') + '" style="font-size:22px">' + (fin ? '🏆 Ver marcador final' : 'Siguiente estudiante ▶') + '</button></p>'));
      SES.sube = sig;
    }).catch(function (e) { document.querySelectorAll('#paPro [data-a="res"]').forEach(function (x) { x.disabled = false; }); err(e); });
  };
  ACC.subir = function () { pregunta(SES.sube); };
  ACC.otro = function () { inicioSesion(); };
  ACC.final = function () { marcador(true); };

  /* ---------- Marcador y libreta ---------- */
  function marcador(final) {
    var cfg = V.config, filas = V.estudiantes.map(function (n) { var a = V.acumulado[n] || { turnos: 0, puntos: 0 }; return { n: n, t: a.turnos, p: a.puntos, nota: nota(cfg, a.puntos) }; })
      .sort(function (a, b) { return b.p - a.p || a.n.localeCompare(b.n, 'es'); });
    var sin = filas.filter(function (f) { return !f.t; }).length;
    pro('<h2 style="margin:0">' + (final ? '🏆 Marcador final' : '🏆 Marcador') + '</h2><div class="marcador"><table><thead><tr><th>#</th><th>Estudiante</th><th>Turnos</th><th>Puntos</th><th>Nota /' + cfg.base + '</th></tr></thead><tbody>' +
      filas.map(function (f, i) { return '<tr><td>' + (i < 3 && f.p ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</td><td>' + esc(f.n) + '</td><td>' + f.t + '</td><td>' + f.p + '</td><td><b>' + f.nota + '</b></td></tr>'; }).join('') + '</tbody></table></div>' +
      (sin ? '<p>' + sin + ' estudiante(s) todavía sin participar.</p>' : '') +
      '<p style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' + (final ? '' : '<button class="bt" data-a="otro">◀ Seguir jugando</button>') + '<button class="bt si" data-a="libreta">📒 Pasar notas a la libreta</button>' +
      '<button class="bt" data-a="otraSesion">↻ Seguir con más turnos</button></p>');
  }
  ACC.otraSesion = function () { SES.turnos = 0; inicioSesion(); };
  ACC.libreta = function () {
    C.A({ action: 'calInicio' }).then(function (r) {
      var mias = r.libretas.filter(function (l) { return norm(l.curso) === norm(V.participa.curso); });
      if (!mias.length) return AVISO('Crea primero la libreta de ' + V.participa.curso + ' en Calificaciones.', 'error');
      pro('<h2>📒 Pasar a la libreta</h2><div style="background:#fff;color:#222;border-radius:20px;padding:20px;width:min(560px,94vw)">' +
        '<label class="campo"><span>Libreta</span><select class="entrada" id="plLib">' + op(mias.map(function (l) { return [l.id, l.curso + ' · ' + l.materia + ' (' + l.estructura + ')']; })) + '</select></label>' +
        '<label class="campo"><span>Unidad (RA, período…)</span><select class="entrada" id="plUni"></select></label>' +
        '<label class="campo"><span>Nombre de la actividad</span><input class="entrada" id="plNom" value="' + esc(V.participa.titulo) + '"></label>' +
        '<p class="suave">Se crea una actividad sobre ' + V.config.base + ' puntos con la nota de cada estudiante que participó. Quien no participó queda en blanco.</p>' +
        '<p><button class="btn primario" data-a="libretaOk">Pasar notas</button> <button class="btn fantasma" data-a="marcador">Cancelar</button></p></div>');
      function unidades() { C.A({ action: 'calLibreta', id: $('plLib').value }).then(function (c) { $('plUni').innerHTML = op(c.libreta.esquema.unidades.map(function (u) { return [u.id, u.nombre]; })); }).catch(err); }
      $('plLib').onchange = unidades; unidades();
    }).catch(err);
  };
  ACC.libretaOk = function (b) {
    var lib = $('plLib').value, cfg = V.config; b.disabled = true;
    var notas = V.estudiantes.filter(function (n) { return (V.acumulado[n] || { turnos: 0 }).turnos; });
    if (!notas.length) { b.disabled = false; return AVISO('Nadie ha participado todavía.', 'error'); }
    C.A({ action: 'calGuardarActividad', actividad: { libretaId: lib, unidad: $('plUni').value, nombre: $('plNom').value || V.participa.titulo, maximo: cfg.base, fecha: new Date().toISOString().slice(0, 10),
      descripcion: 'Participación en clase (Participa): ' + V.participa.titulo } }).then(function (a) {
      return C.A({ action: 'calGuardarNotas', libretaId: lib, notas: notas.map(function (n) { return { actividadId: a.id, estudiante: n, puntos: nota(cfg, V.acumulado[n].puntos) }; }) });
    }).then(function (r) { AVISO('Listo: ' + r.guardadas + ' notas en la libreta.', 'ok'); marcador(true); }).catch(function (e) { b.disabled = false; err(e); });
  };
})();
