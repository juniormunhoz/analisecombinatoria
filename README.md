# 🔐 Operação Enigma: A Fuga do Laboratório Quântico
### Jogo Educacional 2D de Ação, Plataforma e Escape Room focado em Análise Combinatória
**Projeto do 1º Ano — Bacharelado em Sistemas de Informação**  
**Disciplina:** Matemática Discreta  
**Autores:** Junior Munhoz & Lucas Henrique  
**Tecnologias:** HTML5 (Canvas 2D), CSS3 (CRT/Terminal) e JavaScript Puro (Vanilla JS) — *Sem frameworks, bibliotecas ou arquivos de imagem/áudio externos*.

---

## 🧭 Sumário
1. [Sobre o Projeto](#-sobre-o-projeto)
2. [História, Cutscenes e As 5 Salas](#-história-cutscenes-e-as-5-salas)
3. [Dinâmicas do Jogo (Exploração, Combate e Enigmas)](#-dinâmicas-do-jogo-exploração-combate-e-enigmas)
4. [Arsenal e Inimigos](#-arsenal-e-inimigos)
5. [Controles e Recursos da Interface](#-controles-e-recursos-da-interface)
6. [Estrutura do Projeto](#-estrutura-do-projeto)
7. [Arquitetura Visual e Técnica](#-arquitetura-visual-e-técnica)
8. [Áudio e Trilha Dinâmica (Web Audio API)](#-áudio-e-trilha-dinâmica-web-audio-api)
9. [Como Jogar e Publicar](#-como-jogar-e-publicar)
10. [Gabarito Completo com as 50 Questões e Resoluções](#-gabarito-completo-com-as-50-questões-e-resoluções)
    - [Fase 1: Princípio Fundamental da Contagem (PFC)](#fase-1--sala-de-triagem-pfc)
    - [Fase 2: Permutação Simples e com Repetição](#fase-2--sala-de-servidores-permutações)
    - [Fase 3: Arranjo Simples](#fase-3--cofre-de-credenciais-arranjo-simples)
    - [Fase 4: Combinação Simples](#fase-4--laboratório-de-criptografia-combinação-simples)
    - [Fase 5: Restrições e Casos Especiais](#fase-5--núcleo-central-restrições-e-casos-especiais)

---

## 🎯 Sobre o Projeto

O **Operação Enigma** é um jogo digital educativo em **2D** que combina **plataforma, combate contra defesas automatizadas e Escape Room** em uma estética retrô de terminal CRT industrial, criado para tornar o aprendizado de **Análise Combinatória** mais prático, dinâmico e envolvente.

Em cada uma das 5 câmaras do laboratório, o jogador precisa explorar o mapa 2D, coletar pistas teóricas em terminais, neutralizar as defesas de segurança com um arsenal progressivo de 4 armas e, com a sala limpa, decifrar códigos combinatórios no terminal da porta pneumática para avançar até a superfície.

### O que o jogo ensina na prática:
- **PFC (Princípio Fundamental da Contagem):** multiplicar as opções de etapas independentes que acontecem em sequência.
- **Permutações:** anagramas, filas e reorganizações de todos os elementos (simples e com repetição).
- **Arranjos:** situações onde a **ordem faz diferença** (cargos, senhas ordenadas, pódios).
- **Combinações:** situações onde a **ordem não importa** (grupos, equipes, duplas, conexões de cabos, diagonais).
- **Problemas com restrições:** elementos que precisam ficar juntos (método do bloco), "pelo menos um" (método do complementar), posições fixas e divisão em casos.

---

## 🧪 História, Cutscenes e As 5 Salas

> *O computador quântico entrou em colapso e o protocolo de contenção selou todas as 5 câmaras do Laboratório Quântico.*  
> *O suprimento de oxigênio dura apenas **30 minutos**. Além de enfrentar drones, sentinelas, torretas, anomalias e o núcleo de defesa, cada porta blindada exige códigos gerados por cálculos de Análise Combinatória.*  
> *Neutralize as defesas de cada setor, acesse os terminais e quebre os 12 códigos antes que o oxigênio ou suas 5 vidas de acesso terminem.*

### Cutscenes de Câmera de Segurança
O jogo conta com transmissões modulares inspiradas em câmeras de segurança corrompidas (`CAM-00` na abertura, `CAM-02` a `CAM-05` nas transições de setor e `CAM-EXT` na evacuação final), com texto em efeito máquina de escrever, portas pneumáticas animadas, relógio corrompido e estática/aberração cromática nas fases de maior tensão. É possível avançar cada fala com `Clique`, `Espaço` ou `Enter`, ou pular a transmissão com `Esc`.

### As 5 Câmaras do Complexo

| Fase | Setor | Tema de Combinatória | Códigos | Defesas da Sala | Arma Liberada |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **1** | **Sala de Triagem** *(Fácil)* | Princípio Fundamental da Contagem (PFC) | **1** | 3 Drones | ⚡ Pulso de energia *(inicial)* |
| **2** | **Sala de Servidores** *(Básico)* | Permutação Simples e com Repetição | **2** | 3 Sentinelas, 1 Saltador, 1 Drone | 💥 Rajada dispersa |
| **3** | **Cofre de Credenciais** *(Intermediário)* | Arranjo Simples | **2** | 3 Guardas, 2 Torretas, 1 Saltador | 💠 Railgun Laser |
| **4** | **Laboratório de Criptografia** *(Avançado)* | Combinação Simples | **3** | 5 Glitches, 2 Saltadores | 💣 Lançador PEM |
| **5** | **Núcleo Central** *(Difícil)* | Restrições e Casos Especiais | **4** | **Chefe do Núcleo**, 2 Drones, 1 Saltador | Arsenal completo (1–4) |

---

## 🕹️ Dinâmicas do Jogo (Exploração, Combate e Enigmas)

### Fluxo de cada Câmara
1. **Exploração 2D e Pistas:** Atravesse blocos sólidos e plataformas finas (subindo por baixo ou descendo com `S`/`↓`). Aproxime-se dos **terminais de pista** espalhados pelo mapa e pressione `E` para ler anotações com fórmulas e dicas teóricas daquela fase.
2. **Combate e Limpeza da Sala:** Enquanto houver inimigos ativos na câmara, a luz de alarme pulsa em vermelho e o terminal ao lado da porta permanece **bloqueado**. Derrote todos os inimigos para deixar a sala **limpa** (luz verde) e liberar o terminal de saída.
3. **Terminal de Códigos (Enigmas Combinatórios):** Com a sala limpa, vá até o console junto à porta e aperte `E`. As questões da fase são apresentadas em sequência até destravar todos os cadeados da sala ($1 + 2 + 2 + 3 + 4 = 12$ acertos no total).
4. **Abertura da Porta e Transição:** Ao concluir o último código da sala, a porta pneumática de duas folhas se abre no cenário com efeitos de luz e partículas, iniciando a cutscene para a próxima câmara.

### Dois Sistemas de Sobrevivência Independentes
- **Integridade do Traje — HP (5 pontos):** Representa a vida em combate. Levar tiros ou encostar em inimigos consome HP (com recuo e breve invulnerabilidade). Se o HP chegar a **0**, o jogador **não perde vidas das questões**: a câmara atual é reiniciada na entrada (preservando as pistas já lidas) com uma penalidade visível de **−30 segundos** no oxigênio.
- **Vidas de Acesso — ❤️ (5 tentativas):** Exclusivas para os desafios de Análise Combinatória. Cada resposta errada desconta 1 vida, exibe a resolução passo a passo para aprendizado e sorteia uma nova questão inédita do mesmo tema (sem perder os acertos já conquistados). Zerar as 5 vidas encerra a partida em **Derrota**.

### Cronômetro de Oxigênio e Banco de Questões
- **Oxigênio (30:00):** Cronômetro regressivo que fica vermelho abaixo de 1 minuto e emite bipes de alerta nos últimos 10 segundos. Pausa automaticamente durante o menu de pausa, transições de sala, cutscenes e quando a aba do navegador perde o foco.
- **Sorteio sem repetição:** O banco possui **50 questões** (10 por fase). As questões sorteadas nunca se repetem na mesma partida e as 4 alternativas são embaralhadas a cada exibição (algoritmo Fisher-Yates).

---

## 🔫 Arsenal e Inimigos

### Arsenal Progressivo (Slots `1`–`4`)
Cada arma possui carregador próprio, cadência e efeito sonoro distinto. Ao esvaziar o carregador, a recarga inicia automaticamente — ou pode ser acionada a qualquer momento com `R`.

| Tecla | Arma | Liberação | Carregador | Recarga | Comportamento |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **`1`** | ⚡ **Pulso de energia** | Fase 1 | 8 | 1,1 s | Disparo rápido em linha reta (dano 1). |
| **`2`** | 💥 **Rajada dispersa** | Fase 2 | 4 | 1,5 s | Dispara 3 estilhaços em leque de curto alcance (dano 1 cada). |
| **`3`** | 💠 **Railgun Laser** | Fase 3 | 4 | 1,9 s | Feixe laser instantâneo que atravessa múltiplos inimigos (dano 2). |
| **`4`** | 💣 **Lançador PEM** | Fase 4 | 3 | 2,2 s | Granada em arco parabólico que explode em área (raio 52 px), causa dano 2 e **paralisa** inimigos por 1,5 s. |

### Os 7 Tipos de Inimigo
- **Drone** (`2 HP`): voa em patrulha horizontal e acelera ao detectar o jogador por perto.
- **Sentinela** (`3 HP`): patrulha o piso e passa a perseguir o jogador ao avistá-lo (respeitando bordas de plataformas).
- **Guarda** (`4 HP`): avança devagar, carrega o canhão com brilho de aviso e dispara em linha reta.
- **Torreta** (`4 HP`): unidade fixa que mira diretamente no jogador e dispara após sinal luminoso.
- **Saltador** (`3 HP`): agacha para sinalizar o ataque e salta sobre o jogador, alcançando inclusive plataformas elevadas.
- **Glitch** (`2 HP`): dispara tiros mirados, fica intangível ao desaparecer e se teletransporta para outros pontos da câmara.
- **Chefe do Núcleo** (`24 HP`): guardião da Fase 5; alterna entre leques de 3 tiros mirados e ondas rasteiras no chão (que exigem salto) e entra em **Fase 2** mais rápida ao atingir metade da vida.

---

## ⌨️ Controles e Recursos da Interface

### Controles
| Ação | Tecla / Comando |
| :--- | :--- |
| Mover | `A` / `D` ou `←` / `→` |
| Pular *(altura variável, coyote time e jump buffer)* | `W`, `↑` ou `Espaço` |
| Descer de plataforma fina | `S` ou `↓` |
| Atirar | `J` ou `Clique esquerdo` no canvas |
| Recarregar arma | `R` |
| Trocar de arma | `1` a `4` |
| Interagir com terminais de pista e terminal da porta | `E` |
| Responder no painel de questões | `A`–`D` ou `1`–`4` (`Enter`/`Espaço` avança · `Esc` fecha) |
| Pausar / Retomar | `Esc` ou `P` |
| Modo Debug *(FPS, hitboxes, spawns; habilita `N` próxima sala e `K` limpar sala)* | `F3` |

### Telas, Modais e Recursos Extras
- **HUD Flutuante Translúcido:** Exibe em tempo real fase, códigos da sala, total de códigos, vidas (❤️), oxigênio, cadeados da porta, integridade (HP), arsenal com barra de recarga, inimigos restantes, pistas lidas e armas liberadas, além de balões contextuais de narrativa.
- **Painel de Controle (Configurações):** Ajuste de volume global (salvo no `localStorage`), botão som/mudo e alternância entre **Efeitos completos** e **Efeitos leves** (que também ativa automaticamente caso o FPS caia abaixo de 40 por mais de 4 segundos).
- **Modo Desenvolvedor (Selecionar Fase):** Acessível no menu principal para iniciar direto em qualquer uma das 5 fases com as armas correspondentes já desbloqueadas.
- **Banco de Questões (Gabarito):** Modal interativo no menu principal com todas as 50 questões expansíveis e suas resoluções passo a passo.
- **Relatório Final e Créditos:** Telas de Vitória e Derrota com estatísticas detalhadas (códigos, erros, tempo de fuga, oxigênio restante, inimigos derrotados, precisão dos tiros e vezes que a integridade zerou) e tela de créditos com rolagem estilo cinema.

---

## 📂 Estrutura do Projeto

```text
analisecombinatoria/
├── index.html                  # Telas (menu CRT, jogo, vitória, derrota, créditos), HUD e modais
├── css/
│   └── style.css               # Visual terminal CRT industrial, cores por fase, HUD e animações
├── js/
│   ├── config.js               # Constantes de fases, física/canvas, combate e tabela das 4 armas
│   ├── audio.js                # Sintetizador Web Audio API (3 trilhas dinâmicas + SFX de combate/UI)
│   ├── game.js                 # Estado da partida, HUD, desafios, cutscenes, pausa e eventos
│   ├── data/
│   │   ├── questions.js        # Banco de dados com as 50 questões, alternativas e resoluções
│   │   ├── rooms.js            # Metadados das 5 salas, pistas teóricas e módulos de desafio
│   │   ├── mapas.js            # Tilemaps ASCII das 5 câmaras (blocos, plataformas, terminais e spawns)
│   │   ├── arte.js             # Sprites em pixel art definidos em matrizes de texto
│   │   └── cutscenes.js        # Roteiro modular das transmissões de câmera (abertura, transições e final)
│   ├── engine/
│   │   ├── loop.js             # Game loop com passo de tempo fixo (60 Hz)
│   │   ├── input.js            # Mapeamento desacoplado de teclado e mouse
│   │   ├── tela.js             # Escala inteira pixelada do canvas (resolução interna 480×270)
│   │   ├── camera.js           # Câmera suave com antecipação de direção e limites do mapa
│   │   ├── corpo.js            # Física base de colisão AABB (blocos sólidos e plataformas finas)
│   │   ├── mapa.js             # Leitor de tilemap, cache de cenário e checagem de linha de visão
│   │   └── mundo.js            # Orquestrador da cena 2D (combate, projéteis, feixes, ondas PEM, partículas e luz)
│   ├── entities/
│   │   ├── jogador.js          # Movimentação, pulo (coyote time/buffer), armas, recarga e animações
│   │   ├── inimigo.js          # IA e renderização dos 7 tipos de inimigo (incluindo Chefe de 2 fases)
│   │   └── projetil.js         # Projéteis do jogador (pulso, rajada, granada PEM) e dos inimigos
│   ├── render/
│   │   ├── pixelart.js         # Conversão de matrizes de texto em sprites recoloridos pela fase
│   │   ├── sprites.js          # Geração e cache de todos os quadros de animação (esquerda/direita/flash)
│   │   ├── cenarios.js         # Tiles texturizados, fundos em parallax por sala e partículas ambientais
│   │   └── iluminacao.js       # Camada de escuridão dinâmica furada por fontes de luz (e modo leve)
│   └── ui/
│       └── gabarito.js         # Montagem automática do modal do Banco de Questões
├── ROTEIRO.md                  # Checklist de etapas do desenvolvimento da versão 2D
├── README.md                   # Documentação completa do projeto e gabarito das 50 questões
├── versao-javascript-legado/   # 1ª versão web (Escape Room point-and-click em JS puro)
└── versao-python/              # Versão simplificada em Python (Tkinter + PyScript)
```

---

## 🛠️ Arquitetura Visual e Técnica

1. **Zero Dependências e Zero Assets Externos:**  
   Todo o jogo roda com **HTML5, CSS3 e JavaScript puro**. Não há arquivos `.png`, `.mp3` ou bibliotecas externas: sprites, blocos, fundos em parallax, partículas e áudio são gerados diretamente por código.
2. **Motor 2D com Passo Fixo (60 FPS):**  
   A simulação física roda com `PASSO_FIXO = 1/60 s` em `js/engine/loop.js`, garantindo movimentação e pulo consistentes em monitores de 60 Hz, 144 Hz ou máquinas mais lentas.
3. **Pixel Art Procedural e Resolução Retrô:**  
   O mundo é renderizado em `480×270` e escalado de forma nítida (`image-rendering: pixelated`). As matrizes de texto em `js/data/arte.js` são compiladas uma única vez por cor de fase (`Sprites.obter(cor)`) e mantidas em cache.
4. **Iluminação Dinâmica, Parallax e Efeito CRT:**  
   Cada sala gera um fundo próprio com rolagem em camadas (parallax), partículas climáticas (poeira, vapor, código caindo, brasas) e escuridão dinâmica recortada pelas luzes do astronauta, disparos, inimigos, terminais e porta. No modo **Efeitos leves**, essas camadas pesadas são substituídas por um escurecimento simples para manter a fluidez em dispositivos mais modestos.
5. **Cores Dinâmicas por Fase:**  
   A variável CSS `--cor-fase` altera automaticamente toda a paleta da interface, dos terminais, das partículas e dos detalhes da armadura conforme o jogador avança da Fase 1 à Fase 5.

---

## 🔊 Áudio e Trilha Dinâmica (Web Audio API)

Todo o áudio é sintetizado em tempo real no navegador via **Web Audio API** (`js/audio.js`), combinando osciladores, filtros passa-baixa/passa-faixa, *pitch sweeps* e ruído branco filtrado:

- **3 Trilhas Synthwave / Cyberpunk Dinâmicas:**
  - **Trilha 1 (Fases 1–2):** Synthwave atmosférico/investigativo (`105 BPM`, Lá menor).
  - **Trilha 2 (Fases 3–4):** Cyberpunk tenso (`124 BPM`, Fá# menor).
  - **Trilha 3 (Fase 5 / Chefe):** Clímax urgente no Núcleo (`138 BPM`, Mi menor).
- **Efeitos Sonoros Procedurais:**
  - Disparos exclusivos para cada arma (Pulso, Rajada, Railgun Laser e Lançador/Explosão PEM), impacto metálico, destruição de inimigos, dano, pulo, aterrissagem, início/fim de recarga e troca de arma.
  - Sons de interface e Escape Room: clique, terminal, portas pneumáticas de cutscene, digitação de log, arpejo de acerto, alarme de erro, bipe dos 10 segundos finais de oxigênio, vitória e derrota.
- **Controles de Áudio:** Slider de volume global persistido no `localStorage` e botão **🔊 Som / 🔇 Mudo** no HUD e nas configurações.

---

## 🚀 Como Jogar e Publicar

Você não precisa instalar Node.js, compiladores nem dependências.

### Jogar no Computador
- **Opção 1 (Mais rápida):** Abra a pasta do projeto e dê dois cliques em `index.html` para jogar direto no Chrome, Edge, Firefox ou Safari.
- **Opção 2 (Servidor local):** Use a extensão **Live Server** no VS Code ou execute no terminal:
  ```bash
  python3 -m http.server 8000
  ```
  Depois acesse `http://localhost:8000`.

### Publicar no GitHub Pages
1. No repositório no GitHub, acesse **Settings** → **Pages**.
2. Em **Branch**, selecione `main` e a pasta `/ (root)`, e clique em **Save**.
3. Aguarde cerca de 1 minuto e acesse o link gerado (ex: `https://<seu-usuario>.github.io/<nome-do-repositorio>/`).

> **Outras versões no repositório:**  
> - `versao-javascript-legado/` — versão web anterior (Escape Room por cliques).  
> - `versao-python/` — versão simplificada em Python com Tkinter (também executável no navegador via PyScript).

---

## 📖 Gabarito Completo com as 50 Questões e Resoluções

Todas as 50 questões foram resolvidas, revisadas e verificadas para garantir precisão matemática.

---

### FASE 1 — SALA DE TRIAGEM (PFC)
*Tema: Princípio Fundamental da Contagem (Multiplicação de opções em etapas)*

#### Questão 101
- **Enunciado:** Na Sala de Triagem, cada crachá de acesso é formado por 1 cor (entre 4 cores disponíveis) e 1 número (entre 5 números disponíveis). Quantos crachás diferentes podem ser gerados?
- **Alternativas:** A) 9 | B) **20** | C) 24 | D) 16
- **Resposta Correta:** **20**
- **Resolução:** São duas etapas independentes: escolher a cor (4 opções) e escolher o número (5 opções). Pelo PFC: $4 \times 5 = 20$ crachás.

#### Questão 102
- **Enunciado:** O terminal pede uma senha de 3 algarismos (0 a 9), sendo permitido repetir algarismos. Quantas senhas diferentes existem?
- **Alternativas:** A) 720 | B) 30 | C) **1.000** | D) 999
- **Resposta Correta:** **1.000**
- **Resolução:** Como pode repetir, cada uma das 3 posições tem 10 opções (0 a 9): $10 \times 10 \times 10 = 1.000$ senhas.

#### Questão 103
- **Enunciado:** Para passar pela descontaminação você precisa vestir um uniforme completo. Há 3 jalecos, 4 calças e 2 pares de botas disponíveis. De quantas maneiras diferentes você pode se vestir?
- **Alternativas:** A) 9 | B) 12 | C) **24** | D) 18
- **Resposta Correta:** **24**
- **Resolução:** Três escolhas em sequência (jaleco, calça e botas): $3 \times 4 \times 2 = 24$ maneiras.

#### Questão 104
- **Enunciado:** Do Corredor A ao Corredor B existem 3 portas; do Corredor B até a Sala C existem 4 dutos de ventilação. De quantas maneiras você pode ir de A até C passando por B?
- **Alternativas:** A) 7 | B) **12** | C) 14 | D) 64
- **Resposta Correta:** **12**
- **Resolução:** Etapa 1 ($A \to B$): 3 opções. Etapa 2 ($B \to C$): 4 opções. Como as etapas acontecem uma após a outra, multiplicamos: $3 \times 4 = 12$ caminhos.

