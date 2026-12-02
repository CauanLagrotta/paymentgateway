import express from "express";

export function createApp() {
    const app = express();

    app.use(express.json({ limit: "1mb" }));

    app.get("/health", (_req, res) => {
        res.json({ status: "ok", service: "webhook-receiver" });
    });

    app.get("/", (_req, res) => {
        res.type("html").send(pageHtml());
    });

    app.use((_req, res) => {
        res.status(404).json({ error: "not_found" });
    });

    return app;
}

function pageHtml() {
    return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Receptor de webhook · produtor fictício</title>
  </head>
  <body>
    <h1>Receptor do produtor</h1>
    <p>Recepção de eventos e botão ligar/desligar serão montados na fase 3.</p>
  </body>
</html>`;
}
