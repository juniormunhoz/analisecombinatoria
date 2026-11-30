/* =========================================================
   11. BANCO DE QUESTÕES (GABARITO DO PROJETO)
   ========================================================= */
function montarGabarito() {
  let html = '';

  for (let fase = 1; fase <= TOTAL_FASES; fase++) {
    const sala = SALAS[fase - 1];
    const questoesDaFase = QUESTOES.filter(function (q) {
      return q.fase === fase;
    });

    html += '<section class="gabarito-fase fase-' + fase + '">';
    html += '<h3>Fase ' + fase + ' — ' + sala.nome + ' (' + sala.tema + ') • ' + questoesDaFase.length + ' questões</h3>';

    questoesDaFase.forEach(function (q) {
      let alternativas = '';
      q.alternativas.forEach(function (alt) {
        const classe = (alt === q.respostaCorreta) ? ' class="gabarito-correta"' : '';
        alternativas += '<li' + classe + '>' + alt + '</li>';
      });

      html +=
        '<details class="gabarito-questao">' +
          '<summary><strong>#' + q.id + '</strong> ' + q.enunciado + '</summary>' +
          '<p><em>Tema:</em> ' + q.tema + '</p>' +
          '<ol type="A">' + alternativas + '</ol>' +
          '<p class="gabarito-resposta">✅ Resposta correta: ' + q.respostaCorreta + '</p>' +
          '<p class="resolucao">📐 ' + q.resolucao + '</p>' +
        '</details>';
    });

    html += '</section>';
  }

  document.getElementById('gabarito-conteudo').innerHTML = html;
}

function alternarGabarito() {
  const itens = document.querySelectorAll('.gabarito-questao');
  const algumFechado = Array.from(itens).some(function (item) {
    return !item.open;
  });
  itens.forEach(function (item) {
    item.open = algumFechado;
  });
}
