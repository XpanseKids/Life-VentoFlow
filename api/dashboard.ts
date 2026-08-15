import type { VercelRequest, VercelResponse } from '@vercel/node';

// Essa função roda no SERVIDOR da Vercel, nunca no navegador do usuário.
// Por isso é o lugar seguro pra guardar a chave secreta do n8n (DASHBOARD_N8N_KEY)
// e a senha de acesso à página (DASHBOARD_PASSWORD) — nenhuma das duas
// aparece no código que chega no navegador de quem acessa o dashboard.

const N8N_WEBHOOK_URL = 'https://n8n.ventoflow.top/webhook/dashboard-data';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. Só aceita GET — não faz sentido nenhum outro método aqui
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método não permitido' });
    return;
  }

  // 2. Confere a senha que a página mandou no header
  const senhaEnviada = req.headers['x-page-password'];
  const senhaCorreta = process.env.DASHBOARD_PASSWORD;

  if (!senhaCorreta) {
    // Isso só acontece se você esqueceu de configurar a variável de ambiente na Vercel
    res.status(500).json({ error: 'Servidor mal configurado (senha não definida)' });
    return;
  }

  if (senhaEnviada !== senhaCorreta) {
    res.status(401).json({ error: 'Senha incorreta' });
    return;
  }

  // 3. Busca os dados no n8n, usando a chave secreta guardada no servidor
  const chaveN8n = process.env.DASHBOARD_N8N_KEY;

  if (!chaveN8n) {
    res.status(500).json({ error: 'Servidor mal configurado (chave do n8n não definida)' });
    return;
  }

  try {
    const respostaN8n = await fetch(N8N_WEBHOOK_URL, {
      method: 'GET',
      headers: {
        'x-dashboard-key': chaveN8n,
      },
    });

    if (!respostaN8n.ok) {
      res.status(502).json({ error: 'Não foi possível buscar os dados no n8n' });
      return;
    }

    const dados = await respostaN8n.json();

    // 4. Devolve os dados pro navegador — nesse ponto, sem nenhuma chave secreta junto
    res.status(200).json(dados);
  } catch (erro) {
    res.status(500).json({ error: 'Erro ao conectar com o n8n' });
  }
}
