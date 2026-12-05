-- A lista não guarda IP nem de onde a pessoa veio (pedido do Felipe em 05/12/2026).
-- Tira o índice e as duas colunas criadas pela 0001; o que tiver sido gravado nelas some junto.
-- Fica só: nome, e-mail, nível em Rust, versão e data do aceite, datas de envio do guia e de saída.
DROP INDEX IF EXISTS idx_leads_ip_recentes;
ALTER TABLE leads DROP COLUMN ip_hash;
ALTER TABLE leads DROP COLUMN origem;
