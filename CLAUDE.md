# feliperigler.dev — instruções para o Claude

Site pessoal de Felipe Rigler (nome completo: Felipe Rigler Perucci Machado do Amaral): currículo, vitrine do
canal do YouTube e chamada dos cursos (o primeiro é o Laravel Rust, em `/laravelrust`). Desde dez/2026 o site não tem
mais artigos nem portfólio; a versão antiga está guardada na branch `arquivo/v1-artigos-portfolio`, só como histórico. Astro, 100% estático, publicado na Cloudflare (Workers Static Assets)
a cada push na `main`. Textos do site em português do Brasil.

## Comandos

- `npm run dev` — servidor local (rascunhos aparecem)
- `npm run build` — build de produção em `dist/`; rode sempre antes de dar a tarefa por concluída
- `npm run deploy` — build + `wrangler deploy` manual (normalmente quem publica é a Cloudflare)

## Onde fica cada dado

| Dado | Arquivo |
| --- | --- |
| Links, PDF do currículo, nome | `src/data/site.ts` |
| Resumo, formação, competências, áreas dos cursos | `src/data/curriculo.ts` |
| Experiências | `src/content/experiencias.yaml` (`ordem: 1` = mais recente; `atual: true` só no emprego atual) |
| Cursos livres (Training Log) | `src/content/cursos.yaml` (`id` sequencial `cNNN`; `destaque: true` aparece no currículo) |
| Menu (itens e etiqueta NOVO) | `src/data/site.ts` (`nav`); com 2+ cursos, o item do curso vira "CURSOS" com submenu |
| Vídeos do YouTube | `src/content/videos.yaml` (`tipo`: `VÍDEO` ou `CHANGELOG`; Home mostra os 6 mais recentes) |
| URLs antigas (artigos, portfólio, vídeos) | `public/_redirects` |
| Estilos, tokens e animações | `src/styles/global.css` |

## Regras de conteúdo

- **Competências = só o que o Felipe usou em produção, em trabalho real.** Cursos nunca viram competência
  (ex.: Java, C#, React foram só estudados). Itens em estudo ficam no grupo `em estudo` com `[~]`.
- Áreas dos cursos: `Dados` e `Inteligência Artificial` são **separadas**; nunca usar "Dados/IA".
- Não inventar números, resultados, datas ou clientes. O que faltar vira pergunta ao Felipe ou `[placeholder]`.
- Tom: primeira pessoa, honesto, sem guru.

## Identidade visual: Red Team Ops

- Só tema escuro. Cores: `--void #05060c`, `--red #ff2640` (assinatura), `--cyan #3ce6ff` (mira/HUD/comandos `$`),
  `--green #5aff8c` (**uma única palavra de sucesso por página**), `--ink #f0f0f5`, `--ink-muted #969fb4`.
  Texto sobre vermelho é `--void`, nunca branco. Única exceção: `--copper #c8662e` (cor da série Laravel Rust),
  só na etiqueta NOVO do curso no menu.
- Fonte única: DejaVu Sans Mono (Regular e Bold). Nada de cantos arredondados. Sem emoji; usar glifos `▌ // >> ▸ ◂ ● [+] [~] [!]`.
- Rótulos de HUD, títulos e comandos em inglês CAIXA ALTA (`MISSIONS // EXPERIÊNCIA`); mensagem e metadados em português.
- Título de página: lockup de 2 linhas (≤ 12 caracteres cada), a última em vermelho, seguido da barra vermelha.
- Terminal conta história, nunca ensina ataque: sem comandos de ataque reais, IPs ou dados de pessoas.

## Movimento

- Curto e seco: glitch 280 ms `steps(1)`, digitação 12 ms/caractere, mira 420 ms `cubic-bezier(.2,.8,.2,1)`.
- Animar só `transform`, `opacity` e `clip-path`. Loops só no `● REC`, no cursor e na barra "ao vivo" do Uptime.
- `prefers-reduced-motion: reduce` desliga tudo; sem JavaScript o conteúdo aparece completo.

## Segurança (não quebrar)

- CSP estrita em `public/_headers`: **nada de `<script>` ou `<style>` inline** e nenhum script de terceiros.
  Scripts vão em `src/scripts/*.ts` importados via `<script>` processado pelo Astro; estilos em `global.css`.
  Evite atributos `style=""` no markup (use classes).
- Links externos: `target="_blank"` com `rel="noopener noreferrer"` (com `me` nos perfis do Felipe).
- Vídeos só via `youtube-nocookie.com`. Imagens externas só de `i.ytimg.com` (liberado na CSP).
- Em templates `.astro`, não escreva `/*` em texto (o compilador lê como comentário); use `&#42;`.

## Exceção: landing page do curso Laravel Rust (`/laravelrust`)

- Fica em `public/laravelrust/` como HTML/CSS/JS prontos (gerados a partir do canvas de design), fora do layout
  do site. Usa a identidade **Elefante de Cobre** (papel, cobre, DM Sans + Bitter itálico), não a Red Team Ops:
  as regras de identidade e movimento acima não valem para essa pasta. As de segurança valem (sem inline, CSP intacta).
- Os estilos de cada elemento viraram classes `s-*` em `laravelrust.css`; o comportamento está em `app.js`.
- Único script de terceiros do site: o chat da JivoChat, só em `public/laravelrust/index.html`, com uma CSP própria
  para `/laravelrust/*` no `_headers` (libera `*.jivosite.com` e estilos inline). Não leve isso para outras páginas.
- O formulário envia para `POST /api/lista`, o único código de Worker do site (`worker/index.js`, só roda em `/api/*`).
  Guarda no D1 (`lista-laravelrust`, tabela `leads`, migrações em `migrations/`). **O D1 ainda não está configurado**:
  enquanto não estiver, a API responde 503 ("a lista abre em breve"); o passo a passo está no `wrangler.jsonc`. Envio do guia por e-mail é opcional
  (Resend), ligado pelas variáveis do `wrangler.jsonc` e pelos segredos `RESEND_API_KEY` e `UNSUB_SECRET`.
- Ver a lista: `npx wrangler d1 execute lista-laravelrust --remote --command "SELECT email, nome, nivel, aceita_outros, criado_em FROM leads WHERE descadastrado_em IS NULL ORDER BY criado_em DESC"`.
