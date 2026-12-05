// API da lista de espera do curso Laravel Rust (feliperigler.dev/laravelrust).
//
// Só /api/* passa por este Worker (run_worker_first no wrangler.jsonc). O resto do site continua
// sendo arquivo estático servido direto pela Cloudflare, como antes.
//
//   POST /api/lista   inscreve na lista (JSON vindo do app.js ou formulário comum, sem JavaScript)
//   GET  /api/sair    tira o e-mail da lista (link assinado que vai em cada e-mail)
//
// Bindings e variáveis (wrangler.jsonc e `wrangler secret put`):
//   DB               banco D1 com a tabela leads (migrations/0001_lista_laravelrust.sql)
//   ALLOWED_ORIGINS  origens aceitas, separadas por vírgula (ex.: https://feliperigler.dev)
//   UNSUB_SECRET     segredo que assina o link de saída (necessário para o envio de e-mails)
//   RESEND_API_KEY   chave do Resend (opcional: sem ela ninguém recebe e-mail, só fica na lista)
//   MAIL_FROM        remetente, ex.: Felipe Rigler <curso@feliperigler.dev>
//   GUIDE_URL        link do guia PHP → Rust (sem ele o e-mail automático não é enviado)

const NIVEIS = new Set(['', 'nunca', 'pouco', 'producao']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONSENTIMENTO = 'lista-laravelrust-2026-12'; // versão do texto que a pessoa aceitou
const PAGINA = '/laravelrust/';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      // Sem o banco D1 configurado (wrangler.jsonc), a lista ainda não está aberta: não grava nada.
      if (url.pathname.startsWith('/api/') && !env.DB) {
        return json({ ok: false, erro: 'A lista de espera abre em breve. Volte daqui a pouco?' }, 503);
      }
      if (url.pathname === '/api/lista') {
        if (request.method === 'POST') return await inscrever(request, env, ctx, url);
        return json({ ok: false, erro: 'Use POST.' }, 405, { Allow: 'POST' });
      }
      if (url.pathname === '/api/sair' && request.method === 'GET') return await sair(env, url);
      if (url.pathname.startsWith('/api/')) return json({ ok: false, erro: 'Não encontrado.' }, 404);
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error('erro na API da lista', err && err.stack ? err.stack : err);
      return json({ ok: false, erro: 'Não deu certo agora. Tenta de novo em alguns minutos?' }, 500);
    }
  },
};

async function inscrever(request, env, ctx, url) {
  const querJson = (request.headers.get('Accept') || '').includes('application/json');
  const responder = (ok, status, extra = {}) =>
    querJson
      ? json({ ok, ...extra }, status)
      : Response.redirect(new URL(ok ? `${PAGINA}obrigado/` : `${PAGINA}#lista`, url.origin).toString(), 303);

  if (!origemPermitida(request, env, url)) return json({ ok: false, erro: 'Origem não permitida.' }, 403);
  if (Number(request.headers.get('Content-Length') || 0) > 4096) return responder(false, 413, { erro: 'Envio grande demais.' });

  const dados = await lerCorpo(request);
  const email = String(dados.email || '').trim().toLowerCase();
  const nome = limpar(dados.nome, 80);
  const nivel = NIVEIS.has(String(dados.nivel || '')) ? String(dados.nivel || '') : '';
  // Caixa "Também quero receber os lançamentos dos próximos cursos": consentimento separado, desmarcado por padrão.
  const outros = ['1', 'on', 'true'].includes(String(dados.outros || '').toLowerCase()) ? 1 : 0;

  // Robôs: campo escondido preenchido ou envio rápido demais. Responde "ok" sem gravar nada.
  const t = Number(dados.t || 0);
  if (String(dados.site || '').trim() !== '' || (t > 0 && Date.now() - t < 2500)) return responder(true, 200, { guia: false });

  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return responder(false, 400, { erro: 'Confere o e-mail? Parece que falta alguma coisa.' });
  }

  // A lista guarda só nome, e-mail, nível em Rust e a escolha sobre os próximos cursos (mais a data e a
  // versão do aceite). Nada de IP.
  const linha = await env.DB.prepare(
    `INSERT INTO leads (email, nome, nivel, aceita_outros, consentimento, consentido_em)
     VALUES (?1, ?2, ?3, ?4, ?5, datetime('now'))
     ON CONFLICT(email) DO UPDATE SET
       nome = COALESCE(NULLIF(excluded.nome, ''), leads.nome),
       nivel = COALESCE(NULLIF(excluded.nivel, ''), leads.nivel),
       aceita_outros = excluded.aceita_outros,
       consentimento = excluded.consentimento,
       consentido_em = excluded.consentido_em,
       atualizado_em = datetime('now'),
       descadastrado_em = NULL
     RETURNING guia_enviado_em`,
  ).bind(email, nome, nivel, outros, CONSENTIMENTO).first();

  const envioAtivo = Boolean(env.RESEND_API_KEY && env.MAIL_FROM && env.GUIDE_URL && env.UNSUB_SECRET);
  if (envioAtivo && !(linha && linha.guia_enviado_em)) {
    ctx.waitUntil(enviarGuia(env, email, nome, url.origin));
  }
  return responder(true, 200, { guia: envioAtivo });
}

