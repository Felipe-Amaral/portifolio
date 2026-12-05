-- Lista de espera do curso Laravel Rust (feliperigler.dev/laravelrust).
-- Guarda só nome, e-mail e nível em Rust, mais as datas e a versão do aceite. Nada de IP nem origem.
-- Aplicar: npx wrangler d1 migrations apply lista-laravelrust --remote
CREATE TABLE IF NOT EXISTS leads (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  email            TEXT NOT NULL UNIQUE,
  nome             TEXT,
  nivel            TEXT,              -- '', nunca, pouco, producao
  consentimento    TEXT NOT NULL,     -- versão do texto aceito
  consentido_em    TEXT NOT NULL,
  criado_em        TEXT NOT NULL DEFAULT (datetime('now')),
  atualizado_em    TEXT NOT NULL DEFAULT (datetime('now')),
  guia_enviado_em  TEXT,
  descadastrado_em TEXT
);
