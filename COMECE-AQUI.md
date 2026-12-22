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
