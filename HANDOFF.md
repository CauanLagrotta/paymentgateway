# HANDOFF — de onde o próximo agente segue

> [!tip] TL;DR
> Simulador de gateway AmploPay (teste técnico) em `/home/c2000/projects/paymentgateway`,
> branch `cauan-lagrotta`. **Fases 0–2 feitas** (Fase 1 e 2 **não commitadas**).
> Próximo passo exato: **commitar Fase 1 + Fase 2 com o plano já aprovado/pendente de OK
> do usuário** (ver "Próximo passo"), depois iniciar a Fase 3 (Etapa 1 — cobrança).
> **Nunca commitar/push sem permissão explícita do usuário.**

Atualizado em: 2026-12-03 (após conclusão e review da Fase 2).

---

## 1. Workflow obrigatório (instruções do usuário — INEGOCIÁVEL)

Estas regras vêm direto das instruções do usuário na sessão anterior e valem
para **todas** as fases:

1. **Antes de cada fase:** rodar `/review` (skill
   `review-before-mr` → `/home/c2000/.claude/skills/review-before-mr/SKILL.md`,
   com as regras P4F em `/home/c2000/.claude/plugins/cache/p4f-standards/p4f-nodejs-standards/1.14.0/rules/`)
   e depois `/smart-commit`
   (`/home/c2000/.config/opencode/commands/smart-commit.md`) — o smart-commit
   gera **apenas o plano** de commits.
2. **Commit e push SÓ com permissão explícita do usuário.** `/smart-commit`
   apresenta o plano; espera o "pode commitar".
3. **Padrão de commit/branch** conforme
   `fitcultural/PADROES-DE-ENTREGA.md` (prevalece sobre o que o smart-commit
   sugerir — o smart-commit sugere escopo, o padrão do repo é **sem escopo**):
   - branch: `cauan-lagrotta`
   - formato: `<tipo>: <descrição em inglês imperativo>`
   - tipos: `feat` `fix` `docs` `test` `chore` `refactor` `ci`
   - exemplo: `feat: add prisma schema, migration and seed`
4. **Toda decisão** (inclusive as do review) vai para `DECISOES.md` — uma
   seção numerada (`## N. Título`) + linha no "Registro de mudanças".
5. **Validações antes de apresentar qualquer fase:** `npm run typecheck`,
   `npm run lint`, `npx prettier --check .`, `npm test` — tudo verde, e os 4
   processos do `npm run dev` respondendo `/health`.
6. **Idioma:** respostas e comentários em pt-BR; nomes de código em inglês.
7. Escopo mínimo primeiro (ver "Fases").

---

## 2. Status das fases

| Fase | O que é | Status | Commit |
|---|---|---|---|
| **0** | Scaffold do monorepo (workspaces, Express/TS ×4, Vite/React/Tailwind, Vitest, tooling) | ✅ concluída | ✅ **7 commits** na `cauan-lagrotta` (`884fc81`…`093dcc9`) |
| **1** | `ESPECIFICACAO.md` — 15 respostas antes do código | ✅ concluída + review feito (2 HIGH corrigidos) | ⛔ **NÃO commitada** — usuário está analisando; **não commitar até ele liberar** |
| **2** | Prisma + SQLite: schema (9 modelos), migração `init`, adapter `better-sqlite3` + `prisma.config.ts`, seed idempotente, `db:init`, 8 testes de constraints | ✅ código pronto; `/review` feito (WARNING) e **todos os 8 achados corrigidos**; validações verdes (16/16 testes) | ⛔ **NÃO commitada** — plano de 5 commits apresentado, aguardando OK do usuário (ver "Próximo passo") |
| **3** | Etapa 1 do enunciado — **Cobrança** (`POST /charges`, `Idempotency-Key`, estados) | ⬜ pendente | — |
| **4** | Etapa 2 — **Pagamento e provedor** (provedor fake :4001, callbacks/dedup) | ⬜ pendente | — |
| **5** | Etapa 3 — **Aviso ao produtor** (webhook assinado HMAC, 3 tentativas, fila morta) | ⬜ pendente | — |
| **6** | **Tela de suporte** (linha do tempo: eventos, tentativas, lançamentos) | ⬜ pendente | — |
| **7** | **Frontend** (fluxo no Vite :5173) | ⬜ pendente | — |
| **8** | **Casos A e C** (`casos/caso-a.md`, `caso-c.md` + reprodução no simulador) | ⬜ pendente | — |
| **9** | Etapa 4 — **Saldo, taxas e conciliação** (ledger) | ⬜ pendente | — |
| **10** | Etapa 5 — **Saque** | ⬜ pendente | — |
| **11** | **Caso B** + `LEIAME.md` (desejável) | ⬜ pendente | — |

> [!warning] Fases 3–11 são **reconstruídas**
> O plano detalhado original (3–11) não está em arquivo nesta sessão; a lista
> acima foi montada a partir do consolidado: *"mínimo primeiro (etapas 1–3 +
> tela de suporte + casos A e C), depois etapas 4–5 + caso B; ordem 7→8
> (frontend → casos) mantida"* + objetivo final (LEIAME.md). **Confirme com o
> usuário** antes de seguir cegamente a numeração — o conteúdo de cada fase
> (etapas do `ENUNCIADO.md`) está correto; só a numeração pode diferir do
> plano original.

**Regras de escopo (do usuário):**

