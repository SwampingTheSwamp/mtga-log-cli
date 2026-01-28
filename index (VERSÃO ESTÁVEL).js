const fs = require('fs');
const readline = require('readline');

const LOG_PATH =
  '/media/sumpf/DADOS/Programas/Steam/steamapps/compatdata/2141910/pfx/drive_c/users/steamuser/AppData/LocalLow/Wizards Of The Coast/MTGA/Player.log';

// seu teamId confirmado no log
const MY_TEAM_ID = 1;

if (!fs.existsSync(LOG_PATH)) {
  console.error('Player.log não encontrado:', LOG_PATH);
  process.exit(1);
}

const rl = readline.createInterface({
  input: fs.createReadStream(LOG_PATH, { encoding: 'utf8' }),
  crlfDelay: Infinity,
});

console.log('Lendo Player.log...\n');

let totalMatches = 0;
let wins = 0;
let losses = 0;

rl.on('line', (line) => {
  if (!line.includes('MatchGameRoomStateType_MatchCompleted')) return;

  const start = line.indexOf('{');
  if (start === -1) return;

  try {
    const json = JSON.parse(line.slice(start));

    const event =
      json.matchGameRoomStateChangedEvent;

    if (!event) return;

    const finalMatchResult =
      event.gameRoomInfo?.finalMatchResult;

    if (!finalMatchResult) return;

    const matchResult =
      finalMatchResult.resultList?.find(
        (r) => r.scope === 'MatchScope_Match'
      );

    if (!matchResult) return;

    totalMatches++;

    if (matchResult.winningTeamId === MY_TEAM_ID) {
      wins++;
      console.log('🏆 Vitória');
    } else {
      losses++;
      console.log('💀 Derrota');
    }
  } catch (e) {
    // ignora linha quebrada
  }
});

rl.on('close', () => {
  console.log('\nResumo:');
  console.log('Partidas:', totalMatches);
  console.log('Vitórias:', wins);
  console.log('Derrotas:', losses);

  if (totalMatches > 0) {
    console.log(
      'Winrate:',
      ((wins / totalMatches) * 100).toFixed(2) + '%'
    );
  }
});
