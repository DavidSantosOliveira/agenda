# Agenda — David Oliveira Consultoria de Imagem

## Passo 1 — Firebase (5 minutos, no navegador)
1. Console do Firebase > **Criar projeto** (ex.: `agenda-david`). Pode desativar o Google Analytics.
2. **Build > Firestore Database > Criar banco de dados** > modo produção > região `southamerica-east1` (São Paulo).
3. **Build > Authentication > Começar** > ative **E-mail/senha** e **Anônimo**.
4. Na aba **Users**, clique em **Adicionar usuário** com o SEU e-mail e uma senha forte. É o login do painel.
5. **Configurações do projeto (engrenagem) > Seus apps > ícone `</>` (Web)** > registre o app e copie o bloco `firebaseConfig`.

## Passo 2 — Deixe o Claude Code fazer o resto
Abra esta pasta no VS Code, abra o Claude Code e cole o texto abaixo:

---
Leia o COMECE-AQUI.md. Faça tudo por mim, passo a passo, sem me pedir para editar arquivos:
1. Me pergunte em qual pasta do HD externo guardar o projeto e mova esta pasta para lá.
2. Me peça o bloco firebaseConfig e o meu e-mail de administrador. Preencha firebase-config.js e troque TROQUE_PELO_SEU_EMAIL em firestore.rules.
3. Instale o firebase-tools, faça o login comigo, vincule ao meu projeto e publique as regras (firebase deploy --only firestore:rules).
4. Crie o repositório "agenda" no meu GitHub (use o gh CLI, me guiando no login), envie o código e ative o GitHub Pages na branch main.
5. Me dê o link final e me diga como testar agendamento e painel (#admin).
Explique tudo em português simples.
---

## Passo 3 — Colocar o link no Google Maps e no Instagram
Depois que o Pages estiver no ar, use o link final no perfil do Google e na bio do Instagram.

## Próxima fase (opcional)
Confirmação e lembrete automáticos no WhatsApp: exige plano Blaze do Firebase e a API oficial do WhatsApp (poucos centavos por mensagem).
