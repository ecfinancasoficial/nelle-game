// Conteúdo narrativo oficial do jogo "NOSSA HISTÓRIA - Eduardo e Danelle"
// Baseado na história real da família.

export const names = {
  hero: "Eduardo",
  heroine: "Danelle",
  cousin: "Mariana",
  twin1: "Davi",
  twin2: "Miguel",
  youngest: "Daniel",
};

export type Memory = {
  id: string;
  chapter: number;
  title: string;
  subtitle: string;
  text: string;
  emoji: string;
  year?: string;
};

export type Chapter = {
  n: number;
  title: string;
  subtitle: string;
  place: string;
  available: boolean;
  objective: string;
  bgType: "party" | "room" | "waterpark" | "car" | "church" | "bahia" | "trips" | "house" | "twins" | "disney" | "daniel" | "jp" | "routine" | "future";
};

export const chapters: Chapter[] = [
  {
    n: 1,
    title: "A Festa que Mudou Tudo",
    subtitle: "O início de tudo em uma reunião familiar",
    place: "Festa de Família",
    available: true,
    objective: "Encontre a prima Mariana e depois vá conversar com Danelle",
    bgType: "party",
  },
  {
    n: 2,
    title: "O Primeiro Beijo",
    subtitle: "Na casa da madrinha de Eduardo",
    place: "Casa da Madrinha",
    available: true,
    objective: "Encontre Danelle no quarto para viver esse momento especial",
    bgType: "room",
  },
  {
    n: 3,
    title: "Nosso Primeiro Passeio",
    subtitle: "Alegria e piscinas no parque aquático",
    place: "Parque Aquático",
    available: true,
    objective: "Explore as piscinas, pegue as boias e encontre Danelle",
    bgType: "waterpark",
  },
  {
    n: 4,
    title: "O Pedido de Noivado",
    subtitle: "A coragem de uma mensagem especial",
    place: "No Carro",
    available: true,
    objective: "Segure o celular, escreva a mensagem e declare seu amor",
    bgType: "car",
  },
  {
    n: 5,
    title: "O Casamento na Igreja",
    subtitle: "Bênção matrimonial diante de Deus",
    place: "Igreja Católica em Recife",
    available: true,
    objective: "Caminhe até o altar com familiares e receba a noiva",
    bgType: "church",
  },
  {
    n: 6,
    title: "Nossa Vida na Bahia",
    subtitle: "Construindo o início da vida a dois",
    place: "Casa Alugada na Bahia",
    available: true,
    objective: "Arrume os detalhes da casinha e prepare o jantar a dois",
    bgType: "bahia",
  },
  {
    n: 7,
    title: "Viagens Inesquecíveis",
    subtitle: "Gramado, Fernando de Noronha e Maragogi",
    place: "Três Destinos Especiais",
    available: true,
    objective: "Passeie pelos 3 destinos e registre fotos inesquecíveis a dois",
    bgType: "trips",
  },
  {
    n: 8,
    title: "Nossa Casa em Recife",
    subtitle: "A conquista do nosso cantinho próprio",
    place: "Recife",
    available: true,
    objective: "Reúna os materiais e erga as paredes do nosso lar",
    bgType: "house",
  },
  {
    n: 9,
    title: "A Chegada dos Gêmeos (2013)",
    subtitle: "Davi e Miguel trazem uma nova vida",
    place: "O Quarto dos Bebês",
    available: true,
    objective: "Organize o enxoval e cuide com amor dos bebês Davi e Miguel",
    bgType: "twins",
  },
  {
    n: 10,
    title: "A Viagem da Vida: Disney",
    subtitle: "Magia inesquecível nos Estados Unidos",
    place: "Parques da Disney - EUA",
    available: true,
    objective: "Divirta-se com os gêmeos (6 anos) e assista aos fogos no castelo",
    bgType: "disney",
  },
  {
    n: 11,
    title: "A Chegada de Daniel (2020)",
    subtitle: "Nossa família cresce para 5 integrantes",
    place: "Nosso Lar",
    available: true,
    objective: "Acolha o pequeno Daniel junto com os irmãos Davi e Miguel",
    bgType: "daniel",
  },
  {
    n: 12,
    title: "Nossa Vida em João Pessoa",
    subtitle: "Praia, união e a missa aos domingos",
    place: "João Pessoa - PB",
    available: true,
    objective: "Caminhe no calçadão da praia e vá com a família à missa dominical",
    bgType: "jp",
  },
  {
    n: 13,
    title: "Pequenas Grandes Felicidades",
    subtitle: "A beleza da nossa rotina em família",
    place: "Pracinhas, Praia e Almoço",
    available: true,
    objective: "Aproveite os passeios com os 5 e colecione lembranças simples",
    bgType: "routine",
  },
  {
    n: 14,
    title: "Nossa História Continua",
    subtitle: "Sempre unidos no amor e fortalecidos na fé",
    place: "Rumo ao Horizonte",
    available: true,
    objective: "Caminhe em família de mãos dadas e celebre o grande abraço",
    bgType: "future",
  },
];

