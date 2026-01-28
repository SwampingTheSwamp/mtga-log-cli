const express = require("express");
const path = require("path");
const { parseLog } = require("./parser");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

app.get("/parse", (req, res) => {
    const result = parseLog();
    res.json(result);
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
