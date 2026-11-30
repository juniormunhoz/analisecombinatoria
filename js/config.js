/* =========================================================
   config.js — Constantes de configuração do jogo
   ========================================================= */
const ACERTOS_POR_FASE = [1, 2, 2, 3, 4]; // acertos para passar de cada fase (1 a 5)
const TOTAL_FASES = 5;
const TOTAL_ACERTOS = 12;                 // 1 + 2 + 2 + 3 + 4 = 12
const VIDAS_INICIAIS = 5;
const TEMPO_INICIAL = 30 * 60;            // 30 minutos (em segundos): sobra tempo para o combate

// ---- Canvas (Etapa 1) ----
const LARGURA_JOGO = 480;   // resolução INTERNA do jogo (pixels de arte)
const ALTURA_JOGO  = 270;   // o navegador amplia isso para caber na tela
const PASSO_FIXO   = 1 / 60; // a lógica roda sempre a 60 atualizações por segundo

// ---- Combate (Etapa 4) ----
const HP_JOGADOR       = 5;     // integridade do personagem (separada das 5 vidas das questões)
const PENALIDADE_MORTE = 30;    // segundos de oxigênio perdidos ao zerar o HP (a sala recomeça)
const RECARGA_TIRO     = 0.28;  // segundos entre dois pulsos de energia

// ---- Armas (Etapa 4.5) ----
// Cada arma tem carregador próprio. Ao esvaziar, a recarga começa sozinha; R recarrega antes.
// Para balancear, mexa só aqui.
const ARMAS = [
  { id: 'pulso',   nome: 'Pulso de energia', icone: '⚡', carregador: 8, recarga: 1.1, cadencia: RECARGA_TIRO, desbloqueio: 1 },
  { id: 'rajada',  nome: 'Rajada dispersa',  icone: '💥', carregador: 4, recarga: 1.5, cadencia: 0.65,         desbloqueio: 2, cor: '#ffe14d' },
  { id: 'railgun', nome: 'Railgun Laser',    icone: '💠', carregador: 4, recarga: 1.9, cadencia: 0.75,         desbloqueio: 3, cor: '#00f5d4' },
  { id: 'pem',     nome: 'Lançador PEM',     icone: '💣', carregador: 3, recarga: 2.2, cadencia: 0.90,         desbloqueio: 4, cor: '#a855f7' }
];
const SLOTS_ARSENAL = 4;
