const { parseLog } = require('./parser');

const LOG_PATH =
  '/media/sumpf/DADOS/Programas/Steam/steamapps/compatdata/2141910/pfx/drive_c/users/steamuser/AppData/LocalLow/Wizards Of The Coast/MTGA/Player.log';

console.log('Lendo Player.log...\n');

parseLog(LOG_PATH, 1).then((res) => {
  console.log('Resumo:');
  console.log('Partidas:', res.partidas);
  console.log('Vitórias:', res.vitorias);
  console.log('Derrotas:', res.derrotas);
  console.log('Winrate:', res.winrate + '%');
});
