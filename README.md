# Nosso pequeno universo

Uma aventura romântica em pixel art feita com React e Vite. A história acontece inteiramente no navegador, do céu interativo ao pedido final.

## Rodar no computador

Instale Node.js 22.12+ da linha 22 ou Node.js 24. Abra um terminal na pasta que contém `package.json` e rode:

```sh
npm ci
npm run dev
```

Abra o endereço que aparecer no terminal, normalmente `http://localhost:5173`. O botão **Pular jogo (teste)** aparece com `npm run dev`. No build de produção, os três níveis são obrigatórios. Para conferir a versão de produção:

```sh
npm run build
npm run preview
```

## Colocar suas fotos e frases

1. Edite `src/story.js`. Lá ficam a abertura, as mensagens e assinaturas das quatro estrelas, as legendas, a dedicatória e as falas do pedido. O campo `emphasis` indica o trecho em negrito dentro de cada fala.
2. As quatro ilustrações do álbum recriam as cenas do storyboard e estão em `public/fotos/`. Para trocar uma ilustração, salve a nova imagem nessa pasta.
3. Preencha `src` com o caminho que começa em `/fotos/`. Troque `alt` por uma breve descrição da foto e `caption` pela legenda. Exemplo:

```js
{ src: '/fotos/dela.jpg', alt: 'Ela sorrindo na praia', caption: 'Uma das minhas fotos favoritas.' }
```

Com `src: ''`, o álbum mostra uma ilustração de câmera com a descrição. Você pode adicionar ou remover entradas do álbum. Os avatares ficam em `public/art/casal.png` e `public/art/abraco.png`.

## Personalizar as fases 2 e 3

- Em `story.dateBook`, no arquivo `src/story.js`, edite `src`, `alt`, `date`, `title` e `caption` de cada memória. Coloque as imagens em `public/fotos/`. Use `decorations: ['sanrio']` para a Hello Kitty, My Melody e Kuromi, `['dogs']` para os cachorros, ou `['sanrio', 'dogs']` para os dois temas. As figurinhas ficam em `public/pixels/book-sanrio.png` e `public/pixels/book-dogs.png`.
- Em `story.quiz`, edite `question` e `options`. Preencha `correctAnswer` com o texto exato da resposta certa. Em `wrongFeedbackByOption`, use o texto exato da opção errada como chave e a frase do pop-up como valor. O campo `wrongFeedback` vale para as outras opções erradas. A ordem das perguntas e das opções é embaralhada.
- No quiz, `reaction` define a expressão da pergunta. Em `reactionsByOption`, use o texto exato da opção para definir uma expressão específica. Os valores são `sad` (triste), `angry` (bravo), `shy` (envergonhado), `peek` (espiando) e `laugh` (rindo). Os PNGs correspondentes ficam em `public/art/quiz-avatar-*.png`.
- Jake, os vasos e a banana usam os sprites `jake-*.png`, `vasinho.png` e `banana.png` em `public/pixels/`.

## Configurar a trilha sonora

1. Crie a pasta `public/musicas/` e coloque nela os arquivos MP3. Em `src/playlist.js`, use uma entrada como `{ src: '/musicas/minha-musica.mp3' }` por faixa, na ordem desejada.
2. Os campos `title`, `artist` e `album` são opcionais. O player lê a capa e os dados da tag ID3 quando a faixa é selecionada. Sem capa embutida, mostra a arte padrão do site.
3. Para usar uma URL externa, aponte para o MP3 direto. A leitura da capa de outra origem depende da permissão CORS do servidor.

Depois de clicar em **Começar**, o botão ♫ abre o player. **Minimizar** ou **Esc** fecha a tela, e o áudio continua. A reprodução começa ao pressionar **Tocar** ou escolher uma faixa.

## Publicar na Vercel

Use seu **escopo pessoal** e crie um **projeto novo** para a surpresa. Confira no painel que o escopo selecionado é o seu, antes de iniciar o deploy.

1. Coloque os arquivos em um repositório próprio e, no painel da Vercel, selecione **Add New → Project** para importá-lo.
2. Confirme que a pasta raiz contém `package.json`. O `vercel.json` define o preset **Vite**, o comando `npm run build` e a saída `dist`. Selecione Node.js 24.x nas configurações do projeto.
3. Selecione **Deploy**. Teste o endereço gerado antes de compartilhar. O projeto funciona sem variáveis de ambiente.

Em um deploy público, qualquer pessoa com acesso ao site também pode acessar as fotos publicadas. O presente é uma revelação dentro da história.

[Documentação da Vercel para Vite](https://vercel.com/docs/frameworks/frontend/vite)

## Como funciona o pedido

No modal **Você tem certeza?**, **Tenho certeza** muda de lugar e troca a mensagem a cada clique ou toque, em um ciclo sem limite. **Não tenho certeza** fecha o modal e volta ao pedido. Pelo teclado ou com movimento reduzido ativado, **Tenho certeza** confirma que a pessoa quer pensar mais. **Sim!** abre a comemoração com o abraço dos avatares. **Continuar** revela a mensagem **Então é oficial…**.

