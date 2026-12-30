# Homologação (cfcsn.com.br/homolog)

O site unificado, em teste, no lugar da homologação do `clubeel`. A produção (`nextjs-app`) não muda. **Os scripts ainda não rodaram em um servidor real:** acompanhe a saída.

**O que é real:** a homologação usa o mesmo Lara da produção. Reserva, luz, aprovação, assinatura e Termo de Menores feitos nela valem. Pagamento (eRede) e webhooks do WhatsApp ficam desligados.
O painel `/homolog/admin` tem banco próprio: o que se edita ali não aparece em nenhum outro lugar.

## O que muda no servidor

| | Homologação antiga | Nova |
|---|---|---|
| Serviço e porta | `espacos-homolog`, 3001 | `site-clube-homolog`, 3101 (só interna) |
| Pasta | `/opt/espacos-homolog` | `/opt/site-clube-homolog` (`current` = versão no ar) |
| Configuração | `.env` da pasta | `/etc/site-clube-homolog.env` |
| Usuário | `espacos-hml` | `clube-hml` |
| Banco e arquivos | não tinha | PostgreSQL `site_clube_homolog`; `/var/lib/site-clube-homolog/media` |
| Código | GitHub `clubeel`, branch `homolog` | pacote do último commit, enviado do computador |

Continuam os mesmos: endereço, senha de acesso do nginx e o `include` no arquivo do site. Só o conteúdo de `cfcsn-homolog.conf` e `cfcsn-homolog-proxy.conf` é trocado, com cópia em
`/root/backup-homolog/site-unificado`.

## Primeira vez

No computador, na pasta do projeto, com tudo em commit. Cada comando pede a senha do SSH e a do `sudo`.

1. `.\deploy\homolog.ps1 usuario@servidor levantamento`: só confere. Resolva os avisos `[!!]` antes de seguir. São precisos 8 GB de disco e cerca de 3 GB de memória livre para o build.
2. `.\deploy\homolog.ps1 usuario@servidor preparar`: cria banco, usuário, configuração e serviço. Copia da homologação antiga só as chaves do Lara.
3. `.\deploy\homolog.ps1 usuario@servidor`: publica. O endereço público ainda abre a homologação antiga.
4. `.\deploy\homolog.ps1 usuario@servidor virar`: `/homolog` passa a abrir o site novo e a homologação antiga para.
5. No navegador: home, uma notícia, login de sócio, quadras, ingressos e `/homolog/admin`. Usuário e senha inicial: `sudo grep ADMIN_ /etc/site-clube-homolog.env`. Troque a senha.

O banco começa com a carga inicial, sem os PDFs do site antigo (1,5 GB). Para trazê-los, rode no servidor:

```bash
cd /opt/site-clube-homolog/current
sudo -u clube-hml env PATH=/opt/site-clube-homolog/node/bin:/usr/bin:/bin HOME=/var/lib/site-clube-homolog NODE_ENV=production npm run cms:documentos
sudo systemctl restart site-clube-homolog
```

## Dia a dia

- **Atualizar:** commit e `.\deploy\homolog.ps1 usuario@servidor`. Se a versão nova não responder, a anterior volta sozinha.
- **Conferir:** `.\deploy\homolog.ps1 usuario@servidor verificar`. Erros: `sudo journalctl -u site-clube-homolog -n 100`.
- **Voltar à homologação antiga:** `.\deploy\homolog.ps1 usuario@servidor voltar`.
- **Não use** `site.sh homolog deploy` nem `homolog.sh` do `clubeel` enquanto a nova estiver no ar: eles mexem na antiga, e o comando `nginx` ou `rollback` desfaria a troca.

## No código

- O prefixo vem de `NEXT_PUBLIC_BASE_PATH=/homolog`, lido **no build** (`src/socio/utils/base-path.ts`, `next.config.ts`). Vazio = raiz.
- O Next prefixa sozinho `<Link>`, `router.push` e o `redirect()` de páginas e ações. **Não prefixa** `fetch`, `<a href>`, `<form action>`, `<Image src="/...">`, `path` de cookie nem o `redirect()` de
  `route.ts`: use `comBase("/...")`.
- Endereço que pode já vir prefixado (arquivo do painel, link digitado no painel) usa `comBaseUmaVez`. `Media`, `RichText` e `SearchForm` já cuidam disso.
- Cookies próprios, para os logins não se misturarem com os da produção: `*.homolog` (sócio) e `payload-homolog-token` (painel).
- Faixa de aviso, `[Homologação]` no título e `noindex` só aparecem com o prefixo.

Testar no computador, com o banco local aberto e **sem** as chaves reais do Lara e da eRede no `.env`:

```powershell
$env:NEXT_PUBLIC_BASE_PATH = "/homolog"; $env:NEXT_DIST_DIR = ".next-homolog"
npx next build; npx next start -p 3123                                       # http://localhost:3123/homolog
$env:VERIFICAR_URL = "http://localhost:3123/homolog"; npm run verificar      # em outro terminal
```

O build acrescenta linhas de `.next-homolog` ao `tsconfig.json`: descarte-as.