async function sair(env, url) {
  const email = String(url.searchParams.get('e') || '').trim().toLowerCase();
  const assinatura = String(url.searchParams.get('k') || '');
  if (env.UNSUB_SECRET && email && assinatura && assinatura === (await assinar(env.UNSUB_SECRET, email))) {
    await env.DB.prepare("UPDATE leads SET descadastrado_em = datetime('now') WHERE email = ?1").bind(email).run();
    return Response.redirect(new URL(`${PAGINA}sair/`, url.origin).toString(), 303);
  }
  return json({ ok: false, erro: 'Link de saída inválido. Responda qualquer e-mail da lista pedindo para sair.' }, 400);
}

async function enviarGuia(env, email, nome, origin) {
  const primeiro = (nome || '').split(/\s+/)[0] || 'dev';
  const linkSair = `${origin}/api/sair?e=${encodeURIComponent(email)}&k=${await assinar(env.UNSUB_SECRET, email)}`;
  const texto = [
    `Oi, ${primeiro}!`,
    '',
    'Você está na lista de espera do curso Laravel Rust. Aqui está o guia PHP → Rust:',
    env.GUIDE_URL,
    '',
    'Daqui para a frente você recebe atualizações do Laravel Rust, dicas e o aviso da abertura da turma antes de todo mundo.',
    '',
    'Felipe Rigler',
    '',
    `Não quer mais receber? ${linkSair}`,
  ].join('\n');
  const html = `<p>Oi, ${escapar(primeiro)}!</p>
<p>Você está na lista de espera do curso Laravel Rust. Aqui está o guia PHP → Rust:</p>
<p><a href="${escapar(env.GUIDE_URL)}">Baixar o guia PHP → Rust</a></p>
<p>Daqui para a frente você recebe atualizações do Laravel Rust, dicas e o aviso da abertura da turma antes de todo mundo.</p>
<p>Felipe Rigler</p>
<p style="color:#6E645B;font-size:13px">Não quer mais receber? <a href="${escapar(linkSair)}">Sair da lista</a>.</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [email],
      subject: 'Seu guia PHP → Rust chegou',
      text: texto,
      html,
      headers: { 'List-Unsubscribe': `<${linkSair}>` },
    }),
  });
  if (!res.ok) {
    console.error('Resend recusou o envio', res.status, await res.text());
    return;
  }
  await env.DB.prepare("UPDATE leads SET guia_enviado_em = datetime('now') WHERE email = ?1").bind(email).run();
}

// ---------------------------------------------------------------- utilitários

function origemPermitida(request, env, url) {
  // A própria origem do site sempre vale (produção, `wrangler dev` em localhost, preview);
  // ALLOWED_ORIGINS acrescenta outras, se precisar.
  const permitidas = [url.origin, ...String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)];
  const origin = request.headers.get('Origin');
  if (origin) return permitidas.includes(origin);
  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      return permitidas.includes(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return false;
}

async function lerCorpo(request) {
  const tipo = request.headers.get('Content-Type') || '';
  if (tipo.includes('application/json')) return (await request.json().catch(() => ({}))) || {};
  if (tipo.includes('application/x-www-form-urlencoded') || tipo.includes('multipart/form-data')) {
    const form = await request.formData();
    return Object.fromEntries(form.entries());
  }
  return {};
}

function limpar(valor, max) {
  return String(valor || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max);
}

function escapar(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function json(corpo, status = 200, headers = {}) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

async function assinar(segredo, texto) {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(texto));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
