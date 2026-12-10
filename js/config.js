/* =====================================================================
   CONFIGURAÇÃO DA SURPRESA
   ---------------------------------------------------------------------
   Este é o ÚNICO ficheiro que precisas de editar.
   Altera os valores entre aspas e guarda o ficheiro.
   Campos deixados vazios ("") são simplesmente ignorados pelo site.
   ===================================================================== */

window.BIRTHDAY_CONFIG = {

  /* ---------- Sobre ela ---------- */

  // Nome da aniversariante, tal como queres que apareça no site.
  name: "Melody Tuto",

  // Dia do aniversário que estás a celebrar, "AAAA-MM-DD".
  // Mostra a data na entrada e uma contagem decrescente até ao grande dia.
  birthday: "2026-12-11",

  // Data de NASCIMENTO (com o ano em que nasceu), "AAAA-MM-DD".
  // Só se for preenchida é que a contagem de idade aparece.
  birthDate: "",

  // Teu nome (assinatura da carta e rodapé). Opcional.
  fromName: "Eng Amor",

  // Frase do rodapé, no fim do site.
  footerText: "Feito com amor do teu Eng Amor",


  /* ---------- Fotografias ---------- */

  // Fotografia principal da página inicial.
  mainPhoto: "assets/images/IMG-20261101-WA0039.jpg",

  // Galeria. Coloca as fotografias numa pasta do projeto (img/ ou assets/images/) e lista-as aqui.
  //   src      → caminho da fotografia
  //   caption  → legenda (opcional)
  //   category → "ela" (fotografias dela) ou "nos" (fotografias dos dois)
  // Fotografias que não existam na pasta são ignoradas automaticamente.
  photos: [
    { src: "assets/images/IMG-20261101-WA0038.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261101-WA0040.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261101-WA0041.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261102-WA0021.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261106-WA0023.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261110-WA0021.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261110-WA0024.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261117-WA0035.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261117-WA0036.jpg", caption: "", category: "ela" },
    { src: "assets/images/IMG-20261128-WA0025.jpg", caption: "", category: "ela" }
  ],


  /* ---------- Carta ---------- */

  letter: {
    title: "Algumas palavras para ti...",
    // Cada elemento da lista é um parágrafo. Reescreve à tua maneira.
    paragraphs: [
      "Meu amor,",
      "Gostaria de fazer algo muito especial por ti, algo que pudesse demonstrar um pouco do carinho, amor e admiração que sinto por ti. Sei que hoje ainda não é o teu dia, e tu também sabes os motivos pelos quais escolhi este momento para te entregar este pequeno presente.",
      "Mas não queria esperar pelo dia certo para começar a celebrar alguém tão especial para mim.",
      "Talvez este não seja um presente daqueles que vêm embrulhados numa caixa, com um laço bonito, mas foi preparado com muito carinho, pensando em ti e em cada detalhe que pudesse arrancar um sorriso desse rosto lindo.",
      "Quero que recebas este pequeno gesto como um símbolo do meu amor, da minha consideração e da importância que tens na minha vida.",
      "Que este novo ciclo que se aproxima venha cheio de conquistas, saúde, paz, felicidade e sonhos realizados. Que nunca te faltem motivos para sorrir, força para superar os desafios e pessoas que te lembrem constantemente do quanto és especial.",
      "Não precisas de uma data especial para merecer carinho, atenção e amor. Para mim, és alguém que merece ser celebrada todos os dias.",
      "Espero que gostes desta pequena surpresa. Foi feita com muito amor, especialmente para ti."
    ],
    closing: "Com todo o meu amor, carinho e admiração,",
    // Assinatura da carta (vazio = usa fromName).
    signature: "Do teu Eng. Amor ❤️",
    // Velocidade da escrita animada (milissegundos por letra).
    typingSpeed: 18
  },


  /* ---------- Frases ---------- */

  phrases: {
    introPhrase: "Hoje o mundo celebra alguém muito especial.",
    introButton: "Abrir a minha surpresa",
    heroEyebrow: "Para ti, com todo o carinho",
    heroTitle: "Feliz aniversário",
    galleryTitle: "Os teus momentos",
    gallerySubtitle: "Pequenos pedaços de ti que quero guardar para sempre.",
    shareTitle: "Partilhar esta surpresa",
    shareSubtitle: "Envia esta surpresa a quem também gosta dela.",
    finalMessage: "Que a vida continue a oferecer-te motivos para sorrir. Feliz aniversário!"
  },


  /* ---------- Música de fundo ---------- */

  music: {
    // Coloca o ficheiro em assets/music/. Se não existir, o leitor não aparece.
    src: "assets/music/Kabza-De-Small-Mthunzi-Amazwe-feat.-Mawhoo.mp3",
    title: "Amazwe · Kabza De Small, Mthunzi feat. Mawhoo",   // Nome da música (opcional)
    volume: 0.5,        // 0 a 1
    playOnOpen: true    // Começa a tocar ao abrir a surpresa
  },


  /* ---------- Partilha ---------- */

  share: {
    // Texto que acompanha o link. Vazio = texto automático com o nome dela.
    text: ""
  },


  /* ---------- Efeitos ---------- */

  effects: {
    confetti: true,
    hearts: true,
    petals: true
  },

  // Mostra um pequeno aviso enquanto faltar configurar algo essencial.
  // Põe false antes de enviares o link, se preferires.
  showSetupHints: true
};