#### Questão 105
- **Enunciado:** O código de uma amostra biológica é formado por 2 letras (do alfabeto de 26 letras, podendo repetir) seguidas de 1 algarismo (0 a 9). Quantos códigos distintos existem?
- **Alternativas:** A) 650 | B) **6.760** | C) 6.500 | D) 676
- **Resposta Correta:** **6.760**
- **Resolução:** 1ª letra: 26 opções; 2ª letra: 26 opções; algarismo: 10 opções. Pelo PFC: $26 \times 26 \times 10 = 6.760$ códigos.

#### Questão 106
- **Enunciado:** Um sensor transmite mensagens de 8 bits, em que cada bit pode ser 0 ou 1. Quantas mensagens diferentes podem ser transmitidas?
- **Alternativas:** A) 16 | B) 64 | C) 128 | D) **256**
- **Resposta Correta:** **256**
- **Resolução:** Cada bit tem 2 possibilidades (0 ou 1): $2^8 = 256$ mensagens.

#### Questão 107
- **Enunciado:** O teclado da porta exige uma senha de 4 algarismos (0 a 9) SEM repetir algarismos. Quantas senhas são possíveis?
- **Alternativas:** A) **5.040** | B) 10.000 | C) 210 | D) 40
- **Resposta Correta:** **5.040**
- **Resolução:** Sem repetição, cada posição tem uma opção a menos: $10 \times 9 \times 8 \times 7 = 5.040$ senhas.

