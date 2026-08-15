# Painel Academia Life

Dashboard de gestão, somente leitura, que consulta os dados direto do n8n.

## Estrutura

```
academia-life-dashboard/
├── api/
│   └── dashboard.ts     ← roda no SERVIDOR da Vercel (TypeScript)
├── public/
│   └── index.html       ← a página que o navegador carrega (HTML/CSS/JS)
├── package.json
├── tsconfig.json
└── README.md
```

## Como funciona (resumo)

1. A pessoa abre a página → aparece a tela de senha.
2. Ela digita a senha → o navegador manda essa senha (num header) pra `/api/dashboard`.
3. `api/dashboard.ts` roda no servidor da Vercel, confere se a senha bate com a
   variável de ambiente `DASHBOARD_PASSWORD`.
4. Se bater, ele mesmo (o servidor, não o navegador) chama o webhook do n8n,
   usando a chave secreta `DASHBOARD_N8N_KEY` — essa chave **nunca** aparece
   no código que chega no navegador.
5. Os dados voltam pro navegador, que desenha os gráficos.

Essa camada intermediária (`api/dashboard.ts`) é o motivo de precisarmos de um
"servidor", mesmo que pequeno — se o HTML chamasse o n8n direto, a chave
secreta ficaria visível pra qualquer um que abrisse o "Inspecionar" do
navegador.

## Variáveis de ambiente (configurar na Vercel)

No painel do projeto na Vercel → **Settings → Environment Variables**, adicione:

| Nome | Valor |
|---|---|
| `DASHBOARD_PASSWORD` | `XcwsWTJ6ia4NYQfPMRC5LQ` |
| `DASHBOARD_N8N_KEY` | `e80c309d97e6cdfea365b619db5e35b3c15bb53a3947a2a004279b93147f0380` |

(Essas foram as duas chaves que geramos durante a conversa. Se quiser trocar
alguma, só atualizar aqui — e a senha correspondente no lado do n8n, no caso
da `DASHBOARD_N8N_KEY`.)

## Publicando na Vercel

1. Sobe essa pasta pra um repositório no GitHub (ou usa `vercel` direto pela CLI,
   se preferir sem GitHub).
2. Na Vercel, clica em **Add New → Project**, conecta o repositório.
3. Antes de publicar, adiciona as duas variáveis de ambiente da tabela acima.
4. Clica em **Deploy**.
5. Pronto — a URL que a Vercel gerar já é o dashboard.

## Testando localmente (opcional)

Se quiser rodar na sua máquina antes de publicar:

```bash
npm install -g vercel
cd academia-life-dashboard
vercel dev
```

Isso pede pra você criar um arquivo `.env.local` com as mesmas duas variáveis
da tabela acima.
