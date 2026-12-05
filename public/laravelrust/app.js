// Landing page do curso Laravel Rust (feliperigler.dev/laravelrust).
// Sem JavaScript a página aparece completa e o formulário envia direto para /api/lista.
// Com JavaScript: envio sem recarregar, revelação das seções, barras e números contando
// e o terminal digitado. prefers-reduced-motion desliga as animações.
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // ---------------------------------------------------------------- lista de espera
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var loadedAt = Date.now();

  // De onde a pessoa chegou: parâmetros utm do link (ex.: ?utm_source=youtube&utm_medium=video&utm_campaign=acoplamento)
  // ou o site que trouxe a pessoa até aqui. Vai junto com a inscrição; sem nada disso, "direto".
  var origem = (function () {
    try {
      var q = new URLSearchParams(location.search);
      var utm = ['utm_source', 'utm_medium', 'utm_campaign'].map(function (k) { return (q.get(k) || '').trim(); }).filter(Boolean);
      if (utm.length) return utm.join(' / ').slice(0, 200);
      if (document.referrer) {
        var host = new URL(document.referrer).hostname;
        if (host && host !== location.hostname) return ('site: ' + host).slice(0, 200);
      }
    } catch (e) { /* segue como direto */ }
    return 'direto';
  })();
  var forms = Array.prototype.slice.call(document.querySelectorAll('form.js-lista'));

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function showSent(nome, guia) {
    var first = (nome || '').trim().split(/\s+/)[0] || 'dev';
    each('.js-first-name', function (el) { el.textContent = first; });
    each('.js-guia-sim', function (el) { el.hidden = !guia; });
    each('.js-guia-nao', function (el) { el.hidden = !!guia; });
    each('.js-open', function (el) { el.hidden = true; });
    each('.js-sent', function (el) { el.hidden = false; });
  }

  function showOpen() {
    each('.js-sent', function (el) { el.hidden = true; });
    each('.js-open', function (el) { el.hidden = false; });
    var email = document.getElementById('lp-email');
    if (email) email.focus();
  }

  each('.js-reset', function (btn) { btn.addEventListener('click', showOpen); });

  each('.js-level', function (btn) {
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      each('.js-level', function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      forms.forEach(function (f) { if (f.nivel) f.nivel.value = on ? btn.getAttribute('data-level') : ''; });
    });
  });

  // e-mail digitado num formulário aparece no outro
  forms.forEach(function (form) {
    form.noValidate = true;
    form.email.addEventListener('input', function () {
      forms.forEach(function (f) { if (f !== form) f.email.value = form.email.value; });
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var box = form.closest('.js-open');
      var erro = box && box.querySelector('.js-error');
      var btn = form.querySelector('button[type="submit"]');
      var nomeEl = document.getElementById('lp-nome');
      var email = (form.email.value || '').trim();
      function fail(msg) {
        if (erro) { erro.textContent = msg; erro.hidden = false; }
        form.email.focus();
      }
      if (erro) erro.hidden = true;
      if (!EMAIL_RE.test(email)) { fail('Confere o e-mail? Parece que falta alguma coisa.'); return; }
      var payload = {
        nome: nomeEl ? nomeEl.value.trim() : '',
        email: email,
        nivel: form.nivel ? form.nivel.value : '',
        origem: origem,
        site: form.site ? form.site.value : '',
        t: loadedAt
      };
      if (btn) btn.disabled = true;
      fetch('/api/lista', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; });
      }).then(function (r) {
        if (r.res.ok && r.data.ok) { showSent(payload.nome, !!r.data.guia); return; }
        fail(r.data.erro || 'Não deu certo agora. Tenta de novo em alguns minutos?');
      }).catch(function () {
        fail('Sem conexão com o servidor. Confere a internet e tenta de novo.');
      }).then(function () {
        if (btn) btn.disabled = false;
      });
    });
  });

  // botão fixo do celular some enquanto o cartão da lista está na tela
  var sticky = document.querySelector('.lp-sticky');
  var lista = document.getElementById('lista');
  if (sticky && lista && hasIO) {
    new IntersectionObserver(function (entries) {
      sticky.classList.toggle('is-off', entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(lista);
  }

  if (reduce || !hasIO) return;

  // ---------------------------------------------------------------- revelação das seções
  var revealIds = ['agora', 'muda', 'muda-cards', 'lp-term', 'programa', 'prog-list', 'prog-bonus', 'para-quem',
    'sobre', 'duvidas', 'faq1', 'faq2', 'faq3', 'faq4', 'faq5', 'faq6', 'faq7', 'faq8', 'pergunta', 'final'];
  var limit = window.innerHeight * 0.9;
  var onReveal = {};
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.setAttribute('data-in', 'true');
      revealIO.unobserve(en.target);
      if (onReveal[en.target.id]) onReveal[en.target.id]();
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });

  revealIds.forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (el.getBoundingClientRect().top < limit) return; // já na tela: fica como está
    el.setAttribute('data-in', 'false');
    revealIO.observe(el);
  });

  // ---------------------------------------------------------------- terminal digitado
  var term = document.getElementById('lp-term');
  if (term) {
    var segs = Array.prototype.slice.call(term.querySelectorAll('.js-seg'));
    var full = segs.map(function (s) { return s.textContent; });
    var caret = document.createElement('span');
    caret.className = 'lp-caret';
    caret.setAttribute('aria-hidden', 'true');

    // roteiro: quantos caracteres aparecem a cada tique de 30 ms
    var steps = [0];
    var v = 0;
    var hold = function (n) { for (var i = 0; i < n; i++) steps.push(v); };
    Array.prototype.forEach.call(term.querySelectorAll('.js-tline'), function (line) {
      var kind = line.getAttribute('data-kind');
      var len = 0;
      Array.prototype.forEach.call(line.querySelectorAll('.js-seg'), function (s) { len += s.textContent.length; });
      if (kind === 'b') { hold(4); return; }
      if (kind === 'c') { v += len; hold(8); return; }
      v += 2; hold(3);
      for (var i = 2; i < len; i++) { v += 1; steps.push(v); }
      hold(10);
    });

    var render = function (count) {
      var left = count;
      var last = null;
      segs.forEach(function (s, i) {
        var n = Math.max(0, Math.min(full[i].length, left));
        left -= full[i].length;
        s.textContent = full[i].slice(0, n);
        if (n > 0) last = s;
      });
      (last || segs[0]).after(caret);
    };

    var typing = false;
    var startTyping = function () {
      if (typing) return;
      typing = true;
      var i = 0;
      var timer = setInterval(function () {
        i += 1;
        if (i >= steps.length) { clearInterval(timer); render(v); return; }
        if (steps[i] !== steps[i - 1]) render(steps[i]);
      }, 30);
    };

    if (term.getAttribute('data-in') === 'false') {
      render(0);
      onReveal['lp-term'] = startTyping;
    } else {
      render(0);
      startTyping();
    }
  }

  // ---------------------------------------------------------------- comparativo: barras e números
  var bench = document.getElementById('lp-bench');
  if (bench) {
    var bars = Array.prototype.slice.call(bench.querySelectorAll('.js-bar'));
    var nums = Array.prototype.slice.call(bench.querySelectorAll('.js-count'));
    var raf = 0;
    var running = false;
    var done = false;
    var paint = function (p) {
      bars.forEach(function (b) { b.style.width = 'calc(' + b.getAttribute('data-w') + '% * ' + p.toFixed(3) + ')'; });
      nums.forEach(function (n) {
        var to = Number(n.getAttribute('data-to'));
        n.textContent = Math.round(to * p).toLocaleString('pt-BR') + (n.getAttribute('data-suffix') || '');
      });
    };
    var run = function () {
      if (running || done) return;
      running = true;
      var t0 = performance.now();
      var step = function (now) {
        var x = Math.min(1, (now - t0) / 1400);
        paint(1 - Math.pow(1 - x, 3));
        if (x < 1) raf = requestAnimationFrame(step);
        else { running = false; done = true; }
      };
      raf = requestAnimationFrame(step);
    };
    var reset = function () {
      cancelAnimationFrame(raf);
      running = false;
      done = false;
      paint(0);
    };
    paint(0);
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) reset();
        else if (en.intersectionRatio >= 0.35) run();
      });
    }, { threshold: [0, 0.35] }).observe(bench);
  }
})();
