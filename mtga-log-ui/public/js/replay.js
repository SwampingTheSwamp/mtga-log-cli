const data = JSON.parse(localStorage.getItem("replayData"));

console.log("DEBUG replay recebeu:", data);

if (!data || data.error) {
    document.body.innerText = "Erro ao carregar replay";
} else {
    document.getElementById("left").innerText =
        `Partidas: ${data.totalMatches}`;

    document.getElementById("center").innerText =
        `Vitórias: ${data.wins} | Derrotas: ${data.losses}`;

    document.getElementById("right").innerText =
        `Winrate: ${data.winrate}%`;
}