#### Questão 108
- **Enunciado:** Usando apenas os algarismos 1, 2, 3, 4 e 5, quantos números de 3 algarismos DISTINTOS podem ser formados?
- **Alternativas:** A) 125 | B) 15 | C) 10 | D) **60**
- **Resposta Correta:** **60**
- **Resolução:** Centena: 5 opções; dezena: 4 opções; unidade: 3 opções. Total: $5 \times 4 \times 3 = 60$ números.

#### Questão 109
- **Enunciado:** O sistema de triagem numera os pacientes apenas com números PARES de 3 algarismos (de 100 a 999). Quantos números estão disponíveis?
- **Alternativas:** A) 500 | B) **450** | C) 900 | D) 405
- **Resposta Correta:** **450**
- **Resolução:** Centena: 9 opções (1 a 9, pois não começa em 0); dezena: 10 opções (0 a 9); unidade: 5 opções pares (0, 2, 4, 6, 8). Total: $9 \times 10 \times 5 = 450$ números.

#### Questão 110
- **Enunciado:** Para gerar uma chave aleatória, o computador lança uma moeda 3 vezes e, depois, um dado de 6 faces 1 vez. Quantas sequências de resultados são possíveis?
- **Alternativas:** A) 12 | B) 24 | C) 36 | D) **48**
- **Resposta Correta:** **48**
- **Resolução:** Moeda: $2 \times 2 \times 2 = 8$ opções. Dado: 6 opções. Total: $8 \times 6 = 48$ sequências.

