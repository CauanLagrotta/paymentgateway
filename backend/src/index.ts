import { createApp } from "./app.js";

function resolvePort(raw: string | undefined, fallback: number): number {
    const value = raw === undefined ? fallback : Number(raw);
    if (!Number.isInteger(value) || value < 1 || value > 65535) {
        console.error(`[gateway] PORT inválida: "${raw}"`);
        process.exit(1);
    }
    return value;
}

const port = resolvePort(process.env.PORT, 3000);

const app = createApp();

app.listen(port, () => {
    console.log(`[gateway] ouvindo em http://localhost:${port}`);
});
