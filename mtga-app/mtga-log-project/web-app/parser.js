const fs = require('fs');

function parsePlayerLog(logPath) {
  try {
    const content = fs.readFileSync(logPath, 'utf-8');
    
    // Exemplo de parsing básico
    const lines = content.split('\n');
    const matches = [];
    
    lines.forEach((line, index) => {
      // Procura por linhas que indicam fim de partida
      if (line.includes('MatchResult') || line.includes('Connection.Disconnected')) {
        // Extrai informações básicas (adaptar conforme necessário)
        const match = {
          result: line.includes('Won') ? 'Vitória' : 'Derrota',
          reason: 'Concedido',
          timestamp: new Date().toISOString(),
          format: 'Standard'
        };
        matches.push(match);
      }
    });
    
    const wins = matches.filter(m => m.result === 'Vitória').length;
    const losses = matches.filter(m => m.result === 'Derrota').length;
    const total = matches.length;
    const winrate = total > 0 ? Math.round((wins / total) * 100) : 0;
    
    return {
      totalMatches: total,
      wins: wins,
      losses: losses,
      winrate: winrate + '%',
      matches: matches.slice(-20).reverse() // Últimas 20 partidas
    };
    
  } catch (error) {
    console.error('Erro ao parsear log:', error);
    return {
      totalMatches: 0,
      wins: 0,
      losses: 0,
      winrate: '0%',
      matches: [],
      error: error.message
    };
  }
}

module.exports = { parsePlayerLog };