---

### FASE 2 — SALA DE SERVIDORES (PERMUTAÇÕES)
*Tema: Permutação Simples ($n!$) e com Repetição ($\frac{n!}{a! \cdot b! \dots}$)*

#### Questão 201
- **Enunciado:** Quantos anagramas (reorganizações de todas as letras) podem ser formados com a palavra CHAVE?
- **Alternativas:** A) 24 | B) 25 | C) **120** | D) 60
- **Resposta Correta:** **120**
- **Resolução:** CHAVE tem 5 letras distintas: $P_5 = 5! = 5 \times 4 \times 3 \times 2 \times 1 = 120$ anagramas.

#### Questão 202
- **Enunciado:** Quantos anagramas podem ser formados com a palavra CODIGO?
- **Alternativas:** A) 720 | B) **360** | C) 180 | D) 120
- **Resposta Correta:** **360**
- **Resolução:** CODIGO tem 6 letras, com a letra O repetida 2 vezes: $\frac{6!}{2!} = \frac{720}{2} = 360$ anagramas.

#### Questão 203
- **Enunciado:** Seis servidores diferentes devem ser instalados em um rack com exatamente 6 posições. De quantas maneiras os servidores podem ser organizados?
- **Alternativas:** A) 36 | B) **720** | C) 120 | D) 46.656
- **Resposta Correta:** **720**
- **Resolução:** Mudar a ordem de 6 objetos distintos: $6! = 720$ maneiras.

