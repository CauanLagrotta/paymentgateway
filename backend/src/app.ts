import express, { type NextFunction, type Request, type Response } from "express";
import type { PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "./db.js";
import { chargesRouter } from "./modules/charges/charges.routes.js";

export function createApp(prismaClient: PrismaClient = defaultPrisma) {
    const app = express();

    app.use(express.json());

    app.get("/health", (_req, res) => {
        res.json({
            status: "ok",
            service: "gateway",
            uptimeSec: Math.floor(process.uptime()),
        });
    });

    app.use("/charges", chargesRouter({ prisma: prismaClient }));

    app.use((_req, res) => {
        res.status(404).json({ error: { code: "not_found", message: "rota não encontrada" } });
    });

    // Última linha de defesa: loga no servidor, responde JSON genérico —
    // nunca vaza stack/SQL para quem chamou. Erros do body-parser (JSON
    // quebrado, body grande) têm status próprio e são repassados (DECISOES 27).
    app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
        if (typeof err === "object" && err !== null) {
            const parserError = err as { type?: string; status?: number; statusCode?: number };
            if (parserError.type === "entity.parse.failed") {
                res.status(400).json({ error: { code: "invalid_json", message: "body JSON malformado" } });
                return;
            }
            const status = parserError.status ?? parserError.statusCode;
            if (typeof status === "number" && status >= 400 && status < 500) {
                const code = parserError.type === "entity.too.large" ? "payload_too_large" : "invalid_request";
                res.status(status).json({ error: { code, message: "corpo da requisição rejeitado" } });
                return;
            }
        }
        console.error("[gateway] erro não tratado:", err);
        res.status(500).json({ error: { code: "internal_error", message: "erro interno do gateway" } });
    });

    return app;
}
