-- Lista de espera do curso Laravel Rust (feliperigler.dev/laravelrust).
-- Aplicar: npx wrangler d1 migrations apply lista-laravelrust --remote
CREATE TABLE IF NOT EXISTS leads (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  email            TEXT NOT NULL UNIQUE,
  nome             TEXT,
  nivel            TEXT,              -- '', nunca, pouco, producao
  origem           TEXT,              -- utm_source / utm_medium / utm_campaign ou site de origem
  ip_hash          TEXT,              -- hash do IP com sal: só para limitar envios em massa
  consentimento    TEXT NOT NULL,     -- versão do texto aceito
  consentido_em    TEXT NOT NULL,
  criado_em        TEXT NOT NULL DEFAULT (datetime('now')),
  atualizado_em    TEXT NOT NULL DEFAULT (datetime('now')),
  guia_enviado_em  TEXT,
  descadastrado_em TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_ip_recentes ON leads (ip_hash, atualizado_em);
