const express = require('express');
const path = require('path');
const { parsePlayerLog } = require('./parser');
const { findPlayerLog } = require('./logPath');

const app = express();
const PORT = 3000;

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Rota para parse do log
app.get('/parse', (req, res) => {
  try {
    const logPath = findPlayerLog();
    
    if (!logPath) {
      return res.status(404).json({ 
        error: 'Player.log não encontrado',
        message: 'Certifique-se de que o MTGA está aberto e gerando logs'
      });
    }

    const parsedData = parsePlayerLog(logPath);
    res.json(parsedData);
    
  } catch (error) {
    console.error('Erro ao processar log:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    });
  }
});

// Rota principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🌐 Servidor web rodando na porta ${PORT}`);
  console.log(`📊 Acesse: http://localhost:${PORT}`);
});