- **Mínimo:** Etapas 1–3 + tela de suporte + casos **A e C** (fases 3–8).
- **Desejável:** Etapas 4–5 + caso **B** (fases 9–11).
- Ordem 7→8 (frontend antes dos casos) é intencional — manter.
- Caso D é só de escrita, sem simulador (`CASOS.md`).

---

## 3. Próximo passo (passo exato)

1. **Apresentar/reapresentar o plano de commits da Fase 1 + 2** (já montado)
   e **esperar o OK do usuário** para commitar:

   | # | Mensagem | Arquivos |
   |---|---|---|
   | 1 | `docs: add gateway simulator specification` | `ESPECIFICACAO.md` |
   | 2 | `feat: add prisma schema, migration and seed` | `backend/prisma/**`, `backend/prisma.config.ts`, `backend/src/db.ts`, `backend/.env.example`, `backend/scripts/`, `backend/package.json`, `package-lock.json`, `backend/tsconfig.json` |
   | 3 | `test: add prisma constraint tests` | `backend/test/prisma.test.ts` |
   | 4 | `chore: allow node globals and console in local scripts` | `eslint.config.mjs` |
   | 5 | `docs: record phase 2 decisions and db setup` | `DECISOES.md`, `README.md` |

   Obs.: `DECISOES.md` tem linhas das Fases 1 e 2 no registro — entra inteiro
   no commit 5 (ou dividir com `git add -p` se o usuário pedir rastreio por fase).

2. Com permissão: `git add` dos paths acima + `git commit` (um por linha) na
   branch `cauan-lagrotta`. **Não fazer push** — ver bloqueio abaixo.
3. Iniciar a **Fase 3** (Etapa 1 — cobrança): implementar, testar, rodar
   `/review`, apresentar plano `/smart-commit`, esperar OK.
4. Ao final de cada fase: atualizar `DECISOES.md` e a tabela deste arquivo.

---

## 4. Bloqueios conhecidos

- **Push para `origin` (`amplopaydevelop/paymentgateway`) está bloqueado:**
  a conta `CauanLagrotta` tem permissão **READ** (erro 403 no push). Precisa
  liberar **Write** ou o usuário indicar repo próprio. Commits ficam locais
  até lá.
- **PR `cauan-lagrotta` → `main`:** só abrir **ao final dos itens mínimos**
  (fases 3–8), conforme instrução do usuário.
- **Fase 1 (`ESPECIFICACAO.md`):** usuário analisando — não commitar sem
  liberação expressa.
- **Entrega:** até **04/12 17:05**; call de review **07/12**.

---

## 5. Estado do repo (2026-12-03)

- Branch `cauan-lagrotta`, 7 commits locais da Fase 0 (mais 3 commits antigos
  do template: `382a997`, `5f09b06`, `09883c8`).
- Working tree **sujo** com tudo da Fases 1–2 (ver `git status` — é esperado):
  `ESPECIFICACAO.md` (untracked), `backend/prisma/**`, `prisma.config.ts`,
  `src/db.ts`, `test/prisma.test.ts`, `scripts/`, `.env.example`, alterações em
  `package.json`, `tsconfig.json`, `eslint.config.mjs`, `DECISOES.md`,
  `README.md`, `package-lock.json`.
- `backend/.env` e `backend/dev.db` existem localmente e estão **gitignored**
  (ok — `DATABASE_URL` só aponta caminho de arquivo, não é segredo; versão
  versionada é `.env.example`).
- Banco: SQLite `backend/dev.db`, migração única `prisma/migrations/*_init/`
  (**recriada** em 03/12 para corrigir ordem de colunas — ainda não commitada;
  depois de commitada é imutável).
- Seed: 3 produtores fictícios (Loja Ana, Rafa Cursos, Duda Infoprodutos) já
  populados — protagonistas do `CASOS.md`.
- Processos dev: `nohup npm run dev > /tmp/opencode/dev-fase0.log 2>&1 &`
  (4 processos: gateway `:3000`, provedor `:4001`, receptor `:4002`, Vite
  `:5173` com proxy `/api` → 3000). Parar: `kill <pid>` do log.

---

## 6. Comandos úteis

```bash
cd /home/c2000/projects/paymentgateway

# setup do banco (cria .env se faltar, generate + migrate + seed idempotente)
npm run db:init -w backend

# validações de sempre (rodar antes de apresentar qualquer fase)
npm run typecheck && npm run lint && npx prettier --check . && npm test

# 4 processos
nohup npm run dev > /tmp/opencode/dev-fase0.log 2>&1 &
curl -s localhost:3000/health   # gateway
curl -s localhost:4001/health   # provedor fake
curl -s localhost:4002/health   # receptor webhook
curl -s -o /dev/null -w "%{http_code}" localhost:5173/   # frontend
```

---

## 7. Arquivos-guia

| Arquivo | Papel |
|---|---|
| `HANDOFF.md` (este) | estado do trabalho + workflow + próximo passo |
| `ENUNCIADO.md` | enunciado original do teste (5 etapas + 15 perguntas) |
| `ESPECIFICACAO.md` | Fase 1 — contrato das 15 respostas (uncommitted) |
| `DECISOES.md` | decisões 1–23 + registro por fase (atualizar sempre) |
| `CASOS.md` | casos A–D a reproduzir |
| `README.md` | como subir (3 comandos) |

---

## Registro de mudanças

| Data | Mudança |
|---|---|
| 2026-12-03 | HANDOFF.md criado com workflow, status das fases 0–2, plano de commits e próximo passo |
