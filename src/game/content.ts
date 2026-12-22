// Conteúdo narrativo oficial do jogo "NOSSA HISTÓRIA - Eduardo e Danelle"
// Baseado na história real da família.

export const secretUnlockText = {
  title: "Segredo desbloqueado!",
  message: "Todos os 14 capítulos estão liberados com amor ❤️",
  action: "Escolher uma fase",
  close: "Voltar ao menu",
};

export const companionText = {
  switch: "Trocar personagem",
  destination: "Cheguem juntos ao destino da fase",
  finish: "E / ✋ Celebrar juntos",
  waterparkHint: "Explore as piscinas e colete as lembranças com seu par!",
};

export const albumPhotoText = {
  privacy: "Fotos privadas, salvas apenas neste aparelho e disponíveis sem internet. Não são enviadas nem sincronizadas. Limpar os dados do navegador apaga as fotos.",
  add: "Adicionar foto real",
  replace: "Trocar foto real",
  remove: "Remover foto real",
  confirm: "Remover esta foto?",
  cancel: "Cancelar",
  saved: "Foto salva neste aparelho.",
  removed: "Foto removida.",
  saving: "Salvando foto…",
  error: "Não foi possível salvar a foto. Verifique o espaço livre e tente novamente.",
  loadError: "Não foi possível carregar a foto neste aparelho.",
};

export const names = {
  hero: "Eduardo",
  heroine: "Danelle",
  cousin: "Mariana",
  twin1: "Davi",
  twin2: "Miguel",
  youngest: "Daniel",
};

export type CharacterProfile = {
  avatar: string;
  badgeClass: string;
};

export const characterProfiles: Record<string, CharacterProfile> = {
  Narrador: { avatar: "📖", badgeClass: "bg-amber-500/20 border-amber-400/50 text-amber-200" },
  Eduardo: { avatar: "💙", badgeClass: "bg-sky-500/25 border-sky-400/60 text-sky-200" },
  Danelle: { avatar: "💛", badgeClass: "bg-amber-400/25 border-gold text-amber-100" },
  Mariana: { avatar: "💖", badgeClass: "bg-pink-500/25 border-pink-400/60 text-pink-200" },
  Davi: { avatar: "🧢", badgeClass: "bg-emerald-500/25 border-emerald-400/60 text-emerald-200" },
  Miguel: { avatar: "⚽", badgeClass: "bg-blue-500/25 border-blue-400/60 text-blue-200" },
  Daniel: { avatar: "🌟", badgeClass: "bg-yellow-400/25 border-yellow-300/60 text-yellow-100" },
};

export const chapterHints: Record<number, string> = {
  1: "Dica: Use ◀ ▶ (A/D) para andar, Shift para correr e aperte Pular 2x no ar para Salto Duplo!",
  2: "Dica: Pressione T ou C (ou o botão ⇄) para alternar entre Eduardo e Danelle! ✨",
  3: "Dica: Suba a torre azul para descer no Toboágua! Use T/C (ou ⇄) para trocar entre Eduardo e Danelle.",
  4: "Dica: Recolha as lembranças pelas plataformas e vá até o carro para enviar o pedido 💍",
  7: "Dica: Avance pelo cenário para visitar Gramado, Fernando de Noronha e Maragogi!",
  8: "Dica: Cada lembrança coletada ajuda a erguer uma nova parte da nossa casa em Recife! 🧱",
  10: "Dica mágica: Clique ou toque no céu para estourar fogos de artifício sobre o castelo! 🎆",
};