#### Questão 204
- **Enunciado:** Quantos anagramas podem ser formados com a palavra BANANA?
- **Alternativas:** A) 720 | B) 120 | C) 36 | D) **60**
- **Resposta Correta:** **60**
- **Resolução:** BANANA tem 6 letras: A aparece 3 vezes e N aparece 2 vezes. $\frac{6!}{3! \times 2!} = \frac{720}{6 \times 2} = \frac{720}{12} = 60$ anagramas.

#### Questão 205
- **Enunciado:** O nome do servidor principal é ALGORITMO. Quantos anagramas podem ser formados com essa palavra?
- **Alternativas:** A) 40.320 | B) **181.440** | C) 90.720 | D) 362.880
- **Resposta Correta:** **181.440**
- **Resolução:** ALGORITMO tem 9 letras e apenas a letra O se repete (2 vezes): $\frac{9!}{2!} = \frac{362.880}{2} = 181.440$ anagramas.

#### Questão 206
- **Enunciado:** Quantos anagramas podem ser formados com a palavra MATEMATICA?
- **Alternativas:** A) **151.200** | B) 75.600 | C) 302.400 | D) 3.628.800
- **Resposta Correta:** **151.200**
- **Resolução:** MATEMATICA tem 10 letras: A (3 vezes), M (2 vezes) e T (2 vezes). $\frac{10!}{3! \times 2! \times 2!} = \frac{3.628.800}{6 \times 2 \times 2} = 151.200$ anagramas.

#### Questão 207
- **Enunciado:** Quantos anagramas da palavra DADOS começam com a letra D?
- **Alternativas:** A) 12 | B) 60 | C) **24** | D) 120
- **Resposta Correta:** **24**
- **Resolução:** Fixamos uma letra D na primeira posição. Sobram as letras A, D, O, S (4 letras distintas): $4! = 24$ anagramas.

#### Questão 208
- **Enunciado:** Um pacote de dados tem 7 bits, sendo exatamente 4 zeros e 3 uns. Quantas sequências diferentes existem?
- **Alternativas:** A) 128 | B) 21 | C) 5.040 | D) **35**
- **Resposta Correta:** **35**
- **Resolução:** Permutação com repetição de 7 símbolos: $\frac{7!}{4! \times 3!} = \frac{5.040}{24 \times 6} = 35$ sequências.

#### Questão 209
- **Enunciado:** Cinco cientistas vão se sentar em fila diante dos monitores. Ana e Beto precisam ficar JUNTOS (lado a lado). De quantas maneiras a fila pode ser formada?
- **Alternativas:** A) **48** | B) 120 | C) 24 | D) 96
- **Resposta Correta:** **48**
- **Resolução:** Juntamos Ana e Beto como um único bloco. Agora temos 4 elementos (o bloco + 3 pessoas): $4! = 24$. Dentro do bloco, Ana e Beto podem trocar de lugar entre si ($2! = 2$). Total: $24 \times 2 = 48$ maneiras.

#### Questão 210
- **Enunciado:** Quantos anagramas podem ser formados com a palavra REDE?
- **Alternativas:** A) 24 | B) 6 | C) **12** | D) 8
- **Resposta Correta:** **12**
- **Resolução:** REDE tem 4 letras e a letra E aparece 2 vezes: $\frac{4!}{2!} = \frac{24}{2} = 12$ anagramas.

---

### FASE 3 — COFRE DE CREDENCIAIS (ARRANJO SIMPLES)
*Tema: Arranjo Simples (A ORDEM dos elementos faz diferença)*  
*Fórmula:* $A(n, p) = \frac{n!}{(n - p)!}$

