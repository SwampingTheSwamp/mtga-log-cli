const fs = require("fs");
const path = require("path");
const os = require("os");

function findPlayerLog() {
    const roots = [
        os.homedir(),
        "/media",
        "/mnt"
    ];

    for (const root of roots) {
        try {
            const result = search(root);
            if (result) return result;
        } catch {}
    }
    return null;
}

function search(dir) {
    if (!fs.existsSync(dir)) return null;

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
        const full = path.join(dir, e.name);

        if (e.isFile() && e.name === "Player.log") {
            return full;
        }

        if (e.isDirectory()) {
            const res = search(full);
            if (res) return res;
        }
    }
    return null;
}

module.exports = { findPlayerLog };
