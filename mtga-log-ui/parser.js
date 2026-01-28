const fs = require("fs");
const { findPlayerLog } = require("./logPath");

function parseLog() {
    const logPath = findPlayerLog();
    if (!logPath) {
        return { error: "Player.log não encontrado" };
    }

    const lines = fs.readFileSync(logPath, "utf8").split("\n");

    let matches = [];

    for (const line of lines) {
        if (!line.includes("MatchGameRoomStateType_MatchCompleted")) continue;

        const jsonStart = line.indexOf("{");
        if (jsonStart === -1) continue;

        try {
            const json = JSON.parse(line.slice(jsonStart));
            const resultList =
                json.matchGameRoomStateChangedEvent
                    ?.gameRoomInfo
                    ?.finalMatchResult
                    ?.resultList;

            if (!resultList) continue;

            const matchResult = resultList.find(
                r => r.scope === "MatchScope_Match"
            );

            if (!matchResult) continue;

            matches.push({
                timestamp: json.timestamp,
                winningTeamId: matchResult.winningTeamId,
                reason: matchResult.reason
            });
        } catch (e) {
            continue;
        }
    }

    let wins = 0;
    let losses = 0;

    // ASSUMINDO: você sempre é teamId 2 (SteamWindows)
    matches.forEach(m => {
        if (m.winningTeamId === 2) wins++;
        else losses++;
    });

    return {
        totalMatches: matches.length,
        wins,
        losses,
        winrate: matches.length
            ? ((wins / matches.length) * 100).toFixed(2)
            : "0.00",
        matches
    };
}

module.exports = { parseLog };