// As 15 Memórias do Álbum de Família
export const albumMemories: Memory[] = [
  {
    id: "m1-festa",
    chapter: 1,
    title: "O Encontro na Festa",
    subtitle: "Onde tudo começou",
    text: "Em uma festa de família, Eduardo e Danelle se conheceram. Dias depois, a prima Mariana revelou o segredo que mudou seus destinos.",
    emoji: "🎉",
    year: "Início",
  },
  {
    id: "m2-beijo",
    chapter: 2,
    title: "O Primeiro Beijo",
    subtitle: "Casa da Madrinha",
    text: "No quarto aconchegante da casa da madrinha de Eduardo, onde Mariana morava, aconteceu o doce e inesquecível primeiro beijo.",
    emoji: "💋",
    year: "Início",
  },
  {
    id: "m3-parque",
    chapter: 3,
    title: "O Parque Aquático",
    subtitle: "Primeiro passeio juntos",
    text: "Um dia de sol radiante, piscinas e risadas sem fim. A certeza de que juntos tudo ficava mais leve e divertido.",
    emoji: "🌊",
    year: "Namoro",
  },
  {
    id: "m4-noivado",
    chapter: 4,
    title: "O Pedido no Carro",
    subtitle: "Uma mensagem do coração",
    text: "Dentro do carro, com o coração acelerado e muita coragem, uma mensagem no celular selou a promessa de uma vida inteira juntos.",
    emoji: "💍",
    year: "Noivado",
  },
  {
    id: "m5-casamento",
    chapter: 5,
    title: "O Casamento na Igreja",
    subtitle: "Recife - Diante de Deus",
    text: "Em uma bela igreja católica no Recife, cercados por parentes queridos e embalados por canções vibrantes, uniram-se em matrimônio.",
    emoji: "⛪",
    year: "Casamento",
  },
  {
    id: "m6-bahia",
    chapter: 6,
    title: "A Vida na Bahia",
    subtitle: "Nossa casinha simples",
    text: "Morando de aluguel na Bahia, aprendemos que a felicidade não mora no tamanho do teto, mas no amor de quem divide a mesa conosco.",
    emoji: "🏡",
    year: "Casados",
  },
  {
    id: "m7-viagens",
    chapter: 7,
    title: "Gramado, Noronha e Maragogi",
    subtitle: "Viagens a dois",
    text: "O charme de Gramado, as águas de Noronha e as piscinas de Maragogi. Memórias douradas construídas pelos dois antes dos filhos.",
    emoji: "✈️",
    year: "Viagens",
  },
  {
    id: "m8-recife",
    chapter: 8,
    title: "Nossa Casa em Recife",
    subtitle: "O sonho concretizado",
    text: "Tijolo por tijolo, construímos nosso próprio cantinho em Recife. Um lar erguido com muito suor, companheirismo e carinho.",
    emoji: "🧱",
    year: "Conquista",
  },
  {
    id: "m9-gemeos",
    chapter: 9,
    title: "A Chegada de Davi e Miguel",
    subtitle: "2013 - Nossos primeiros filhos",
    text: "Após sete anos de casamento, nasceram os gêmeos Davi e Miguel. O amor se multiplicou em dobro e a casa se encheu de vida.",
    emoji: "👶👶",
    year: "2013",
  },
  {
    id: "m10-disney",
    chapter: 10,
    title: "A Viagem dos Sonhos: Disney",
    subtitle: "Gêmeos com 6 anos",
    text: "A melhor viagem da vida! Davi e Miguel aos 6 anos vendo os fogos diante do castelo mágico, nos braços do pai e da mãe.",
    emoji: "🏰",
    year: "EUA",
  },
  {
    id: "m11-daniel",
    chapter: 11,
    title: "A Chegada de Daniel",
    subtitle: "2020 - O quinto integrante",
    text: "Em 2020, o pequeno Daniel chegou para completar os 5 da nossa família. Os irmãos o receberam com ternura e alegria.",
    emoji: "👶",
    year: "2020",
  },
  {
    id: "m12-joaopessoa",
    chapter: 12,
    title: "Nossa Vida em João Pessoa",
    subtitle: "Fé, praia e missa dominical",
    text: "Na tranquilidade de João Pessoa, a família encontrou paz e intensificou a caminhada com Cristo na missa aos domingos.",
    emoji: "🌴",
    year: "João Pessoa",
  },
  {
    id: "m13-rotina",
    chapter: 13,
    title: "Pequenas Grandes Felicidades",
    subtitle: "A beleza do dia a dia",
    text: "Passeios na pracinha, brincadeiras, almoço com a família reunida e visitas aos animais. A vida comum é o nosso maior tesouro.",
    emoji: "👨‍👩‍👦‍👦",
    year: "Hoje",
  },
  {
    id: "m14-continua",
    chapter: 14,
    title: "Nossa História Continua",
    subtitle: "Amor, família e fé",
    text: "Nossa história não é sobre o passado: é sobre tudo o que ainda viveremos juntos, de mãos dadas, com dignidade e esperança.",
    emoji: "✨",
    year: "Sempre",
  },
  {
    id: "m15-familia",
    chapter: 14,
    title: "O Abraço de Nós Cinco",
    subtitle: "Eduardo, Danelle, Davi, Miguel e Daniel",
    text: "Eduardo, Danelle, Davi, Miguel e Daniel. Enquanto houver um novo dia, haverá uma nova página com amor para escrever.",
    emoji: "🤍",
    year: "Eterno",
  },
];

