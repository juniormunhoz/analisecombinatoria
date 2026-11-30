/* =========================================================
   engine/mapa.js — Mapa de blocos (tilemap)
   ---------------------------------------------------------
   Lê as linhas de texto de data/mapas.js, responde "o que tem
   neste bloco?" para a colisão e desenha o cenário.
   O cenário é desenhado UMA vez num canvas escondido (cache) e
   depois só é copiado na tela: bem mais rápido.
   ========================================================= */
// Letra no mapa → tipo de inimigo (o comportamento de cada um chega na Etapa 4)
const TIPOS_INIMIGO = { d: 'drone', s: 'sentinela', g: 'guarda', t: 'torreta', x: 'glitch', j: 'saltador', B: 'chefe' };

class Mapa {
  constructor(linhas, cor) {
    this.T = 16;                         // tamanho do bloco em pixels
    this.linhas = linhas;
    this.nLinhas = linhas.length;
    this.nColunas = linhas[0].length;
    this.largura = this.nColunas * this.T;
    this.altura = this.nLinhas * this.T;
    this.cor = cor;
    this.spawn = { x: 32, y: 32 };
    this.saida = null;                   // retângulo da porta de fim de sala
    this.terminais = [];                 // terminais de pista (marcador T)
    this.inimigos = [];                  // pontos de nascimento dos inimigos (usados na Etapa 4)

    for (let r = 0; r < this.nLinhas; r++) {
      for (let c = 0; c < this.nColunas; c++) {
        const ch = linhas[r][c];
        if (ch === '@') {
          this.spawn = { x: c * this.T + 3, y: (r + 1) * this.T - 14 };
        } else if (ch === 'D') {
          this.saida = { x: c * this.T, y: (r + 1) * this.T - 32, l: this.T, a: 32 };
        } else if (ch === 'T') {
          this.terminais.push({ indice: this.terminais.length, x: c * this.T, y: r * this.T, l: this.T, a: this.T });
        } else if (TIPOS_INIMIGO[ch]) {
          this.inimigos.push({ tipo: TIPOS_INIMIGO[ch], letra: ch, x: c * this.T + this.T / 2, y: (r + 1) * this.T });
        }
      }
    }
    this.imagem = this._prerenderizar();
  }

  // Tipo do bloco na coluna c, linha r. Fora do mapa conta como parede.
  tipo(c, r) {
    if (c < 0 || c >= this.nColunas || r < 0 || r >= this.nLinhas) return '#';
    return this.linhas[r][c];
  }

  solido(c, r)    { return this.tipo(c, r) === '#'; }
  plataforma(c, r) { return this.tipo(c, r) === '-'; }

  // true se NÃO há bloco sólido entre dois pontos (usado na "visão" dos inimigos)
  linhaLivre(x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
    for (let i = 1; i < n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (this.solido(Math.floor(x / this.T), Math.floor(y / this.T))) return false;
    }
    return true;
  }

  // Os blocos são desenhados uma vez (render/cenarios.js → Tiles) e depois só copiados na tela
  _prerenderizar() {
    // guarda a imagem dentro da própria lista de linhas: reiniciar a sala não redesenha os blocos
    if (this.linhas._imagem && this.linhas._imagemCor === this.cor) return this.linhas._imagem;
    this.linhas._imagem = Tiles.desenharMapa(this, this.cor);
    this.linhas._imagemCor = this.cor;
    return this.linhas._imagem;
  }

  desenhar(ctx) {            // o chamador já aplicou o deslocamento da câmera
    ctx.drawImage(this.imagem, 0, 0);
  }
}
