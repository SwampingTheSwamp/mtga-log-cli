const fs = require('fs');
const path = require('path');
const os = require('os');

function findPlayerLog() {
  const platform = os.platform();
  let logPath = '';
  
  if (platform === 'win32') {
    // Windows
    const appData = process.env.APPDATA || '';
    logPath = path.join(appData, '..', 'LocalLow', 'Wizards Of The Coast', 'MTGA', 'Player.log');
  } else if (platform === 'darwin') {
    // macOS
    logPath = path.join(os.homedir(), 'Library', 'Logs', 'Wizards Of The Coast', 'MTGA', 'Player.log');
  } else if (platform === 'linux') {
    // Linux
    logPath = path.join(os.homedir(), '.config', 'unity3d', 'Wizards Of The Coast', 'MTGA', 'Player.log');
  }
  
  console.log('Procurando log em:', logPath);
  
  if (fs.existsSync(logPath)) {
    console.log('Log encontrado:', logPath);
    return logPath;
  }
  
  console.log('Log não encontrado no caminho padrão');
  return null;
}

module.exports = { findPlayerLog };
