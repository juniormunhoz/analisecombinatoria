# Roteiro de desenvolvimento — versão 2D

- [x] **Etapa 1** — Base do canvas: loop de tempo fixo, teclado, escala pixelada, pausa, debug (F3), layout em uma tela só (sem rolagem)
- [x] **Etapa 2** — Personagem e física (gravidade, pulo, colisão, plataformas, câmera) + painéis laterais (arsenal/itens)
- [x] **Etapa 3** — Sistema de salas: 5 mapas em `data/mapas.js`, terminais de pista (T), porta de fim de sala (D) e pontos de nascimento dos inimigos (verificados com a física real)
- [x] **Etapa 4** — Combate: pulso de energia (J/clique), HP, 6 tipos de inimigo com IA, sala limpa, morte = reinicia a sala (−30 s)
- [x] **Etapa 4.5** — Recarga por arma (R, carregador de 8/4), 2ª arma (Rajada, liberada na sala 2), inimigo saltador e mais inimigos por sala (3/5/6/7/4)
- [x] **Etapa 5** — Terminal no fim da sala + questões em sequência (sala limpa → E → A–D/1–4 → cadeados → porta abre → próxima sala → vitória). Hitbox do drone corrigida (60% → 100% de acerto)
- [x] **Ajuste de mapas** — sala 3: removida uma armadilha (chão entre dois armários altos sem saída) e acrescentados degraus para sempre dar para voltar às plataformas depois de cair
- [x] **Etapa 6** — HUD principal com integridade e inimigos, menu de pausa (continuar / sair para o menu), penalidade de oxigênio visível, estatísticas de combate nas telas finais, tempo da partida 30 min
- [x] **Etapa 7** — Visual sombrio/tecnológico: pixel art do personagem, 7 inimigos, armas e objetos; blocos texturizados; fundo em 2 camadas de parallax com identidade por sala; iluminação dinâmica; partículas de clima; efeito de monitor (CRT); resolução interna 2×; modo de efeitos leves
- [ ] Etapa 8 — Áudio e feedback
- [ ] Etapa 9 — Chefe, balanceamento, toque (celular)
- [ ] Etapa 10 — README e publicação

Controles atuais: J ou clique (atirar) · R (recarregar) · 1–4 (trocar de arma) · A/D ou setas (andar) · W/Espaço (pular) · S/↓ (descer de plataforma fina) · E (interagir) · Esc/P ou botão ⏸ (pausar, com menu) · F3 (debug; com ele ligado: N = próxima sala, K = derrota todos os inimigos).
A versão Tkinter original ficou em `versao-python-legado/` (não é mais atualizada).
