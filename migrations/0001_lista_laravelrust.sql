-- Lista de espera do curso Laravel Rust (feliperigler.dev/laravelrust).
-- Guarda só nome, e-mail, nível em Rust e se a pessoa quer saber dos próximos cursos, mais as datas e a
-- versão do aceite. Nada de IP nem origem.
-- Aplicar: npx wrangler d1 migrations apply lista-laravelrust --remote
CREATE TABLE IF NOT EXISTS leads (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  email            TEXT NOT NULL UNIQUE,
  nome             TEXT,
  nivel            TEXT,              -- '', nunca, pouco, producao
  aceita_outros    INTEGER NOT NULL DEFAULT 0, -- 1 = marcou "quero receber os lançamentos dos próximos cursos"
  consentimento    TEXT NOT NULL,     -- versão do texto aceito
  consentido_em    TEXT NOT NULL,
  criado_em        TEXT NOT NULL DEFAULT (datetime('now')),
  atualizado_em    TEXT NOT NULL DEFAULT (datetime('now')),
  guia_enviado_em  TEXT,
  descadastrado_em TEXT
);