export type ChapterDialogs = {
  intro: { who: string; text: string }[];
  mid?: { who: string; text: string }[];
  final: { who: string; text: string }[];
};

export const chapterDialogsData: Record<number, ChapterDialogs> = {
  1: {
    intro: [
      { who: "Narrador", text: "Uma festa familiar brasileira com risos, música e conversas animadas." },
      { who: names.hero, text: "Que festa boa! Estou vendo rostos conhecidos por todos os lados... onde será que está minha prima Mariana?" },
      { who: "Narrador", text: "Explore a festa, recolha lembranças do momento e fale com Mariana." },
    ],
    mid: [
      { who: names.cousin, text: "Eduardo! Que bom te ver aqui! Eu tenho um segredo pra te contar..." },
      { who: names.hero, text: "Um segredo, Mariana? O que foi?" },
      { who: names.cousin, text: "A Danelle está gostando de você! Vai lá falar com ela, não perde tempo!" },
      { who: names.hero, text: "A Danelle?! Sério?! Meu coração até acelerou agora... vou lá agora mesmo!" },
    ],
    final: [
      { who: names.hero, text: "Oi, Danelle! A festa está ótima, não é?" },
      { who: names.heroine, text: "Oi, Eduardo! Muito boa mesmo... que bom que você veio falar comigo!" },
      { who: "Narrador", text: "E foi assim que começou uma das mais lindas histórias de amor." },
    ],
  },
  2: {
    intro: [
      { who: "Narrador", text: "Dias depois, na casa da madrinha de Eduardo, onde Mariana também morava." },
      { who: names.hero, text: "O ambiente está tão tranquilo e acolhedor... ela está ali naquele quarto." },
    ],
    mid: [
      { who: names.cousin, text: "Boa sorte, primo! Entra lá, vocês dois têm tudo a ver!" },
    ],
    final: [
      { who: names.hero, text: "Danelle... desde aquele dia na festa, eu não consigo parar de pensar em você." },
      { who: names.heroine, text: "Eu também senti algo especial, Eduardo... muito especial." },
      { who: "Narrador", text: "No silêncio suave do quarto, aconteceu o primeiro beijo. A certeza de que nasceram um para o outro." },
    ],
  },
  3: {
    intro: [
      { who: "Narrador", text: "O sol brilha forte no parque aquático! Nosso primeiro passeio juntos!" },
      { who: names.hero, text: "A água está ótima e os toboáguas estão cheios de adrenalina!" },
      { who: names.heroine, text: "Vem, Eduardo! Vamos brincar e aproveitar cada minuto desse dia lindo!" },
    ],
    final: [
      { who: names.hero, text: "Você desceu no toboágua com tanta coragem!" },
      { who: names.heroine, text: "Com você ao meu lado, eu perco o medo de qualquer coisa!" },
      { who: "Narrador", text: "Entre risadas e banhos de piscina, o namoro se fortalecia a cada instante." },
    ],
  },
  4: {
    intro: [
      { who: "Narrador", text: "A noite cai e Eduardo está no carro, segurando o celular com o coração na boca." },
      { who: names.hero, text: "É agora... respira fundo, Eduardo. É a mulher da minha vida. Vou digitar a mensagem." },
    ],
    mid: [
      { who: names.hero, text: "Mensagem: 'Danelle, meu amor... você aceita noivar comigo e construir uma vida juntos?'" },
    ],
    final: [
      { who: names.heroine, text: "Mensagem recebida: 'SIM! Mil vezes sim, meu amor! Eu aceito de todo o coração!'" },
      { who: names.hero, text: "Ela disse sim! O noivado que vai nos levar ao altar!" },
    ],
  },
  5: {
    intro: [
      { who: "Narrador", text: "Uma linda igreja católica no Recife. O altar iluminado e as flores preparadas." },
      { who: names.hero, text: "Os parentes vieram de longe para celebrar conosco... que emoção indescritível!" },
      { who: "Narrador", text: "A música ecoa forte e cheia de energia de celebração no templo sagrado." },
    ],
    final: [
      { who: names.hero, text: "Danelle... você está deslumbrante entrando de noiva." },
      { who: names.heroine, text: "Diante de Deus e de nossa família, prometo te amar para sempre." },
      { who: "Narrador", text: "A troca de alianças, a bênção de Deus e o beijo dos noivos sob os aplausos emocionados da família!" },
    ],
  },
  6: {
    intro: [
      { who: "Narrador", text: "Casados e com a coragem no peito, começamos a vida morando de aluguel na Bahia." },
      { who: names.hero, text: "Nossa casinha é simples, mas tem o nosso cheiro, o nosso carinho e a nossa dedicação." },
    ],
    final: [
      { who: names.heroine, text: "Eduardo, olha como a mesa do nosso jantar ficou linda e aconchegante!" },
      { who: names.hero, text: "A felicidade de verdade não depende do luxo das paredes, mas de quem está ao nosso lado." },
    ],
  },
  7: {
    intro: [
      { who: "Narrador", text: "As grandes viagens do casal antes dos filhos: Gramado, Fernando de Noronha e Maragogi." },
      { who: names.hero, text: "Do friozinho charmoso do Sul às praias paradisíacas do Nordeste!" },
      { who: names.heroine, text: "Cada lugar guarda uma lembrança única do nosso companheirismo." },
    ],
    final: [
      { who: names.hero, text: "Paisagens que ficaram gravadas para sempre na nossa memória." },
      { who: names.heroine, text: "E o melhor de cada viagem foi ter você comigo em cada pôr do sol." },
    ],
  },
  8: {
    intro: [
      { who: "Narrador", text: "De volta a Recife, o grande sonho da casa própria começa a se erguer tijolo por tijolo." },
      { who: names.hero, text: "Vamos juntar os materiais e acompanhar cada parede que se levanta!" },
    ],
    final: [
      { who: names.heroine, text: "Nosso cantinho, Eduardo! Nossa casa própria, erguida com tanto esforço!" },
      { who: names.hero, text: "Depois de tantos caminhos, temos o nosso lar para abrigar o nosso futuro." },
    ],
  },
  9: {
    intro: [
      { who: "Narrador", text: "2013: após sete anos de casamento, chegam os gêmeos Davi e Miguel!" },
      { who: names.hero, text: "Eles são tão pequenininhos... dois presentes abençoados de Deus!" },
      { who: names.heroine, text: "Davi e Miguel... nossos meninos amados. Vamos cuidar de cada detalhe do quarto deles." },
    ],
    final: [
      { who: names.hero, text: "Nossas noites agora têm fraldas, mamadeiras e muito, muito amor!" },
      { who: names.heroine, text: "Nossos meninos crescem com saúde, alegria e energia contagiante!" },
    ],
  },
  10: {
    intro: [
      { who: "Narrador", text: "A melhor viagem da vida! Quando os gêmeos tinham 6 anos, fomos à Disney nos Estados Unidos!" },
      { who: names.twin1, text: "Pai, olha o tamanho daquele castelo! É mágico demais!" },
      { who: names.twin2, text: "Mãe, vamos em todos os brinquedos! Olha os balões!" },
      { who: names.heroine, text: "Que alegria ver o rostinho deles iluminado de encanto!" },
    ],
    final: [
      { who: names.hero, text: "Olhem os fogos de artifício iluminando o céu do castelo!" },
      { who: names.heroine, text: "Existem viagens que conhecemos, e existem viagens que ficam para sempre no coração." },
      { who: "Narrador", text: "Os quatro abraçados diante das luzes do castelo: um momento eterno de felicidade pura." },
    ],
  },
  11: {
    intro: [
      { who: "Narrador", text: "Em 2020, o amor da família transborda com a chegada do pequeno Daniel." },
      { who: names.twin1, text: "O Daniel nasceu! Olha como ele é fofinho, mãe!" },
      { who: names.twin2, text: "A gente vai ensinar ele a brincar de tudo!" },
    ],
    final: [
      { who: names.hero, text: "Agora somos cinco! Davi, Miguel e o nosso caçulinha Daniel." },
      { who: names.heroine, text: "Nossa família cresceu, e a nossa capacidade de amar se tornou infinita." },
    ],
  },
  12: {
    intro: [
      { who: "Narrador", text: "A família se muda para João Pessoa. O calçadão à beira-mar e a brisa suave." },
      { who: names.hero, text: "Caminhar aqui com vocês traz uma paz tão profunda... e domingo é dia de irmos à missa." },
    ],
    final: [
      { who: names.heroine, text: "Reunidos na igreja em oração, agradecemos a Cristo pela bênção de estarmos juntos." },
      { who: names.youngest, text: "Pai, eu gosto de vir rezar com vocês!" },
      { who: "Narrador", text: "A fé católica é o alicerce silencioso e verdadeiro que sustenta essa família a cada domingo." },
    ],
  },
  13: {
    intro: [
      { who: "Narrador", text: "A vida presente: a verdadeira felicidade mora na simplicidade da nossa rotina." },
      { who: names.hero, text: "Passear na pracinha, brincar com os meninos, almoçar juntos à mesa e ver os bichinhos..." },
      { who: names.heroine, text: "São esses momentos simples que fazem o nosso coração bater mais forte." },
    ],
    final: [
      { who: names.twin1, text: "O almoço de hoje foi bom demais!" },
      { who: names.twin2, text: "E a corrida na pracinha foi muito divertida!" },
      { who: names.youngest, text: "Eu amo quando a gente passeia todos juntos!" },
      { who: "Narrador", text: "O maior tesouro de uma vida não são coisas extraordinárias, mas o amor compartilhado nos dias comuns." },
    ],
  },
  14: {
    intro: [
      { who: "Narrador", text: "Nossa história continua. Uma caminhada serena e corajosa rumo ao horizonte." },
      { who: names.hero, text: "A vida nos ensinou que os desafios existem, mas nunca precisamos caminhar sozinhos." },
      { who: names.heroine, text: "Com fé em Deus, dignidade e vocês três ao nosso lado, nada pode apagar a nossa esperança." },
    ],
    final: [
      { who: names.twin1, text: "Estamos sempre com vocês, pai e mãe." },
      { who: names.twin2, text: "Sempre juntos, segurando a mão de vocês." },
      { who: names.youngest, text: "Eu amo vocês cinco!" },
      { who: "Narrador", text: "Não sabemos quantas fases ainda teremos pela frente. Mas sabemos que não precisamos caminhar sozinhos. Nossa história foi construída com amor, fortalecida pela família e sustentada pela fé. E enquanto houver um novo dia, haverá uma nova página para escrever." },
    ],
  },
};

