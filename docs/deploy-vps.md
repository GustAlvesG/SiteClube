# Servidor (VPS Ubuntu 24)

> Os scripts de `deploy/` foram conferidos só na sintaxe: ainda **não rodaram em um Ubuntu real**. Na primeira instalação, acompanhe a saída.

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
4. Mude o DNS. **Cuidado:** só os registros do site (A/AAAA de `@` e `www`); os de e-mail (MX, TXT) ficam como estão. `espacos.` é outro sistema.
5. `sudo certbot --nginx -d www.clubedosfuncionarios.com.br -d clubedosfuncionarios.com.br` e publique de novo.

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
