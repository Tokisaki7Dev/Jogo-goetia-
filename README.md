# Ars Goetia: O Selo da Coroa Partida

ARPG 3D isométrico em tempo real construído com **Three.js + React + TypeScript** no front-end e uma API leve em **Node.js + Express** no back-end para *cloud save*, registro de marcos da campanha e *healthcheck*, pronto para GitHub e VPS (4 GB RAM / 2 vCPU).

## Estrutura do Projeto

```text
ars-goetia/
├── client/                  # Jogo 3D isométrico (HTML, CSS, TS/React, Three.js, assets, dist)
│   ├── public/
│   ├── src/
│   │   ├── components/      # TitleScreen, GameHud, GrimoireModal, GameModal
│   │   └── game/            # OssuaryEngine, combatLogic, goetia72, models, textures, cloudSave
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/                  # API leve Node.js (cloud save, eventos, healthcheck)
│   ├── src/
│   │   ├── routes/          # /api/health, /api/saves/:slotId, /api/events
│   │   ├── app.ts
│   │   ├── index.ts
│   │   └── validation.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── .gitignore
├── package.json             # Scripts unificados da raiz (dev, build, start, lint, test)
└── README.md
```

## Desenvolvimento Local

Na raiz do projeto:

```bash
npm install
npm run dev
```

Isso inicia o servidor Express na porta `3000` com as rotas `/api/*` e o middleware do Vite servindo `client/`.

Para rodar os testes unitários e validação de tipos:

```bash
npm test
npm run lint
npm run build
```

## Endpoints da API (`server/`)

- `GET /api/health` — Status e uptime do serviço para Nginx/Docker/VPS.
- `GET /api/saves/:slotId` — Carrega o JSON `SavePayloadV2` do slot informado.
- `PUT /api/saves/:slotId` — Valida e persiste o `SavePayloadV2` no diretório configurado (`SAVE_DATA_DIR`).
- `DELETE /api/saves/:slotId` — Remove o save de nuvem do slot.
- `GET /api/events` e `POST /api/events` — Registro leve em memória (buffer circular de 200 eventos) de pactos, atos concluídos, escolhas e desfechos.

## Deploy em VPS (4 GB RAM / 2 vCPU)

1. Copie `server/.env.example` para `server/.env` (ou defina `PORT=3000` e `NODE_ENV=production` no ambiente).
2. Execute `npm install && npm run build`.
3. Inicie com `NODE_ENV=production npm start` (ou via PM2 / systemd apontando para `server/dist/index.js`).
4. O servidor servirá automaticamente os arquivos estáticos compilados em `client/dist/` e a API `/api/*` no mesmo processo e porta.