#### Questão 301
- **Enunciado:** Dos 8 técnicos presos no complexo, serão escolhidos um Líder, um Vice-líder e um Operador de Rádio (cargos diferentes). De quantas maneiras isso pode ser feito?
- **Alternativas:** A) 56 | B) **336** | C) 24 | D) 512
- **Resposta Correta:** **336**
- **Resolução:** Como os cargos são diferentes, a ordem importa (é Arranjo): $A(8, 3) = 8 \times 7 \times 6 = 336$ maneiras.

#### Questão 302
- **Enunciado:** O cofre usa uma senha de 4 LETRAS DISTINTAS escolhidas entre as 26 letras do alfabeto. Quantas senhas são possíveis?
- **Alternativas:** A) 456.976 | B) 14.950 | C) **358.800** | D) 104
- **Resposta Correta:** **358.800**
- **Resolução:** Em senhas a ordem importa: $A(26, 4) = 26 \times 25 \times 24 \times 23 = 358.800$ senhas.

#### Questão 303
- **Enunciado:** Dez robôs de segurança disputam uma corrida de teste. De quantas formas distintas pode ser formado o pódio (1º, 2º e 3º lugares)?
- **Alternativas:** A) **720** | B) 120 | C) 1.000 | D) 30
- **Resposta Correta:** **720**
- **Resolução:** No pódio as colocações são distintas: $A(10, 3) = 10 \times 9 \times 8 = 720$ pódios.

#### Questão 304
- **Enunciado:** O cofre principal usa uma senha de 5 algarismos DISTINTOS (0 a 9). Quantas senhas são possíveis?
- **Alternativas:** A) 252 | B) 100.000 | C) 15.120 | D) **30.240**
- **Resposta Correta:** **30.240**
- **Resolução:** $A(10, 5) = 10 \times 9 \times 8 \times 7 \times 6 = 30.240$ senhas.

#### Questão 305
- **Enunciado:** Usando os algarismos de 1 a 9, quantos números de 3 algarismos DISTINTOS podem ser formados?
- **Alternativas:** A) 84 | B) **504** | C) 729 | D) 336
- **Resposta Correta:** **504**
- **Resolução:** A posição dos números muda o resultado ($123 \neq 321$): $A(9, 3) = 9 \times 8 \times 7 = 504$ números.

#### Questão 306
- **Enunciado:** Três credenciais diferentes (Admin, Root e Guest) serão entregues a 3 dos 7 analistas do laboratório, e cada analista recebe no máximo uma. De quantas maneiras a distribuição pode ser feita?
- **Alternativas:** A) 35 | B) 21 | C) 343 | D) **210**
- **Resposta Correta:** **210**
- **Resolução:** As credenciais dão poderes diferentes: $A(7, 3) = 7 \times 6 \times 5 = 210$ maneiras.

#### Questão 307
- **Enunciado:** Há 6 chaves diferentes e 4 fechaduras distintas no cofre. Cada fechadura recebe exatamente uma chave, sem repetir chaves. De quantas maneiras as chaves podem ser posicionadas?
- **Alternativas:** A) 15 | B) 720 | C) **360** | D) 1.296
- **Resposta Correta:** **360**
- **Resolução:** As fechaduras são diferentes: $A(6, 4) = 6 \times 5 \times 4 \times 3 = 360$ maneiras.

#### Questão 308
- **Enunciado:** O log do cofre indica que o número de arranjos de n senhas tomadas 2 a 2 é 56, ou seja, A(n,2) = 56. Qual é o valor de n?
- **Alternativas:** A) 7 | B) 14 | C) **8** | D) 28
- **Resposta Correta:** **8**
- **Resolução:** $A(n, 2) = n \times (n - 1) = 56$. Dois números inteiros consecutivos multiplicados que dão 56 são $8 \times 7$. Logo, $n = 8$.

#### Questão 309
- **Enunciado:** Cada login do cofre tem 2 letras distintas (de 26) seguidas de 3 algarismos distintos (de 0 a 9). Quantos logins diferentes existem?
- **Alternativas:** A) **468.000** | B) 676.000 | C) 1.370 | D) 234.000
- **Resposta Correta:** **468.000**
- **Resolução:** Letras: $26 \times 25 = 650$. Algarismos: $10 \times 9 \times 8 = 720$. Pelo PFC: $650 \times 720 = 468.000$ logins.

#### Questão 310
- **Enunciado:** Com os algarismos 0, 1, 2, 3, 4 e 5, quantos números de 4 algarismos DISTINTOS podem ser formados?
- **Alternativas:** A) 360 | B) 240 | C) 1.296 | D) **300**
- **Resposta Correta:** **300**
- **Resolução:** O primeiro dígito (milhar) não pode ser zero (5 opções). Para o segundo, sobram 5 opções (pois o zero agora pode entrar). Para o terceiro, 4 opções. Para o quarto, 3 opções. Total: $5 \times 5 \times 4 \times 3 = 300$ números.

---

### FASE 4 — LABORATÓRIO DE CRIPTOGRAFIA (COMBINAÇÃO SIMPLES)
*Tema: Combinação Simples (A ORDEM dos elementos NÃO importa)*  
*Fórmula:* $C(n, p) = \frac{n!}{p! \cdot (n - p)!}$

#### Questão 401
- **Enunciado:** Para operar a Máquina Enigma é preciso formar uma equipe de 3 técnicos dentre 8 disponíveis (sem cargos: todos têm a mesma função). Quantas equipes são possíveis?
- **Alternativas:** A) 336 | B) 24 | C) **56** | D) 512
- **Resposta Correta:** **56**
- **Resolução:** A equipe $\{A, B, C\}$ é exatamente a mesma que $\{C, B, A\}$ (a ordem não importa): $C(8, 3) = \frac{8 \times 7 \times 6}{3 \times 2 \times 1} = \frac{336}{6} = 56$ equipes.

#### Questão 402
- **Enunciado:** Dez cientistas se encontram no laboratório e cada um aperta a mão de todos os outros uma única vez. Quantos apertos de mão ocorrem?
- **Alternativas:** A) **45** | B) 90 | C) 100 | D) 20
- **Resposta Correta:** **45**
- **Resolução:** Cada aperto de mão envolve uma dupla de pessoas, e o aperto entre A e B é o mesmo que entre B e A: $C(10, 2) = \frac{10 \times 9}{2} = 45$ apertos de mão.

