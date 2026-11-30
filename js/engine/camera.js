/* =========================================================
   engine/camera.js — Câmera que segue o jogador
   ---------------------------------------------------------
   Mostra um "recorte" de LARGURA_JOGO × ALTURA_JOGO do mapa.
   • suaviza o movimento (não gruda no personagem)
   • olha um pouco à frente de onde ele está virado
   • nunca sai dos limites do mapa
   ========================================================= */
class Camera {
  constructor(larguraMapa, alturaMapa) {
    this.x = 0;
    this.y = 0;
    this.larguraMapa = larguraMapa;
    this.alturaMapa = alturaMapa;
  }

  _alvo(j) {
    const frente = j.olhaDireita ? 22 : -22;
    return {
      x: j.x + j.l / 2 - LARGURA_JOGO / 2 + frente,
      y: j.y + j.a / 2 - ALTURA_JOGO / 2 - 12
    };
  }

  _limitar() {
    this.x = Math.max(0, Math.min(this.larguraMapa - LARGURA_JOGO, this.x));
    this.y = Math.max(0, Math.min(this.alturaMapa - ALTURA_JOGO, this.y));
  }

  centralizar(j) {            // posiciona direto (início da sala)
    const a = this._alvo(j);
    this.x = a.x; this.y = a.y;
    this._limitar();
  }

  seguir(j, dt) {             // suavização independente do FPS
    const a = this._alvo(j);
    this.x += (a.x - this.x) * (1 - Math.exp(-6 * dt));
    this.y += (a.y - this.y) * (1 - Math.exp(-5 * dt));
    this._limitar();
  }
}