export const uiExtrasText = {
  landmarkLabel: "💛 Ponto de Encontro",
  completeSummaryTitle: "Resumo da Fase",
  backupTitle: "Backup & Modo Off-line",
  backupHint: "Exporte seu progresso para guardar uma cópia segura ou restaurar em outro aparelho (fotos privadas permanecem neste navegador).",
  exportBtn: "Exportar Progresso (.json)",
  importBtn: "Importar Backup (.json)",
  offlineReady: "Modo off-line pronto neste aparelho",
  offlinePending: "Off-line ativo na versão publicada após o primeiro carregamento",
  adminTitle: "Área da Família (Personalizar)",
  adminSubtitle: "Edite nomes, títulos ou textos das lembranças do álbum sem perder os dados originais.",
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

export type CollectibleItem = {
  id: string;
  emoji: string;
  title: string;
  desc: string;
};

export const chapterCollectibles: Record<number, CollectibleItem[]> = {
  1: [
    { id: "c1-festa-musica", emoji: "🎵", title: "Música Brasileira", desc: "O ritmo animado e acolhedor da festa familiar" },
    { id: "c1-festa-conversa", emoji: "💬", title: "Conversas e Risadas", desc: "A alegria contagiante dos parentes reunidos" },
    { id: "c1-festa-olhar", emoji: "✨", title: "Primeiro Olhar", desc: "O momento em que os olhares de Eduardo e Danelle se cruzaram" },
    { id: "c1-festa-foto", emoji: "🎉", title: "Foto de Família", desc: "A celebração inesquecível onde tudo começou" },
  ],
  2: [
    { id: "c2-quarto-flores", emoji: "🌹", title: "Rosas no Quarto", desc: "Um toque de delicadeza na casa da madrinha" },
    { id: "c2-quarto-bilhete", emoji: "💌", title: "Bilhete de Carinho", desc: "Palavras doces guardadas na memória dos dois" },
    { id: "c2-quarto-vela", emoji: "🕯️", title: "Luz Aconchegante", desc: "A atmosfera suave e tranquila do quarto" },
    { id: "c2-quarto-beijo", emoji: "💋", title: "Doce Expectativa", desc: "O prenúncio do primeiro beijo inesquecível" },
  ],
  3: [
    { id: "c3-parque-boia", emoji: "🛟", title: "Boia Colorida", desc: "Diversão e segurança flutuando na piscina" },
    { id: "c3-parque-sol", emoji: "☀️", title: "Dia Ensolarado", desc: "O primeiro passeio a dois repleto de luz e risadas" },
    { id: "c3-parque-toboga", emoji: "🎢", title: "Descida no Toboágua", desc: "Muita coragem e adrenalina na descida aquática" },
    { id: "c3-parque-piscina", emoji: "🌊", title: "Mergulho a Dois", desc: "Momentos leves que aproximaram ainda mais o casal" },
  ],
  4: [
    { id: "c4-carro-celular", emoji: "📱", title: "Celular com Mensagem", desc: "O coração acelerado ao digitar o pedido" },
    { id: "c4-carro-noite", emoji: "🚗", title: "Noite no Carro", desc: "O cenário do momento mais decisivo do namoro" },
    { id: "c4-carro-coragem", emoji: "🌟", title: "A Grande Coragem", desc: "A certeza no peito de pedir a mão de Danelle" },
    { id: "c4-carro-alianca", emoji: "💍", title: "Promessa de Noivado", desc: "A resposta inesquecível: 'Sim, eu aceito!'" },
  ],
  5: [
    { id: "c5-igreja-templo", emoji: "⛪", title: "Igreja Católica", desc: "O belo altar decorado em Recife para a cerimônia" },
    { id: "c5-igreja-buque", emoji: "💐", title: "Buquê de Noiva", desc: "Flores brancas nos passos da noiva até o altar" },
    { id: "c5-igreja-aliancas", emoji: "🔔", title: "Troca de Alianças", desc: "O compromisso sagrado selado diante de Deus e dos parentes" },
    { id: "c5-igreja-bencao", emoji: "🕊️", title: "Bênção de Matrimônio", desc: "A celebração contagiante ao som de celebração familiar" },
  ],
  6: [
    { id: "c6-bahia-casa", emoji: "🏡", title: "Casinha Alugada", desc: "O início da vida a dois na Bahia" },
    { id: "c6-bahia-jantar", emoji: "🍲", title: "Jantar a Dois", desc: "Mesa posta com amor e companheirismo diário" },
    { id: "c6-bahia-aconchego", emoji: "🪑", title: "Pequenas Conquistas", desc: "A felicidade não mora no luxo, mas em quem está ao lado" },
    { id: "c6-bahia-amor", emoji: "💛", title: "Amor Verdadeiro", desc: "Construindo os laços do casamento a cada dia" },
  ],
  7: [
    { id: "c7-viagem-gramado", emoji: "🌲", title: "Charme de Gramado", desc: "Arquitetura charmosa e friozinho romântico na serra" },
    { id: "c7-viagem-noronha", emoji: "🏖️", title: "Águas de Noronha", desc: "Paisagens paradisíacas e natureza preservada" },
    { id: "c7-viagem-maragogi", emoji: "🐠", title: "Piscinas de Maragogi", desc: "Águas cristalinas e corais coloridos a dois" },
    { id: "c7-viagem-lembrancas", emoji: "✈️", title: "Viagens a Dois", desc: "Momentos inesquecíveis antes da chegada dos filhos" },
  ],
  8: [
    { id: "c8-casa-terreno", emoji: "📍", title: "Nosso Terreno", desc: "A escolha do espaço próprio em Recife" },
    { id: "c8-casa-tijolos", emoji: "🧱", title: "Tijolo por Tijolo", desc: "O esforço conjunto para erguer cada parede" },
    { id: "c8-casa-telhado", emoji: "🏠", title: "Teto Próprio", desc: "A realização do sonho da casa própria" },
    { id: "c8-casa-chave", emoji: "🗝️", title: "Chaves do Nosso Lar", desc: "Um cantinho construído com muito suor e amor" },
  ],
  9: [
    { id: "c9-gemeos-berco", emoji: "🧸", title: "O Quarto dos Bebês", desc: "Preparativos cheios de carinho para a nova vida" },
    { id: "c9-gemeos-mamadeira", emoji: "🍼", title: "Mamadeiras em Dobro", desc: "A doce e agitada rotina da paternidade" },
    { id: "c9-gemeos-davi", emoji: "👶", title: "Chegada de Davi", desc: "O primeiro dos gêmeos abençoando o lar em 2013" },
    { id: "c9-gemeos-miguel", emoji: "👶", title: "Chegada de Miguel", desc: "O amor multiplicado em dobro com os dois irmãos" },
  ],
  10: [
    { id: "c10-disney-castelo", emoji: "🏰", title: "Castelo Mágico", desc: "A visão deslumbrante que encantou os meninos de 6 anos" },
    { id: "c10-disney-baloes", emoji: "🎈", title: "Balões Coloridos", desc: "Alegria e pura magia nos parques da Disney" },
    { id: "c10-disney-foto", emoji: "📸", title: "Retrato nos EUA", desc: "A melhor viagem da vida gravada no coração" },
    { id: "c10-disney-fogos", emoji: "🎆", title: "Fogos de Artifício", desc: "Os quatro abraçados diante das luzes do castelo" },
  ],
  11: [
    { id: "c11-daniel-chegada", emoji: "👶", title: "Nascimento de Daniel", desc: "Em 2020, o pequeno caçulinha veio ao mundo" },
    { id: "c11-daniel-irmaos", emoji: "🤝", title: "Irmãos Mais Velhos", desc: "Davi e Miguel recebendo Daniel com ternura" },
    { id: "c11-daniel-amor", emoji: "🍼", title: "Família com Cinco", desc: "O coração da casa se expandindo ainda mais" },
    { id: "c11-daniel-uniao", emoji: "💛", title: "Cinco Corações", desc: "Nosso amor que não para de crescer" },
  ],
  12: [
    { id: "c12-jp-orla", emoji: "🌴", title: "Orla de João Pessoa", desc: "Brisa mansa e caminhadas com a família na praia" },
    { id: "c12-jp-mar", emoji: "🌊", title: "Paz Beira-Mar", desc: "A serenidade e acolhimento da nova cidade" },
    { id: "c12-jp-missa", emoji: "⛪", title: "Missa aos Domingos", desc: "A família reunida na igreja em oração sincera" },
    { id: "c12-jp-fe", emoji: "🙏", title: "Alicerce na Fé", desc: "Cristo como centro da união e proteção do lar" },
  ],
  13: [
    { id: "c13-rotina-pracinha", emoji: "🎠", title: "Brincadeiras na Praça", desc: "Correria e risadas livres com os três filhos" },
    { id: "c13-rotina-almoco", emoji: "🥪", title: "Almoço em Família", desc: "Mesa farta de afeto, conversas e presença" },
    { id: "c13-rotina-animais", emoji: "🐾", title: "Visita aos Bichinhos", desc: "A curiosidade e alegria das crianças" },
    { id: "c13-rotina-sol", emoji: "☀️", title: "Grandes Felicidades", desc: "A beleza profunda que reside nos dias simples" },
  ],
  14: [
    { id: "c14-futuro-paz", emoji: "🕊️", title: "Serenidade e Dignidade", desc: "A força para caminhar sem medo do amanhã" },
    { id: "c14-futuro-uniao", emoji: "🤝", title: "Mãos Dadas", desc: "Cinco histórias entrelaçadas pelo amor mais puro" },
    { id: "c14-futuro-fe", emoji: "🤍", title: "Sustentados pela Fé", desc: "A esperança viva que nunca se apaga" },
    { id: "c14-futuro-abraco", emoji: "✨", title: "O Grande Abraço", desc: "Enquanto houver um novo dia, haverá uma nova página com amor" },
  ],
};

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
  "c-coracoes": { title: "Corações de Ouro", desc: "Coletou todos os corações dourados de uma fase" },
};

