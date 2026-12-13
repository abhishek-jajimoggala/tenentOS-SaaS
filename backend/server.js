
const express = require("express");
const { exec } = require("child_process");

const app = express();
const PORT = 5000;

app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

app.listen(PORT, () => {
    console.log(`TenantOS Backend running on port ${PORT}`);

    exec(`start http://localhost:${PORT}`);
});
