// Edite os textos aqui. Para adicionar fotos, veja o README.
export const story = {
  coverTitle: ['Uma jornada', 'especial', 'pra você'],
  coverNote: ['Preparei uma pequena aventura', 'com algumas lembranças e três desafios', 'e com uma surpresa no final…'],
  title: ['Nosso pequeno', 'universo.'],
  introduction: 'Algumas coisas são grandes demais pra caber em palavras. Então guardei um pedacinho delas nas estrelas.',
  stars: [
    {
      title: 'Seu sorriso',
      text: 'Amo a sua risada e eu acabo rindo junto, às vezes sem nem saber o motivo. Cada momento com você divertido e amo ter você do meu lado meu amor.',
      emphasis: 'amo ter você do meu lado',
      signature: 'Amor da sua vida',
    },
    {
      title: 'Do seu lado',
      text: 'Gosto de poder ser eu mesmo com você. Até quando a gente fica em silêncio, gosto de estar na sua companhia e ser capaz de te mandar esses beijos surpresa.',
      emphasis: 'ser eu mesmo com você',
      signature: 'O cara dos beijos surpresa',
    },
    {
      title: 'Onde eu quero estar',
      text: 'Se eu pudesse escolher qualquer lugar agora, escolheria o seu lado. Minha princesa, você não têm ideia de como gostaria de estar abraçado com você agora.',
      emphasis: 'estar abraçado com você agora',
      signature: 'Seu abraço favorito',
    },
    {
      title: 'O próximo capítulo',
      text: 'Gosto da nossa história e de tudo que a gente ainda pode viver juntos. O futuro é uma caixinha de surpresas, ainda assim, quero ver o que ele reserva pra nós dois. Muaaaaaah. Te amo meu bem!',
      emphasis: 'quero ver o que ele reserva pra nós dois',
      signature: 'Seu amor, sempre',
    },
  ],
  invitation: 'Antes de chegar ao final, tenho 3 pequenos desafios pra você.',
  gift: 'Tem algumas lembranças aqui dentro. Cada uma me faz pensar em você.',
  photos: [
    { src: '/fotos/buchecha.png', alt: 'Você tem as bochechas mais gostosas do mundo', caption: 'Você é a dona dos olhos mais lindos do mundo. ' },
    { src: '/fotos/momentosincriveis.png', alt: 'Esses são momentos que guardarei para sempre', caption: 'Momentos inesquecíveis ao teu lado.' },
    { src: '/fotos/bebezaodormindo.jpg', alt: 'Nosso bebezinho lindo, deitadinho com as patinhas pra cima', caption: 'O bebê mais lindo do mundo.' },
    { src: '/fotos/camillinha-e-doguinho.png', alt: 'Princesinha camilla e doguinho fofo', caption: 'Essa é a princesinha que mora dentro de você.' },
  ],
  // Livro da Fase 2. Coloque as imagens em public/fotos/ e preencha src com
  // '/fotos/foto1.jpg', '/fotos/foto2.jpg' etc. Com src vazio aparece um espaço
  // reservado. Edite a data, o título, a descrição da imagem (alt) e a legenda.
  dateBook: [
    { src: '', alt: 'Espaço para a primeira foto', date: 'DD/MM/AAAA', title: 'O dia em que a gente se conheceu', caption: 'Escreva aqui como tudo começou.' },
    { src: '', alt: 'Espaço para a segunda foto', date: 'DD/MM/AAAA', title: 'Nosso primeiro encontro', caption: 'Escreva aqui uma lembrança desse dia.' },
    { src: '', alt: 'Espaço para a terceira foto', date: 'DD/MM/AAAA', title: 'Um dia que eu guardo com carinho', caption: 'Escreva aqui por que esse dia foi especial.' },
  ],
  // Quiz da Fase 3. Troque os exemplos pelas histórias de vocês. Em correct,
  // use a posição da opção certa, começando do zero: primeira = 0, segunda = 1.
quiz: [
  {
    question: 'Qual é o meu anime favorito?',
    options: ['Dragon Ball', 'Naruto', 'Tokyo Ghoul', 'Chainsaw Man'],
    correct: 2
  },
  {
    question: 'Qual é a minha comida favorita?',
    options: ['Strogonoff', 'Purê de batata', 'Sua buceta', 'KFC'],
    correct: 0
  },
  {
    question: 'Qual foi a música que marcou nossa história?',
    options: ['Poison', 'On Fye', '4u', 'I Just Wanted to Be Yours'],
    correct: 0
  },
  {
    question: 'Qual jogo marcou a nossa história?',
    options: ['Steal a Brainrot', 'Valorant', 'Heartopia', 'It Takes Two'],
    correct: 0
  },
  {
    question: 'Qual foi o primeiro presente que te dei?',
    options: ['Skin da Miku', 'Vibrador', 'Skin no Valorant', 'Notebook'],
    correct: 0
  },
  {
    question: 'Qual foi o nosso melhor GF?',
    options: ['Todos', 'O primeiro', 'Com sua mãe em casa', 'No chuveiro com vibrador'],
    correct: 1
  },
  {
    question: 'Qual foi o primeiro filme que a gente assistiu?',
    options: ['Saw X', 'Sonic', 'Chainsaw Man', 'How to Train Your Dragon'],
    correct: 0
  },
  {
    question: 'O que eu tenho fobia?',
    options: ['Gordo', 'Aranha', 'Viado', 'TODOS'],
    correct: 3
  },
  {
    question: 'Qual é o meu maior sonho?',
    options: ['Viajar o mundo', 'Ganhar dinheiro', 'Ter filhos', 'Perder a fobia social'],
    correct: 2
  },
  {
    question: 'Quem sempre quer participar dos nossos momentos?',
    options: ['O Jake', 'A Dani', 'O Gatinho da varanda', 'O Seu sono'],
    correct: 0
  }
],
  proposal: 'Quer namorar comigo?',
  proposalNote: 'Depois de tudo isso…',
  hesitation: [
    ['Você tem certeza?', 'Última chance… ♡'],
    ['Ei! Não é tão fácil assim! 😣'],
    ['Tá fugindo de mim? 🥺'],
    ['Você realmente quer me deixar triste? 💔'],
  ],
  acceptedTitle: 'Aaaah!',
  acceptedNote: 'Você aceitou! ♡',
  officialTitle: 'Então é oficial…',
  officialNote: 'A partir de agora, vamos escrever juntos um novo capítulo da nossa história. ♡',
  later: 'Tudo bem, de verdade. Obrigado por chegar até aqui. Leve o tempo que precisar. ♡',
  dedication: 'Feito com carinho pra você, minha princesinha.',
}

