# Servidor (VPS Ubuntu 24)

> Os scripts de `deploy/` foram conferidos só na sintaxe: ainda **não rodaram em um Ubuntu real**. Na primeira instalação, acompanhe a saída.

Este documento é da produção. A versão em teste, em `cfcsn.com.br/homolog`, tem scripts e passos próprios: [homologacao.md](homologacao.md).

## O que é instalado

| O quê | Onde |
|---|---|
| Versões do site (atual e anterior) | `/opt/site-clube/releases`, com `current` apontando para a atual |
| Node próprio, sem mexer no do sistema | `/opt/site-clube/node` |
| Configuração e senhas | `/etc/site-clube.env` |
| Imagens e PDFs | `/var/lib/site-clube/media` |
| Banco | PostgreSQL do Ubuntu, banco e usuário `site_clube` |
| Serviço | `site-clube` (porta interna 3100, até 2 GB de memória) |
| Backup | `/var/backups/site-clube`, todo dia às 3h, 14 dias |

O instalador para, sem mudar nada, se a porta 80 for de outro programa, se a 3100 estiver ocupada ou se houver menos de 10 GB livres.

**Espaço:** cada versão usa cerca de 1,5 GB e os PDFs do site antigo, 1,5 GB. Os 20 GB livres bastam para começar. Antes de importar as galerias de fotos,
aumente para pelo menos 40 GB livres.

## Primeira instalação

Use um endereço provisório (ex.: `novo.clubedosfuncionarios.com.br`): o site antigo precisa continuar no ar até a importação dos PDFs.

1. Aponte o DNS do endereço provisório para o IP da VPS.
2. No computador, na pasta do projeto: `scp -r deploy usuario@servidor:site-clube-deploy`
3. Na VPS: `sudo bash site-clube-deploy/instalar.sh novo.clubedosfuncionarios.com.br email-do-administrador`
4. No computador: `.\deploy\enviar.ps1 usuario@servidor`
5. Na VPS: `sudo certbot --nginx -d novo.clubedosfuncionarios.com.br`. O login do painel só funciona com HTTPS.
6. Entre em `/admin` (senha inicial em `sudo grep ADMIN_SENHA /etc/site-clube.env`), troque a senha e apague a linha `ADMIN_SENHA` do arquivo.
7. Importe os PDFs, na VPS:

```bash
cd /opt/site-clube/current
sudo -u site-clube env PATH=/opt/site-clube/node/bin:/usr/bin:/bin HOME=/var/lib/site-clube NODE_ENV=production npm run cms:documentos
sudo systemctl restart site-clube
```

8. Copie os backups para fora da VPS (abaixo).

## Publicar uma atualização

Faça o commit e rode `.\deploy\enviar.ps1 usuario@servidor`. Ele faz backup, aplica migrações, gera o site, troca a versão e testa. Se o teste falhar, a
versão anterior volta sozinha. Mudou `/etc/site-clube.env`? Publique de novo (parte é lida no build).

## Trocar para o domínio definitivo

1. Confirme que os PDFs foram importados (o script lê o site antigo, que vai sair do ar).
2. Em `/etc/site-clube.env`, mude `NEXT_PUBLIC_SITE_URL` para `https://www.clubedosfuncionarios.com.br`.
3. Em `/etc/nginx/sites-available/site-clube`, troque o `server_name` para `www.clubedosfuncionarios.com.br clubedosfuncionarios.com.br`; `sudo nginx -t && sudo systemctl reload nginx`.
4. Mude o DNS. **Cuidado:** só os registros do site (A/AAAA de `@` e `www`); os de e-mail (MX, TXT) ficam como estão. `espacos.` leva a `cfcsn.com.br`, que é este mesmo site.
5. `sudo certbot --nginx -d www.clubedosfuncionarios.com.br -d clubedosfuncionarios.com.br` e publique de novo.

## Virada do cfcsn.com.br

O site unificado toma o lugar do site de reservas (`nextjs-app`, porta 3000, `/opt/nextjs-app`) no mesmo servidor. Os dois ficam instalados lado a lado, e a virada é só a
porta para onde o nginx aponta: voltar atrás leva segundos. **Ainda não foi feita nem ensaiada.** Faça em horário de pouco movimento.

