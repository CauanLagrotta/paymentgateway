import express from "express";

export function createApp() {
    const app = express();

    app.use(express.json());

    app.get("/health", (_req, res) => {
        res.json({
            status: "ok",
            service: "gateway",
            uptimeSec: Math.floor(process.uptime()),
        });
    });

    app.use((_req, res) => {
        res.status(404).json({ error: "not_found" });
    });

    return app;
}