export const endingMessage =
  "Não sabemos quantas fases ainda teremos pela frente. Mas sabemos que não precisamos caminhar sozinhos. Nossa história foi construída com amor, fortalecida pela família e sustentada pela fé. E enquanto houver um novo dia, haverá uma nova página para escrever.";

export const medals: Record<string, { title: string; desc: string }> = {
  "c1-festa": { title: "O Início de Tudo", desc: "Encontrou Mariana e Danelle na festa familiar" },
  "c2-beijo": { title: "Primeiro Beijo", desc: "Viveu o momento romântico na casa da madrinha" },
  "c3-parque": { title: "Alegria nas Águas", desc: "Concluiu os desafios do parque aquático" },
  "c4-noivado": { title: "O Pedido no Carro", desc: "Criou coragem e enviou a mensagem de noivado" },
  "c5-casamento": { title: "Aliança Diante de Deus", desc: "Celebrou o sagrado matrimônio na igreja" },
  "c6-bahia": { title: "Começo a Dois", desc: "Aconchegou a casinha na Bahia com amor e carinho" },
  "c7-viagens": { title: "Viajantes do Amor", desc: "Conheceu Gramado, Fernando de Noronha e Maragogi" },
  "c8-recife": { title: "Nosso Cantinho", desc: "Ergueu a casa própria com esforço e união" },
  "c9-gemeos": { title: "Paternidade em Dobro", desc: "Acolheu Davi e Miguel ao mundo em 2013" },
  "c10-disney": { title: "Mundo Encantado", desc: "Assistiu aos fogos no castelo com os gêmeos de 6 anos" },
  "c11-daniel": { title: "Coração Quíntuplo", desc: "Celebrou o nascimento de Daniel em 2020" },
  "c12-joaopessoa": { title: "Fé e Oração", desc: "Caminhou em João Pessoa e foi à missa em família" },
  "c13-rotina": { title: "Grandes Felicidades", desc: "Descobriu a alegria nos dias simples da família" },
  "c14-continua": { title: "Uma Vida de Amor e Fé", desc: "Concluiu a história e uniu os cinco corações" },
  "c-coracoes": { title: "Corações de Ouro", desc: "Coletou corações e memórias por toda a jornada" },
};