**Antes** (o site atual continua no ar):

1. Confira espaço (10 GB livres), memória (o site novo usa até 2 GB em execução e no build) e a versão do Ubuntu (24): `df -h / && free -h && lsb_release -d`.
2. `sudo bash site-clube-deploy/instalar.sh cfcsn.com.br email-do-administrador`. O script avisa que o domínio já é atendido e não mexe no nginx.
3. Copie de `/opt/nextjs-app/.env` para `/etc/site-clube.env` os valores de `INTERNAL_*`, `LARA_*`, `WHATSAPP_*`, `HAL_*` e `NEXT_PUBLIC_REPLAY_MEDIA_MODE`. Copie também
   `NEXTAUTH_SECRET`: com o mesmo segredo, ninguém precisa entrar de novo. Não copie `NEXT_PUBLIC_BASE_PATH`.
4. Publique: `.\deploy\enviar.ps1 usuario@servidor`. Ele responde só dentro do servidor, na porta 3100.
5. Teste sem mudar nada para o público, por um túnel: `ssh -L 3100:127.0.0.1:3100 usuario@servidor` e abra `http://localhost:3100`. Páginas, `/ingressos`, `/torneios` e `/replay` abrem;
   login e pagamento só no domínio, com HTTPS.

**A virada:**

6. Guarde uma cópia do arquivo do nginx que atende `cfcsn.com.br` **fora** de `/etc/nginx`.
7. No `server` da porta 443 desse arquivo, troque `127.0.0.1:3000` por `127.0.0.1:3100` (também em `proxy_redirect`, se houver). Deixe o `include` da homologação (`cfcsn-homolog.conf`) como está. Confira:
   - `client_max_body_size 45m;` no `server` (o painel envia arquivos de até 40 MB; o padrão do nginx é 1 MB);
   - `X-Real-IP $remote_addr`, com o IP real do visitante vindo da Cloudflare (já configurado para a assinatura);
   - limite de tentativas em `/api/users/login`, como em `deploy/nginx.conf`;
   - se o nginx acrescenta `Permissions-Policy` ou `Content-Security-Policy` (`cfcsn-cabecalhos.conf`): não pode bloquear a câmera em `/assinar` e `/termo-menores`, nem o painel `/admin`.
8. `sudo nginx -t && sudo systemctl reload nginx`. Na Cloudflare, limpe o cache.
9. Confira no celular: home, login de sócio, uma reserva até a tela de pagamento, um ingresso, um link de assinatura de teste com foto, `/admin`, e no Lara a chegada dos webhooks do WhatsApp.

**Voltar atrás:** devolva a cópia do arquivo do nginx e recarregue. Mantenha o `nextjs-app` ligado por alguns dias. Depois, `sudo systemctl disable --now nextjs-app`; apague a pasta só com o novo site estável.

**Não use mais** `site.sh producao deploy` nem `promover` depois da virada: eles publicam o site antigo.

## Voltar atrás

- **Só o código:** `ls /opt/site-clube/releases`, depois `sudo ln -sfn /opt/site-clube/releases/VERSAO /opt/site-clube/current && sudo systemctl restart site-clube`.
- **Banco e arquivos** (perde o que entrou depois do backup):

```bash
B=/var/backups/site-clube/DATA
sudo systemctl stop site-clube
sudo cat $B/banco.dump | (cd / && sudo -u postgres pg_restore --clean --if-exists -d site_clube)
sudo rsync -a $B/media/ /var/lib/site-clube/media/
sudo systemctl start site-clube
```

## Backup

O diário fica **no mesmo disco**: se a VPS se perder, ele se perde junto. Copie `/var/backups/site-clube` para outro lugar toda semana, no mínimo
(contém senhas e dados pessoais: guarde protegido). Teste uma restauração antes de trocar o domínio.

## Ver o que está acontecendo

- Está no ar? `systemctl status site-clube`
- Erros: `journalctl -u site-clube -n 100`
- Backups: `systemctl list-timers site-clube-backup.timer` e `journalctl -u site-clube-backup`
