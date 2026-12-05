-- Volta a guardar de onde a pessoa chegou na página (pedido do Felipe em 05/12/2026).
-- Fica a primeira origem: se a pessoa se inscrever de novo, a origem não muda.
-- Exemplos: "youtube / video / acoplamento" (parâmetros utm), "site: www.linkedin.com", "direto".
ALTER TABLE leads ADD COLUMN origem TEXT;
