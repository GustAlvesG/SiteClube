# Envia o ultimo commit e publica na homologacao (https://cfcsn.com.br/homolog). Uso, na pasta do projeto:
#   .\deploy\homolog.ps1 usuario@servidor                 publica
#   .\deploy\homolog.ps1 usuario@servidor levantamento    outros comandos: preparar, virar, verificar, voltar
# Pede a senha do SSH e a do sudo. Passo a passo: docs/homologacao.md
param(
  [Parameter(Mandatory = $true)][string]$Destino,
  [ValidateSet('publicar', 'levantamento', 'preparar', 'virar', 'verificar', 'voltar')][string]$Comando = 'publicar'
)
$ErrorActionPreference = 'Stop'

scp (Join-Path $PSScriptRoot 'homolog.sh') "${Destino}:site-clube-homolog.sh"
if ($LASTEXITCODE) { throw 'O envio do script falhou.' }
if ($Comando -ne 'publicar') {
  ssh -t $Destino "sudo bash ./site-clube-homolog.sh $Comando"
  if ($LASTEXITCODE) { throw "O comando $Comando falhou. Veja a mensagem acima." }
  return
}
if (git status --porcelain) { throw 'Ha mudancas sem commit. So vai para o servidor o que esta no Git: faca o commit antes.' }
$pacote = Join-Path $env:TEMP 'site-clube-homolog.tgz'
git archive --format=tar.gz -o $pacote HEAD
if ($LASTEXITCODE) { throw 'git archive falhou.' }
scp $pacote "${Destino}:site-clube-homolog.tgz"
if ($LASTEXITCODE) { throw 'O envio falhou.' }
ssh -t $Destino 'sudo bash ./site-clube-homolog.sh publicar "$HOME/site-clube-homolog.tgz" && rm -f "$HOME/site-clube-homolog.tgz"'
if ($LASTEXITCODE) { throw 'A publicacao falhou. Veja a mensagem acima.' }
Remove-Item $pacote
