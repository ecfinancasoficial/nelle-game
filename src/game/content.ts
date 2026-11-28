// Conteúdo narrativo separado da programação do jogo. Edite livremente.
export const names = { hero: "Eduardo", heroine: "Danelle" };

export type Memory = { id: string; chapter: number; title: string; text: string; emoji: string };
export type Chapter = { n: number; title: string; subtitle: string; available: boolean };

export const chapters: Chapter[] = [
  { n: 1, title: "O Encontro", subtitle: "Uma cidade iluminada ao entardecer", available: true },
  { n: 2, title: "A Construção de uma Vida", subtitle: "Juntos, tijolo por tijolo", available: false },
  { n: 3, title: "Nossa Maior Riqueza", subtitle: "A chegada dos três filhos", available: false },
  { n: 4, title: "Quando a Vida nos Surpreende", subtitle: "Presença, fé e esperança", available: false },
  { n: 5, title: "A Força de Caminhar Juntos", subtitle: "Montanhas, pontes e florestas", available: false },
  { n: 6, title: "Nossa História Continua", subtitle: "Rumo ao horizonte", available: false },
];

// Itens da Fase 1: símbolos do início da relação (personalizáveis).
export const phase1Items: Memory[] = [
  { id: "c1-flor", chapter: 1, emoji: "🌹", title: "A Flor", text: "Um gesto simples que dizia mais do que mil palavras." },
  { id: "c1-carta", chapter: 1, emoji: "💌", title: "O Bilhete", text: "Palavras escritas com o coração, guardadas até hoje." },
  { id: "c1-musica", chapter: 1, emoji: "🎵", title: "A Nossa Música", text: "Uma melodia que passou a ter o nome de vocês dois." },
  { id: "c1-cafe", chapter: 1, emoji: "☕", title: "A Primeira Conversa", text: "O tempo parou enquanto a conversa fluía." },
];

export const firstMemory: Memory = {
  id: "c1-encontro", chapter: 1, emoji: "💛", title: "A Primeira Lembrança",
  text: `O dia em que ${names.hero} e ${names.heroine} se encontraram — e tudo começou.`,
};

export const phase1Dialogs = {
  intro: [
    { who: "Narrador", text: "Uma cidade iluminada ao entardecer. Em algum lugar por aqui, uma história está prestes a começar." },
    { who: names.hero, text: "Antes de encontrá-la, preciso reunir os pequenos símbolos deste dia especial." },
    { who: "Narrador", text: "Encontre as 4 lembranças e depois vá até Danelle. Corações dourados são uma missão extra!" },
  ],
  notYet: (left: number) => [
    { who: names.heroine, text: "Olá! Que fim de tarde lindo, não é?" },
    { who: names.hero, text: `Ainda faltam ${left} lembrança(s)... volto já!` },
  ],
  final: [
    { who: names.hero, text: "Oi... posso te acompanhar enquanto o sol se põe?" },
    { who: names.heroine, text: "Pode sim. Parece que eu estava esperando por isso." },
    { who: "Narrador", text: "E naquele instante, duas histórias se tornaram uma só." },
  ],
};

export const endingMessage =
  "Nem todas as fases da vida são fáceis. Mas quando existe amor, companheirismo, família e fé, encontramos motivos para continuar. Nossa história não é definida pelos obstáculos que enfrentamos, mas pelo amor que construímos e pela maneira como caminhamos juntos. E esta história ainda está sendo escrita.";

export const medals = {
  "c1-explorador": { title: "Explorador", desc: "Encontrou todas as lembranças da Fase 1" },
  "c1-coracoes": { title: "Coração Dourado", desc: "Coletou todos os corações da Fase 1" },
  "c1-encontro": { title: "O Encontro", desc: "Concluiu a Fase 1" },
} as Record<string, { title: string; desc: string }>;
