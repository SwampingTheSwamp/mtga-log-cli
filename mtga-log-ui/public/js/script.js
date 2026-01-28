// Espera o DOM carregar completamente
document.addEventListener('DOMContentLoaded', function() {
  // Configura o botão principal
  const analyzeBtn = document.getElementById('analyze-btn');
  analyzeBtn.addEventListener('click', lerLog);
});

async function lerLog() {
  const analyzeBtn = document.getElementById('analyze-btn');
  const originalText = analyzeBtn.textContent;
  
  try {
    // Mostra estado de carregamento
    analyzeBtn.innerHTML = 'ANALISANDO... <span class="loading"></span>';
    analyzeBtn.disabled = true;
    
    const res = await fetch('/parse');
    
    if (!res.ok) {
      throw new Error(`Erro HTTP: ${res.status}`);
    }
    
    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    // Mostra a seção de resultados
    const resultsSection = document.getElementById('results-section');
    resultsSection.classList.remove('hidden');

    // Atualiza resumo
    document.getElementById('partidas').textContent = `Partidas: ${data.totalMatches}`;
    document.getElementById('vd').textContent = `Vitórias: ${data.wins} | Derrotas: ${data.losses}`;
    document.getElementById('winrate').textContent = `Winrate: ${data.winrate}%`;

    // Limpa o histórico atual
    const historico = document.getElementById('historico');
    historico.innerHTML = '';

    // Cria cartões para cada partida
    if (data.matches && data.matches.length > 0) {
      data.matches.forEach((match, index) => {
        criarCartaoPartida(match, index);
      });
    } else {
      historico.innerHTML = `
        <div style="text-align: center; padding: 40px; color: white; background: rgba(0,0,0,0.2); border-radius: 10px;">
          <h3>Nenhuma partida encontrada no log</h3>
          <p>Verifique se o MTGA está gerando logs corretamente.</p>
        </div>
      `;
    }

  } catch (error) {
    console.error('Erro ao ler log:', error);
    alert(`Erro ao processar o log: ${error.message}`);
  } finally {
    // Restaura o botão
    analyzeBtn.textContent = originalText;
    analyzeBtn.disabled = false;
  }
}

function criarCartaoPartida(match, index) {
  const historico = document.getElementById('historico');
  
  const matchCard = document.createElement('div');
  matchCard.className = 'match-card';
  
  // Determina a classe do resultado
  const resultClass = match.result && match.result.toLowerCase().includes('vitória') ? 'victory' : 'defeat';
  
  // Formata a data (usando data atual se não houver no match)
  let matchDate = '-';
  if (match.date) {
    matchDate = new Date(match.date).toLocaleString('pt-BR');
  } else if (match.timestamp) {
    matchDate = new Date(match.timestamp).toLocaleString('pt-BR');
  }
  
  // Extrai o formato (ajuste conforme sua estrutura de dados)
  let matchFormat = 'Desconhecido';

if (match.format) {
  matchFormat = match.format;
} else if (match.gameType) {
  matchFormat = match.gameType;
}
  
  matchCard.innerHTML = `
  <div class="match-format">${matchFormat}</div>
  <div class="match-result ${resultClass}">
    ${match.result || 'N/A'}
  </div>
  <div class="match-hand">
    ${match.keptHandSize ? match.keptHandSize : '-'}
  </div>
  <div class="match-date">${matchDate}</div>
  <div class="match-actions">
    <button class="action-btn analyze-btn" onclick="analisarPartida(${index})">
      REPLAY
    </button>
  </div>
`;

  
  historico.appendChild(matchCard);
}

// Funções para os botões dos cartões
function verDeck(index) {
  alert(`Visualizando deck da partida ${index + 1}`);
  // Implemente a lógica para mostrar o deck
  // Exemplo: window.open(`/deck/${index}`, '_blank');
}

function analisarPartida(index) {
  alert(`Analisando partida ${index + 1}`);
  // Implemente a lógica de análise detalhada
  // Exemplo: window.open(`/analyze/${index}`, '_blank');
}

// Função para teste rápido (remove depois)
function simularDadosTeste() {
  const dadosTeste = {
    totalMatches: 5,
    wins: 3,
    losses: 2,
    winrate: "60",
    matches: [
      { result: "Vitória", reason: "Concedido", format: "Standard" },
      { result: "Derrota", reason: "Concedido", format: "Historic" },
      { result: "Vitória", reason: "Concedido", format: "Standard" },
      { result: "Vitória", reason: "Concedido", format: "Brawl" },
      { result: "Derrota", reason: "Concedido", format: "Standard" }
    ]
  };
  
  // Mostra a seção de resultados
  document.getElementById('results-section').classList.remove('hidden');
  
  // Atualiza resumo
  document.getElementById('partidas').textContent = `Partidas: ${dadosTeste.totalMatches}`;
  document.getElementById('vd').textContent = `Vitórias: ${dadosTeste.wins} | Derrotas: ${dadosTeste.losses}`;
  document.getElementById('winrate').textContent = `Winrate: ${dadosTeste.winrate}%`;
  
  // Limpa e preenche histórico
  const historico = document.getElementById('historico');
  historico.innerHTML = '';
  
  dadosTeste.matches.forEach((match, index) => {
    criarCartaoPartida(match, index);
  });
}

// Para testes rápidos, você pode descomentar a linha abaixo:
// document.addEventListener('DOMContentLoaded', simularDadosTeste);