// Fictional playable scenery, not new claims about the family's real history.
export const environmentInteractions: Record<number, { label: string; result: string; kind: string; x: number }> = {
  1: { label: "Tocar a vitrola", result: "Festa animada!", kind: "music", x: 620 },
  2: { label: "Acender o abajur", result: "Um cantinho iluminado", kind: "lamp", x: 2680 },
  5: { label: "Tocar o sino", result: "Pétalas ao vento", kind: "bell", x: 2850 },
  6: { label: "Preparar o jantar", result: "Jantar pronto!", kind: "stove", x: 2550 },
  7: { label: "Fotografar a paisagem", result: "Paisagem registrada!", kind: "photo", x: 1950 },
  8: { label: "Erguer as paredes", result: "Mais um pedaço do nosso lar", kind: "build", x: 2770 },
  9: { label: "Dar corda na caixinha", result: "Uma melodia de carinho", kind: "mobile", x: 2750 },
  10: { label: "Embarcar na montanha-russa", result: "Uma volta cheia de magia!", kind: "coaster", x: 560 },
  11: { label: "Iluminar o móbile", result: "Estrelinhas no quarto", kind: "mobile", x: 2700 },
  12: { label: "Pegar água de coco", result: "Pausa refrescante!", kind: "coconut", x: 1800 },
  13: { label: "Brincar no balanço", result: "Diversão na pracinha!", kind: "swing", x: 2400 },
  14: { label: "Soltar lanternas", result: "Luzes de esperança", kind: "lantern", x: 2650 },
};
export const coasterText = {
  station: "MONTANHA-RUSSA MÁGICA",
  lift: "Subindo…",
  drop: "Lá vamos nós!",
  photo: "Foto da aventura!",
  memory: { id: "ride-disney", chapter: 10, title: "Nossa Montanha-Russa", subtitle: "Foto da aventura no jogo", text: "Um registro da família na montanha-russa mágica desta aventura.", emoji: "🎢" },
};
albumMemories.push(coasterText.memory);
