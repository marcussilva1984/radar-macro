@AGENTS.md

## Regra crítica — CRON_SECRET

Sempre que alterar `CRON_SECRET` no Vercel (via MCP ou dashboard), atualizar **imediatamente** o secret `CRON_SECRET` no GitHub (`Settings → Secrets and variables → Actions`) dos repos `radar-macro` e `terminal-mercado`.

Os dois lados precisam ter o mesmo valor ou todos os workflows do GitHub Actions falham com exit code 22.

Fluxo obrigatório:
1. Gerar novo valor
2. Atualizar no Vercel (`edit_project_env`)
3. Atualizar no GitHub via browser (gh secret set está bloqueado no modo auto)
4. Verificar que pelo menos um workflow dispara com sucesso antes de encerrar

**Nunca alterar só um lado.**