#### Questão 403
- **Enunciado:** O protocolo exige escolher 6 chaves criptográficas de um conjunto de 10 (a ordem de escolha não importa). Quantas seleções são possíveis?
- **Alternativas:** A) 60 | B) 5.040 | C) 151.200 | D) **210**
- **Resposta Correta:** **210**
- **Resolução:** Escolher 6 entre 10 é o mesmo que deixar 4 de fora: $C(10, 6) = C(10, 4) = \frac{10 \times 9 \times 8 \times 7}{4 \times 3 \times 2 \times 1} = 210$ seleções.

#### Questão 404
- **Enunciado:** Sete terminais precisam ser interligados. Cada cabo conecta exatamente 2 terminais e cada par de terminais recebe um único cabo. Quantos cabos são necessários para ligar todos os pares?
- **Alternativas:** A) 14 | B) 42 | C) **21** | D) 49
- **Resposta Correta:** **21**
- **Resolução:** Cada cabo liga um par de terminais e a ordem não importa: $C(7, 2) = \frac{7 \times 6}{2} = 21$ cabos.

#### Questão 405
- **Enunciado:** Sobre uma placa existem 9 sensores, sem que 3 deles estejam alinhados. Quantos triângulos podem ser formados com vértices nesses sensores?
- **Alternativas:** A) **84** | B) 27 | C) 504 | D) 36
- **Resposta Correta:** **84**
- **Resolução:** Um triângulo é formado por qualquer grupo de 3 pontos: $C(9, 3) = \frac{9 \times 8 \times 7}{3 \times 2 \times 1} = 84$ triângulos.

#### Questão 406
- **Enunciado:** Uma força-tarefa terá 2 engenheiros e 3 químicos. Há 5 engenheiros e 6 químicos disponíveis. Quantas forças-tarefa diferentes podem ser formadas?
- **Alternativas:** A) 30 | B) **200** | C) 462 | D) 120
- **Resposta Correta:** **200**
- **Resolução:** Engenheiros: $C(5, 2) = \frac{5 \times 4}{2} = 10$. Químicos: $C(6, 3) = \frac{6 \times 5 \times 4}{6} = 20$. Pelo PFC: $10 \times 20 = 200$ forças-tarefa.

#### Questão 407
- **Enunciado:** A fechadura do laboratório tem o formato de um polígono regular de 10 lados. Quantas diagonais esse polígono possui?
- **Alternativas:** A) 45 | B) 20 | C) 70 | D) **35**
- **Resposta Correta:** **35**
- **Resolução:** Total de segmentos entre dois vértices: $C(10, 2) = 45$. Subtraindo os 10 lados que não são diagonais: $45 - 10 = 35$ diagonais.

#### Questão 408
- **Enunciado:** O sistema precisa escolher 4 algoritmos de criptografia, dentre 12 disponíveis, para um teste conjunto (a ordem não importa). Quantas escolhas são possíveis?
- **Alternativas:** A) 11.880 | B) 48 | C) 220 | D) **495**
- **Resposta Correta:** **495**
- **Resolução:** $C(12, 4) = \frac{12 \times 11 \times 10 \times 9}{4 \times 3 \times 2 \times 1} = 495$ escolhas.

#### Questão 409
- **Enunciado:** O painel mostra a equação C(n,2) = 28. Qual é o valor de n?
- **Alternativas:** A) **8** | B) 7 | C) 14 | D) 56
- **Resposta Correta:** **8**
- **Resolução:** $C(n, 2) = \frac{n \times (n - 1)}{2} = 28 \implies n \times (n - 1) = 56$. Como $8 \times 7 = 56$, temos $n = 8$.

#### Questão 410
- **Enunciado:** Será formado um grupo de 5 pesquisadores escolhidos entre 7, mas a Dra. Lia, chefe do laboratório, obrigatoriamente faz parte do grupo. Quantos grupos são possíveis?
- **Alternativas:** A) 21 | B) **15** | C) 6 | D) 35
- **Resposta Correta:** **15**
- **Resolução:** A Dra. Lia já tem vaga garantida. Sobram 4 vagas para escolher entre os 6 pesquisadores restantes: $C(6, 4) = C(6, 2) = \frac{6 \times 5}{2} = 15$ grupos.

---

### FASE 5 — NÚCLEO CENTRAL (RESTRIÇÕES E CASOS ESPECIAIS)
*Tema: Problemas com Restrições, Divisão em Casos e Método do Complementar*

#### Questão 501
- **Enunciado:** Quantos anagramas da palavra ENIGMA começam por VOGAL e terminam por CONSOANTE?
- **Alternativas:** A) 720 | B) 144 | C) **216** | D) 432
- **Resposta Correta:** **216**
- **Resolução:** ENIGMA tem 3 vogais (E, I, A) e 3 consoantes (N, G, M).  
  - 1ª letra (vogal): 3 opções.  
  - Última letra (consoante): 3 opções.  
  - As 4 letras do meio permutam livremente: $4! = 24$.  
  Total: $3 \times 24 \times 3 = 216$ anagramas.

#### Questão 502
- **Enunciado:** Uma equipe de 4 pessoas para desligar o reator será formada a partir de 6 físicos e 5 programadoras. A equipe deve ter PELO MENOS uma programadora. Quantas equipes são possíveis?
- **Alternativas:** A) 330 | B) **315** | C) 150 | D) 300
- **Resposta Correta:** **315**
- **Resolução:** Usamos o método do complementar: Total de equipes menos equipes só com físicos.  
  - Total geral de equipes com 4 pessoas de 11: $C(11, 4) = 330$.  
  - Equipes formadas apenas por físicos: $C(6, 4) = 15$.  
  - Equipes com ao menos uma programadora: $330 - 15 = 315$ equipes.

