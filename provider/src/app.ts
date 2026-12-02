import express from "express";

export function createApp() {
    const app = express();

    app.use(express.json());

    app.get("/health", (_req, res) => {
        res.json({ status: "ok", service: "provider-fake" });
    });

    app.get("/", (_req, res) => {
        res.type("html").send(panelHtml());
    });

    app.use((_req, res) => {
        res.status(404).json({ error: "not_found" });
    });

    return app;
}

function panelHtml() {
    return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Provedor falso · AmploPay</title>
  </head>
  <body>
    <h1>Provedor falso</h1>
    <p>Painel de controle será montado na fase 2 (aprovar, recusar, atrasar, timeout, 500).</p>
  </body>
</html>`;
}
