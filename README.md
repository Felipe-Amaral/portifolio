# feliperigler.dev

Site pessoal de Felipe Rigler: currículo, portfólio, artigos e vídeos sobre arquitetura no dia a dia.
Feito com [Astro](https://astro.build) como site 100% estático e publicado na Cloudflare.
Identidade visual: **Red Team Ops** (escuro, vermelho, monoespaçado, HUD e terminal).

```
PENSE COMO O ATACANTE. CONSTRUA COMO QUEM DEFENDE.
```

## Rodar no seu computador

Precisa do **Node.js 22.12 ou mais novo** (`node -v`).

```bash
npm install        # instala as dependências e cria o package-lock.json
npm run dev        # abre em http://localhost:4321
npm run build      # gera o site final em dist/
npm run preview    # serve o dist/ para conferir antes de publicar
```

No `npm run dev`, os rascunhos (`rascunho: true`) aparecem. No site publicado, não.

A landing do curso abre em http://localhost:4321/laravelrust também no `npm run dev`, mas lá o formulário
não grava: a API da lista roda no Worker da Cloudflare, que o servidor do Astro não executa.
Para testar a página com a API, veja [Testar a lista no seu computador](#testar-a-lista-no-seu-computador).

## Onde fica cada coisa

| Quero mudar... | Arquivo |
| --- | --- |
| Links (GitHub, YouTube, e-mail), PDF do currículo | `src/data/site.ts` |
| Resumo, formação e competências | `src/data/curriculo.ts` |
| Experiências profissionais | `src/content/experiencias.yaml` |
| Cursos livres (Training Log) | `src/content/cursos.yaml` |
| Artigos | `src/content/artigos/*.md` |
| Estudos de caso (portfólio) | `src/content/casos/*.md` |
| Vídeos | `src/content/videos.yaml` |
| Cores, fontes, animações | `src/styles/global.css` |
| Foto | `public/images/felipe-hero.jpg` |
| Cabeçalhos de segurança | `public/_headers` |
| Landing do curso Laravel Rust (página, estilos, animações) | `public/laravelrust/` |
| API da lista de espera | `worker/index.js` |
| Tabela da lista de espera | `migrations/*.sql` |
| Configuração da Cloudflare (Worker, D1, variáveis) | `wrangler.jsonc` |

Regra do currículo: **competências são só o que foi usado em produção**. Cursos ficam no Training Log e nunca viram competência.

## Publicar conteúdo

Todo conteúdo novo é um commit. Ao dar `git push` na `main`, a Cloudflare faz o build e publica em 1 ou 2 minutos.
Dá para fazer pelo celular, editando os arquivos direto no GitHub.

**Artigo novo:** copie `src/content/artigos/_modelo-adr.md` para um nome sem `_` (ex.: `race-conditions-na-bilhetagem.md`),
preencha e troque `rascunho: true` para `false`. O nome do arquivo vira a URL `/artigos/race-conditions-na-bilhetagem/`.
Cada `## Título` entra no índice lateral. A caixa "Red Team View" é o bloco `<aside class="redteam">`.

**Estudo de caso:** mesmo processo, a partir de `src/content/casos/_modelo-caso.md`. O caso com `destaque: true` aparece grande no topo do portfólio.

**Vídeo:** suba no YouTube e adicione um item em `src/content/videos.yaml` (o arquivo tem um exemplo comentado).
Para mostrar o vídeo dentro de um artigo, coloque `video: ID-do-YouTube` no topo do artigo.

**Curso:** adicione um item em `src/content/cursos.yaml` com `id` novo (ex.: `c116`).
Use `destaque: true` para ele aparecer no currículo.

**Experiência:** adicione um item em `src/content/experiencias.yaml` e ajuste o campo `ordem` (1 = mais recente).
Mova o `atual: true` para o emprego atual.

## Deploy na Cloudflare (primeira vez)

O site é estático: a Cloudflare serve a pasta `dist/`. A única exceção é a API da lista de espera do curso
Laravel Rust (`/api/*`), que roda como Worker e grava no D1 (veja [Landing do curso Laravel Rust](#landing-do-curso-laravel-rust-laravelrust)).

1. **GitHub:** crie um repositório vazio (ex.: `feliperigler.dev`). Na pasta do projeto, rode `npm install` uma vez
   (gera o `package-lock.json`, que o CI precisa), confira com `npm run build` e faça o primeiro push:
   ```bash
   git init -b main
   git add .
   git commit -m "feat: site v1.0"
   git remote add origin git@github.com:SEU-USUARIO/feliperigler.dev.git
   git push -u origin main
   ```
2. **Cloudflare:** no painel, vá em **Workers & Pages → Create → Import a repository**, conecte o GitHub e escolha o repositório.
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - A configuração está em `wrangler.jsonc` (assets em `./dist`, página 404 própria).
3. **Domínio:** com `feliperigler.dev` na Cloudflare (comprado no Cloudflare Registrar ou com os nameservers apontados para ela),
   abra o Worker **feliperigler → Settings → Domains & Routes → Add → Custom domain** e informe `feliperigler.dev`.
   O `.dev` exige HTTPS, e a Cloudflare já entrega o certificado.

A partir daí, cada push na `main` publica sozinho, e cada pull request roda o CI (`.github/workflows/ci.yml`).

Também dá para publicar direto do seu computador: `npx wrangler login` uma vez e depois `npm run deploy`.

## Landing do curso Laravel Rust (`/laravelrust`)

Página de captação da lista de espera, publicada em https://feliperigler.dev/laravelrust.
Usa a identidade **Elefante de Cobre** (papel, cobre, DM Sans e Bitter itálico), separada da Red Team Ops do resto do site.

- **Página:** `public/laravelrust/` com HTML, CSS e JavaScript prontos, gerados a partir do canvas de design.
  Os estilos de cada elemento são as classes `s-*` do `laravelrust.css`; o comportamento está no `app.js`.
  Também ficam ali as páginas `obrigado/`, `privacidade/` e `sair/`, as imagens e as fontes.
- **API:** `worker/index.js`, que só roda em `/api/*` (`run_worker_first` no `wrangler.jsonc`).
  - `POST /api/lista` valida o e-mail, confere a origem, ignora robôs (campo escondido e envio rápido demais),
    limita 5 inscrições por IP a cada 10 minutos (guarda só um hash do IP) e grava na tabela `leads` do D1.
    Sem JavaScript, o formulário também funciona e cai em `/laravelrust/obrigado/`.
  - `GET /api/sair` tira o e-mail da lista pelo link assinado que vai em cada e-mail.
- **Banco:** D1 `lista-laravelrust`, com a tabela criada pelas migrações em `migrations/`.

### Configurar pela primeira vez

Rode na pasta do projeto, depois de `npx wrangler login`:

1. Crie o banco e cole o `database_id` que aparecer no `wrangler.jsonc`, no lugar de `COLE_AQUI_O_DATABASE_ID`:
   ```bash
   npx wrangler d1 create lista-laravelrust
   ```
2. Crie a tabela no banco de produção:
   ```bash
   npx wrangler d1 migrations apply lista-laravelrust --remote
   ```
3. Crie os segredos, colando um texto aleatório longo em cada um (dá para gerar com `openssl rand -hex 32`):
   ```bash
   npx wrangler secret put UNSUB_SECRET
   npx wrangler secret put IP_SALT
   ```
4. O token `CLOUDFLARE_API_TOKEN` usado pelo GitHub Actions precisa da permissão **Account › D1 › Edit**
   (painel da Cloudflare › My Profile › API Tokens). Sem ela, o deploy da `main` falha.
5. Troque `[SEU E-MAIL DE CONTATO]` em `public/laravelrust/privacidade/index.html`.

### Testar a lista no seu computador

Para ver a página com a API e um banco local (separado do de produção), igual ao que vai para o ar:

```bash
npm run build
npx wrangler d1 migrations apply lista-laravelrust --local
npx wrangler dev        # abre em http://localhost:8787/laravelrust
```

A API aceita envios vindos do próprio endereço do site, então o teste em `localhost` funciona sem configuração extra.
Variáveis só para o teste local vão num arquivo `.dev.vars` (fica fora do Git).

### Ver e exportar a lista

```bash
npx wrangler d1 execute lista-laravelrust --remote --command "SELECT email, nome, nivel, origem, criado_em FROM leads WHERE descadastrado_em IS NULL ORDER BY criado_em DESC"
npx wrangler d1 export lista-laravelrust --remote --output lista.sql   # cópia completa do banco
```

O plano grátis do D1 aguenta bem a lista (100 mil gravações por dia, 5 GB). Não versione os arquivos exportados: têm dados pessoais.

### Mandar o guia por e-mail (opcional)

Sem esta parte, as inscrições só ficam guardadas, e a confirmação na página avisa que o guia chega quando ficar pronto.

1. Crie uma conta no [Resend](https://resend.com) e verifique o domínio `feliperigler.dev` (os registros de DNS vão no painel da Cloudflare).
2. No `wrangler.jsonc`, preencha `MAIL_FROM` (ex.: `Felipe Rigler <curso@feliperigler.dev>`) e `GUIDE_URL` (link do PDF do guia).
3. Guarde a chave: `npx wrangler secret put RESEND_API_KEY`.

O plano grátis do Resend manda até 100 e-mails por dia. Cada pessoa recebe o guia uma vez só, com o link para sair da lista.
Erros de envio aparecem nos logs do Worker, no painel da Cloudflare.

## Segurança

- **CSP estrita** em `public/_headers`: só scripts e estilos do próprio domínio. O build nunca gera `<script>` ou `<style>` inline
  (`astro.config.mjs`), e o CI falha se aparecer algum. A landing do curso segue a mesma regra.
- Vídeos usam `youtube-nocookie.com`. Nenhum script de terceiros, nenhum rastreador.
  A única exceção é o chat da JivoChat na landing do curso: a CSP de `/laravelrust/*` no `_headers` libera
  `*.jivosite.com` só nessas páginas. O `npm run dev` não aplica o `_headers`; para ver o chat com a CSP de verdade,
  use o `wrangler dev` ou confira o console do navegador depois do deploy.
- A API da lista barra robôs no próprio servidor, sem captcha de terceiros, e nunca guarda o IP, só um hash dele.
- HSTS com preload, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy`.
- O Dependabot abre PRs semanais para atualizar dependências, e o CI roda `npm audit`.

Para conferir os cabeçalhos depois do deploy: `curl -sI https://feliperigler.dev | grep -iE 'content-security|strict-transport'`
ou cole a URL em [securityheaders.com](https://securityheaders.com).

## Animações

Seguem os tokens de movimento do design system Red Team Ops: glitch de 280 ms, digitação de 12 ms por caractere,
mira travando em 420 ms e transição entre páginas com corte de glitch (View Transitions, sem JavaScript).
Animamos só `transform`, `opacity` e `clip-path`. Quem usa "reduzir movimento" no sistema vê tudo estático.

## Atualizar o Astro

```bash
npx @astrojs/upgrade
```

Fontes: DejaVu Sans Mono (licença livre em `public/fonts/LICENSE-DejaVu.txt`). Na landing do curso, também
DM Sans e Bitter (licença OFL em `public/laravelrust/fontes/`).
