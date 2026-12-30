# Envia e publica a versao do ultimo commit na VPS. Uso, na pasta do projeto:
#   .\deploy\enviar.ps1 usuario@servidor
# Pede a senha do SSH e a do sudo. Precisa do servidor ja preparado (docs/deploy-vps.md).
param([Parameter(Mandatory = $true)][string]$Destino)
$ErrorActionPreference = 'Stop'

if (git status --porcelain) { throw 'Ha mudancas sem commit. So vai para o servidor o que esta no Git: faca o commit antes.' }
$pacote = Join-Path $env:TEMP 'site-clube.tgz'
git archive --format=tar.gz -o $pacote HEAD
if ($LASTEXITCODE) { throw 'git archive falhou.' }
scp $pacote "${Destino}:site-clube.tgz"
if ($LASTEXITCODE) { throw 'O envio falhou.' }
ssh -t $Destino 'sudo /opt/site-clube/bin/publicar.sh "$HOME/site-clube.tgz" && rm -f "$HOME/site-clube.tgz"'
if ($LASTEXITCODE) { throw 'A publicacao falhou. Veja a mensagem acima.' }
Remove-Item $pacote
