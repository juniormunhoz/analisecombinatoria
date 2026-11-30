/* =========================================================
   data/arte.js — Desenhos (pixel art) de personagem, armas,
   inimigos e objetos. Cada linha é uma fileira de pixels.
   ---------------------------------------------------------
   Letras: k contorno · 0-5 tons do metal (escuro→claro) · w branco
   A/a/B destaque da sala (normal/escuro/claro) · r R vermelho
   y Y amarelo · o laranja · g G verde · p P rosa · u U roxo
   l L lima · c C ciano.   '.' = transparente.
   Os inimigos usam E/e/F (cor principal/escura/clara do tipo).
   Todos olham para a DIREITA; o jogo espelha para a esquerda.
   ========================================================= */
const ARTE = {

  // ---------- PERSONAGEM (14×16): cabeça+tronco em cima, pernas embaixo ----------
  jogador: {
    corpo: [
      '.....kkkkk....',
      '....k34444k...',
      '...k3444444k..',
      '...k34kkBAAk..',
      '...k34kAAAak..',
      '...k344kkkkk..',
      '.kkk.kk233kk..',
      'kooook2333A3k.',
      'kookk22333322k',
      'kooook2333322.',
      '.kkkk.k1111k..'
    ],
    pernas: {
      parado: [
        '.....k22k22k..',
        '.....k11k11k..',
        '.....k11k11k..',
        '....kk11k11kk.',
        '....kkkk.kkkk.'
      ],
      corre: [
        ['....k22k.k22k.', '....k11k.k11k.', '...k11k..k11k.', '..kk11k...kkkk', '..kkkk........'],
        ['.....k22k22k..', '.....k11k11k..', '.....k11k11k..', '.....k11k11k..', '....kkkk.kkkk.'],
        ['....k22k.k22k.', '...k11k..k11k.', '...k11k..k11k.', '....kkk..k11kk', '.........kkkk.'],
        ['.....k22k22k..', '.....k11k11k..', '.....k11k11k..', '.....k11k11k..', '....kkkk.kkkk.']
      ],
      pulo:  ['....k22kk22k..', '...k11k..k11k.', '...k11k..k11k.', '...kkkk..kkkk.', '..............'],
      queda: ['.....k22k22k..', '.....k11k11k..', '....k11k..k11k', '....kkkk..kkkk', '..............']
    }
  },

  // ---------- ARMAS (na mão do personagem) ----------
  armas: {
    pulso: [
      '.kkkkkk.',
      'k3444Akk',
      'k22kk444',
      '.kk22k..',
      '...kk...'
    ],
    rajada: [
      '.kkkkkkkkk.',
      'k3443334444',
      'kyY2kk33444',
      '.kkk2YYk...',
      '...kkkk....'
    ],
    railgun: [
      '.kkkkkkkkkkk.',
      'k44AAAA444444',
      'k22kkkkBBBBBB',
      '.kkk22k......',
      '...kkk.......'
    ],
    pem: [
      '.kkkkkkkkk.',
      'k233444kk44',
      'k2BB2kk3444',
      '.kkk22k....',
      '...kkk.....'
    ],
    clarao: [
      '..w..',
      '.wyw.',
      'wywyw',
      '.wyw.',
      '..w..'
    ]
  },

  // ---------- PROJÉTEIS ----------
  projeteis: {
    pulso: ['.BBBBBw', 'AAAAwww', '.BBBBBw'],     // dardo de energia (cor da sala)
    rajada: ['yyw', 'yYy']
  },

  // ---------- INIMIGOS ----------
  // Os simétricos são desenhados só pela METADE ESQUERDA (campo "metade"); o jogo espelha.
  inimigos: {
    drone: { metade: [                 // 12×12 — a hélice é desenhada por código na linha 0
      '.',
      '..kkkk',
      '.k2222',
      'k22333',
      'k23kkk',
      'k2kErr',
      'k23kkk',
      '.k2222',
      '.kk111',
      '..kEkk',
      '..k..k'
    ] },

    sentinela: {                       // 12×14 — corpo + 2 poses de pernas
      corpo: [
        '.....kk.....',
        '....kEEk....',
        '...k3333k...',
        '..k233333k..',
        '..k2kkkkEk..',
        '..k2kEEEkk..',
        '..k233333k..',
        '...kk22kk...',
        '..k3333333k.',
        '.kk23EE3232k',
        '.k2k3333k2k.'
      ],
      pernas: [
        ['..k22k.k22k.', '..k11k.k11k.', '..kkkk.kkkk.'],
        ['...k22k22k..', '...k11k11k..', '..kkkk.kkkk.']
      ]
    },

    guarda: {                          // 12×16 — blindado, com canhão no braço
      corpo: [
        '...kkkkkk...',
        '..k444444k..',
        '.k34kkkkEk..',
        '.k34kEEEEk..',
        '.k344444kk..',
        '..kk3333kk..',
        '.kEk3333kkk.',
        'kEEEk2233kkk',
        'kEFEk2EE3k22',
        'kEEEk2233kkk',
        '.kkkk1111k..'
      ],
      pernas: [
        ['..k22k.k22k.', '..k11k.k11k.', '.kkkkk.kkkkk'],
        ['...k22k22k..', '...k11k11k..', '..kkkkkkkkk.']
      ]
    },

    torreta: {
      base: { metade: [                // 14×10 — base e domo (o cano é outra peça)
        '......k',
        '....kk3',
        '...k344',
        '..k3444',
        '..k3444',
        '..k3444',
        '...kk33',
        '..k2222',
        '.kk1111',
        '.kkkkkk'
      ] },
      cano: [                          // 8×4 — aponta para a direita
        'kkkkkkk.',
        'kEEEEEEk',
        'kEFFFFEk',
        'kkkkkkk.'
      ]
    },

    glitch: { metade: [                // 10×12 — silhueta espectral
      '...kkk',
      '..kEEE',
      '.kEFFF',
      '.kEkwk',
      '.kEFFF',
      '..kEEE',
      '.kEeEE',
      'kEeEEE',
      'kEe.EE',
      '.k..eE',
      '....kk'
    ] },

    saltador: {                        // 12×12 — 3 poses
      chao: { metade: [
        '.',
        '.',
        '..kkkk',
        '.k2222',
        'k22EE2',
        'kk2krw',
        'kEk2222',
        'kEEk111',
        '.kEEEkk',
        '..kkEk.'
      ] },
      agachado: { metade: [
        '.',
        '.',
        '.',
        '..kkkk',
        '.k22222',
        'k2EEEEE',
        'kEk2krw',
        'kEEEk22',
        'kEEEEEE',
        '.kkkkkk'
      ] },
      ar: { metade: [
        '.',
        '..kkkk',
        '.k2222',
        'k22EE2',
        'kk2krw',
        'kEk2222',
        '.kEk111',
        'kE.kEkk',
        'k..kk..'
      ] }
    },

    chefe: { metade: [                 // 24×30 — guardião do reator
      '......kkkkkk',
      '....kk333333',
      '...k34444444',
      '..k3443kkkkk',
      '..k343kEEEEE',
      '..k343kEFFFF',
      '..k3443kkkkk',
      '...k34444444',
      '....kk333333',
      '..kkkkk22222',
      '.k4444kk2222',
      'k344444k2333',
      'k34kk444k23k',
      'k34kEk44k2kE',
      'k34kkk44k2kE',
      'kk3444kk2kkE',
      '.kkkkk.k22kk',
      '.......k2222',
      '.......k2333',
      '......kk2233',
      '.....k44k222',
      '....k344k111',
      '....k34kk111',
      '....kkkk.k11',
      '.........kk1',
      '..........kk'
    ] }
  },

  // ---------- OBJETOS ----------
  props: {
    terminal: [                      // 16×16
      '................',
      '................',
      '..kkkkkkkkkkkk..',
      '..k3444444443k..',
      '..k4kkkkkkkk4k..',
      '..k4kAAAAAAk4k..',
      '..k4kAwAAaAk4k..',
      '..k4kAAAAAAk4k..',
      '..k4kkkkkkkk4k..',
      '..k3444444443k..',
      '..k2k2222k2k2k..',
      '..kkk333333kkk..',
      '...k22222222k...',
      '...k11111111k...',
      '..kkkkkkkkkkkk..',
      '................'
    ]
  }
};