#### Questão 503
- **Enunciado:** Sete agentes devem passar em fila pelo scanner. Os agentes X e Y são rivais e NÃO podem ficar lado a lado. Quantas filas são possíveis?
- **Alternativas:** A) 1.440 | B) 5.040 | C) **3.600** | D) 4.320
- **Resposta Correta:** **3.600**
- **Resolução:**  
  - Total de filas com 7 pessoas: $7! = 5.040$.  
  - Filas com X e Y juntos (formando um bloco): $6! \times 2! = 720 \times 2 = 1.440$.  
  - Filas onde X e Y NÃO estão juntos: $5.040 - 1.440 = 3.600$ filas.

#### Questão 504
- **Enunciado:** A senha do núcleo tem 2 letras distintas (de 26) seguidas de 2 algarismos distintos, sendo que o ÚLTIMO algarismo deve ser ÍMPAR. Quantas senhas são possíveis?
- **Alternativas:** A) 32.500 | B) **29.250** | C) 58.500 | D) 23.400
- **Resposta Correta:** **29.250**
- **Resolução:**  
  - Letras: $26 \times 25 = 650$.  
  - Algarismos (começando pela restrição do último algarismo):  
    - Último algarismo (ímpar: 1, 3, 5, 7, 9): 5 opções.  
    - Penúltimo algarismo (qualquer um dos 10, exceto o já usado): 9 opções.  
    - Total para os algarismos: $9 \times 5 = 45$.  
  Total geral: $650 \times 45 = 29.250$ senhas.

#### Questão 505
- **Enunciado:** Uma comissão terá 3 engenheiros (escolhidos entre 7) e 2 programadores (escolhidos entre 5). Porém, o engenheiro Rui se recusa a trabalhar com a programadora Sara. Quantas comissões são possíveis?
- **Alternativas:** A) 350 | B) 60 | C) 310 | D) **290**
- **Resposta Correta:** **290**
- **Resolução:**  
  - Total de comissões sem restrição: $C(7, 3) \times C(5, 2) = 35 \times 10 = 350$.  
  - Comissões proibidas (com Rui e Sara juntos):  
    - Mais 2 engenheiros entre os 6 restantes: $C(6, 2) = 15$.  
    - Mais 1 programador entre os 4 restantes: $C(4, 1) = 4$.  
    - Reuniões proibidas: $15 \times 4 = 60$.  
  - Comissões permitidas: $350 - 60 = 290$.

#### Questão 506
- **Enunciado:** Quantos números PARES de 4 algarismos DISTINTOS podem ser formados com os algarismos de 0 a 9?
- **Alternativas:** A) 2.520 | B) **2.296** | C) 1.792 | D) 504
- **Resposta Correta:** **2.296**
- **Resolução:** Separamos em 2 casos por causa do zero:  
  - **Caso 1 — Termina em 0:** milhar tem 9 opções, centena tem 8, dezena tem 7 $\implies 9 \times 8 \times 7 = 504$.  
  - **Caso 2 — Termina em 2, 4, 6 ou 8 (4 opções):** milhar não pode ser 0 nem o número final (8 opções); centena tem 8 opções; dezena tem 7 $\implies 4 \times 8 \times 8 \times 7 = 1.792$.  
  Total: $504 + 1.792 = 2.296$ números pares.

#### Questão 507
- **Enunciado:** Quantos anagramas da palavra QUANTICO apresentam todas as VOGAIS JUNTAS (em qualquer ordem)?
- **Alternativas:** A) **2.880** | B) 40.320 | C) 576 | D) 120
- **Resposta Correta:** **2.880**
- **Resolução:** QUANTICO tem 4 vogais (U, A, I, O) e 4 consoantes (Q, N, T, C).  
  - Juntamos as 4 vogais em 1 bloco: bloco + 4 consoantes = 5 elementos $\implies 5! = 120$.  
  - As 4 vogais trocam de lugar dentro do bloco: $4! = 24$.  
  Total: $120 \times 24 = 2.880$ anagramas.

#### Questão 508
- **Enunciado:** De 10 hackers, será montada uma equipe de 4 pessoas e, dentro dela, será escolhido um líder. De quantas formas isso pode ser feito?
- **Alternativas:** A) 210 | B) **840** | C) 5.040 | D) 420
- **Resposta Correta:** **840**
- **Resolução:**  
  1ª etapa: Escolher o grupo de 4 pessoas entre 10: $C(10, 4) = 210$.  
  2ª etapa: Escolher 1 líder entre os 4 membros: 4 opções.  
  Pelo PFC: $210 \times 4 = 840$ formas.

#### Questão 509
- **Enunciado:** Um robô anda em uma grade de dutos, partindo do ponto (0,0) até a saída em (4,3), movendo-se 1 unidade por vez apenas para a DIREITA ou para CIMA. Ele deve OBRIGATORIAMENTE passar pelo ponto de recarga (2,1). Quantos caminhos são possíveis?
- **Alternativas:** A) 35 | B) 9 | C) 24 | D) **18**
- **Resposta Correta:** **18**
- **Resolução:**  
  - Trecho 1 de $(0,0)$ até $(2,1)$: 2 passos para a direita e 1 para cima: $\frac{3!}{2! \times 1!} = 3$.  
  - Trecho 2 de $(2,1)$ até $(4,3)$: 2 passos para a direita e 2 para cima: $\frac{4!}{2! \times 2!} = 6$.  
  Total: $3 \times 6 = 18$ caminhos.

#### Questão 510
- **Enunciado:** O código final da saída tem 5 algarismos (0 a 9) e possui PELO MENOS UM algarismo repetido. Quantos códigos satisfazem essa condição?
- **Alternativas:** A) 30.240 | B) 100.000 | C) **69.760** | D) 70.000
- **Resposta Correta:** **69.760**
- **Resolução:** Método do complementar: Total geral de códigos menos códigos onde todos os algarismos são diferentes.  
  - Total geral de 5 dígitos: $10^5 = 100.000$.  
  - Códigos com todos os dígitos distintos: $10 \times 9 \times 8 \times 7 \times 6 = 30.240$.  
  - Códigos com pelo menos uma repetição: $100.000 - 30.240 = 69.760$ códigos.

---

**Projeto desenvolvido para a disciplina de Matemática Discreta — 1º ano de Sistemas de Informação.**
