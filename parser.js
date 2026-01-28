const fs = require('fs');
const readline = require('readline');

function parseLog(logPath, myTeamId = 1) {
  return new Promise((resolve) => {
    let totalMatches = 0;
    let wins = 0;
    let losses = 0;

    const rl = readline.createInterface({
      input: fs.createReadStream(logPath, { encoding: 'utf8' }),
      crlfDelay: Infinity,
    });

    rl.on('line', (line) => {
      if (!line.includes('MatchGameRoomStateType_MatchCompleted')) return;

      const start = line.indexOf('{');
      if (start === -1) return;

      try {
        const json = JSON.parse(line.slice(start));

        const event =
          json.matchGameRoomStateChangedEvent;

        const finalMatchResult =
          event?.gameRoomInfo?.finalMatchResult;

        const matchResult =
          finalMatchResult?.resultList?.find(
            (r) => r.scope === 'MatchScope_Match'
          );

        if (!matchResult) return;

        totalMatches++;

        if (matchResult.winningTeamId === myTeamId) {
          wins++;
        } else {
          losses++;
        }
      } catch {}
    });

    rl.on('close', () => {
      resolve({
        partidas: totalMatches,
        vitorias: wins,
        derrotas: losses,
        winrate:
          totalMatches > 0
            ? ((wins / totalMatches) * 100).toFixed(2)
            : '0.00',
      });
    });
  });
}

module.exports = { parseLog };
