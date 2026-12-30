# Atendimento

Fale conosco (`/contato`), Ouvidoria (`/ouvidoria`) e Localização (`/localizacao`). Cor `lara` (Localização: `portaria`).

- **Formulário** (`src/components/ContactForm.tsx`): um só para os dois canais. Ação de servidor em `src/app/(site)/contato/actions.ts`; funciona sem
  JavaScript. Regras e mensagens de erro em `src/lib/contact.ts`.
- **Antirrobô:** campo escondido `website` e limite de 5 envios por endereço a cada 10 minutos, em memória. O endereço vem de `X-Real-IP`, escrito pelo nginx.
- **Protocolo:** `FAL-2026-XXXXXX` ou `OUV-2026-XXXXXX`.
- **Destino:** coleção `messages` no painel. Ninguém cria pela API; o relato não pode ser editado, só situação e anotações.
- **Aviso por e-mail:** opcional (`SMTP_*`, `CONTATO_EMAIL`, `OUVIDORIA_EMAIL`). Leva só o protocolo, nunca o relato.
- **LGPD:** todo usuário do painel lê as mensagens, inclusive as da ouvidoria (não há permissões). Falta a política de privacidade do Clube.
- **Localização:** unidades e horários do rodapé (`api.settings()`); o mapa abre no Google só ao tocar.
