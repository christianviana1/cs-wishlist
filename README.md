# CS Wishlist

Inventário de CS2 (via Steam) + wishlist de skins, como PWA.

## Setup local

1. Copie `.env.example` para `.env` e preencha:
   - `DATABASE_URL`: string de conexão do seu MySQL (ex: o do Coolify).
   - `STEAM_API_KEY`: gere em https://steamcommunity.com/dev/apikey
   - `SESSION_SECRET`: qualquer string aleatória longa (ex: `openssl rand -base64 32`)
   - `APP_URL`: URL pública do app (`http://localhost:3000` em dev)

2. Instale as dependências e gere o client do Prisma:
   ```bash
   npm install
   npm run prisma:generate
   ```

3. Rode a migration inicial contra o seu MySQL (cria as tabelas):
   ```bash
   npm run prisma:migrate -- --name init
   ```

4. Importe o catálogo de skins (necessário para a busca da wishlist funcionar):
   ```bash
   npm run ingest:skins
   ```

5. Suba o servidor de dev:
   ```bash
   npm run dev
   ```

Obs: o service worker do PWA fica desabilitado em dev (`next dev`). Para testar a instalação do PWA, use um build de produção (`npm run build && npm run start`).

## Deploy no Coolify

- App: aponte o Coolify para este repositório com o `Dockerfile` incluso (usa `output: standalone`).
- Banco: use o MySQL que já roda no seu Coolify — só configure `DATABASE_URL` nas env vars do app.
- Env vars necessárias no Coolify: `DATABASE_URL`, `STEAM_API_KEY`, `SESSION_SECRET`, `APP_URL` (a URL pública real, https, atrás do Traefik).
- Depois do primeiro deploy, rode `npm run prisma:migrate` e `npm run ingest:skins` uma vez (via um shell no container ou um job) para criar as tabelas e popular o catálogo de skins.

## O que falta (fora do escopo desta primeira versão)

- Visual estilo FloatDB (float, paintseed, adesivos) por item do inventário.
- Exportar imagem da skin como wallpaper.
