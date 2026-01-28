// Exemplo estático (depois vem do log)
const replayState = {
    turn: 3,
    phase: "Fase de Combate",
    handCount: 6
};

document.getElementById("turn-number").textContent =
    `Turno ${replayState.turn}`;

document.getElementById("phase-name").textContent =
    replayState.phase;

document.getElementById("hand-count").textContent =
    replayState.handCount;
