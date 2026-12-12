// Autenticação simples da área interna (listar/atualizar contatos).
// O painel envia o token no cabeçalho `X-Admin-Token`.
// Não é login de usuário: é um segredo compartilhado, guardado no .env.
// Para multiusuário com senha, o próximo passo seria uma tabela
// `users` com hash (bcrypt/argon2) + JWT — ver docs/API.md.
export function requireAdmin(req, res, next) {
  const configured = process.env.ADMIN_TOKEN;
  if (!configured) {
    return res.status(503).json({ error: 'ADMIN_TOKEN não configurado no servidor.' });
  }
  const token = req.get('X-Admin-Token');
  if (!token || token !== configured) {
    return res.status(401).json({ error: 'Não autorizado. Informe o token de acesso.' });
  }
  return next();
}
