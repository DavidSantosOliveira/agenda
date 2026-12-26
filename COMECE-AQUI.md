# Agenda — David Oliveira Consultoria de Imagem
Tudo já está configurado com o seu projeto Firebase. Faltam só 3 passos, todos no navegador.

## Passo 1 — Regras do banco (Firebase)
1. Console do Firebase > projeto **agenda-david-ea227** > **Firestore Database** > aba **Regras**.
2. Apague tudo que estiver lá, cole o conteúdo do arquivo `firestore.rules` e clique em **Publicar**.
3. Em **Authentication > Sign-in method**, confirme que **E-mail/senha** e **Anônimo** estão ativados, e em **Users** que o seu e-mail está cadastrado.

## Passo 2 — GitHub
1. Em github.com, crie um repositório público chamado `agenda`.
2. **Add file > Upload files** e arraste TODOS os arquivos desta pasta (menos este guia, se quiser). Clique em **Commit changes**.
3. **Settings > Pages** > Source: **Deploy from a branch** > branch **main**, pasta **/ (root)** > Save.
4. Em alguns minutos o link aparece: https://davidsantosoliveira.github.io/agenda/

## Passo 3 — Testar
- Abra o link no celular, faça um agendamento de teste.
- Para entrar no painel: link + `#admin` (ex.: https://davidsantosoliveira.github.io/agenda/#admin), com o seu e-mail e a senha do Firebase.
- Em **Ajustes**, coloque o seu WhatsApp e as diretrizes de atraso. Em **Serviços**, confira preços e durações.
- No celular: menu do navegador > "Adicionar à tela inicial".

Guarde esta pasta no HD externo. O GitHub é a segunda cópia.

## Atualização — como enviar as fotos
1. No repositório do GitHub, clique em **Add file > Upload files**, e arraste as fotos já reduzidas para dentro de uma pasta chamada `img` (digite `img/` ao criar).
2. No painel (#admin) > **Ajustes > Fotos**, escreva o caminho, por exemplo `img/david.jpg`.

## Atualização 3 — o que fazer agora
1. Firebase > Firestore > **Regras**: cole o novo `firestore.rules` e clique em **Publicar**.
2. Suba TODOS os arquivos do zip no GitHub (inclui o novo `extra.js`).
3. Crie a pasta `img` no repositório e envie as 10 fotos com os nomes exatos (`david-e-noivo.jpg`, `barbearia-barba.jpg`, `barbearia-navalha.jpg`, `barbearia-finalizacao.jpg`, `detalhe-ferramentas.jpg`, `noivo-dressing.jpg`, `noivo-corte.jpg`, `noivo-preparacao.jpg`, `noivo-pronto.jpg`, `noivo-abraco.jpg`). Foto que faltar simplesmente não aparece.
4. No painel, em **Ajustes > Pix e gorjeta**, coloque a sua chave Pix.

## Atualização 4 — correções
- Suba no GitHub: `app.js`, `extra.js`, `sw.js` (as regras do Firebase não mudaram).
- No painel (#admin), aba **Pix**: cadastre sua chave, nome do recebedor e cidade. Há uma prévia do QR Code para conferir.

## Atualização 5 — agendamento manual e bloqueios no painel
1. Firebase > Firestore > **Regras**: cole o novo `firestore.rules` e **Publique** (necessário: novas permissões para remarcar e bloquear).
2. Suba no GitHub todos os arquivos do zip (novo: `admin2.js`).

## Atualização 6 — gorjeta, férias, grade segura e financeiro
1. Firebase > Firestore > **Regras**: cole o novo `firestore.rules` e **Publique** (obrigatório: novas coleções de gorjetas e financeiro, só o dono lê).
2. Suba no GitHub todos os arquivos do zip (novo: `fin.js`).
3. No painel: aba **Financeiro** (novo) e botão "Enviar lembrete de gorjeta" nos atendimentos concluídos.
