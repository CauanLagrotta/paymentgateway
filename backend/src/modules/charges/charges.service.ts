import type { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { buildPixCode } from "../../domain/pix-code.js";
import { sha256Hex, stableStringify } from "../../lib/hash.js";

/** Janela de pagamento do Pix fictício: depois disso a cobrança expira. */
const PIX_EXPIRES_IN_MS = 30 * 60 * 1000;
const CHARGE_ID_PREFIX = "ch_";

export interface CreateChargeInput {
    amount: number;
    method: string;
    buyerName: string;
    buyerEmail: string;
}

export interface ChargeView {
    id: string;
    status: string;
    amount: number;
    method: string;
    buyer: { name: string; email: string };
    pixCode: string | null;
    providerRef: string | null;
    createdAt: string;
    expiresAt: string | null;
}

export interface FieldError {
    field: string;
    message: string;
}

export type CreateChargeResult =
    | { kind: "created"; body: ChargeView }
    | { kind: "replayed"; body: ChargeView }
    | { kind: "invalid"; details: FieldError[] }
    | { kind: "missing_key" }
    | { kind: "invalid_key" }
    | { kind: "unknown_producer" }
    | { kind: "conflict" }
    | { kind: "in_progress" };

type ValidationResult = { ok: true; value: CreateChargeInput } | { ok: false; details: FieldError[] };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const METHODS = ["pix", "card"] as const;
/** Teto de negócio do simulador: R$ 1.000.000,00 em centavos. */
const MAX_AMOUNT_CENTS = 100_000_000;
const MAX_KEY_LENGTH = 255;

/**
 * Chave efetiva gravada no banco: escopada por produtor e endpoint — mesma
 * chave vinda de outro produtor (ou de POST /withdrawals) nunca faz replay
 * da cobrança alheia (regra 17: sem colisão entre tenants).
 */
export function effectiveIdempotencyKey(producerId: string, entityType: string, key: string): string {
    return `${producerId}:${entityType}:${key}`;
}

/** Hash do corpo bruto da requisição: qualquer diferença (inclusive campos extras) = conflito. */
export function hashChargeRequest(input: unknown): string {
    return sha256Hex(stableStringify(input));
}

function checkAmount(value: unknown): FieldError | null {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0 || value > MAX_AMOUNT_CENTS) {
        return { field: "amount", message: "inteiro de 1 a 100000000 centavos (ex.: 1970 = R$ 19,70)" };
    }
    return null;
}

function checkMethod(value: unknown): FieldError | null {
    if (typeof value !== "string" || !(METHODS as readonly string[]).includes(value)) {
        return { field: "method", message: '"pix" ou "card"' };
    }
    return null;
}

function checkBuyerName(value: unknown): FieldError | null {
    if (typeof value !== "string" || value.trim().length === 0 || value.length > 120) {
        return { field: "buyerName", message: "nome do comprador fictício, 1 a 120 caracteres" };
    }
    return null;
}

function checkBuyerEmail(value: unknown): FieldError | null {
    if (typeof value !== "string" || value.length > 200 || !EMAIL_PATTERN.test(value)) {
        return { field: "buyerEmail", message: "e-mail fictício válido (ex.: comprador@example.com)" };
    }
    return null;
}

export function validateChargeInput(input: unknown): ValidationResult {
    if (input === null || typeof input !== "object" || Array.isArray(input)) {
        return { ok: false, details: [{ field: "body", message: "esperado um objeto JSON" }] };
    }
    const raw = input as Record<string, unknown>;
    const errors = [
        checkAmount(raw.amount),
        checkMethod(raw.method),
        checkBuyerName(raw.buyerName),
        checkBuyerEmail(raw.buyerEmail),
    ];
    const details = errors.filter((error): error is FieldError => error !== null);
    if (details.length > 0) {
        return { ok: false, details };
    }
    return {
        ok: true,
        value: {
            amount: raw.amount as number,
            method: raw.method as string,
            buyerName: (raw.buyerName as string).trim(),
            buyerEmail: raw.buyerEmail as string,
        },
    };
}

function newChargeId(): string {
    return `${CHARGE_ID_PREFIX}${randomUUID().replaceAll("-", "")}`;
}

function toChargeView(charge: {
    id: string;
    status: string;
    amountCents: number;
    method: string;
    buyerName: string;
    buyerEmail: string;
    pixCode: string | null;
    providerRef: string | null;
    createdAt: Date;
    expiresAt: Date | null;
}): ChargeView {
    return {
        id: charge.id,
        status: charge.status,
        amount: charge.amountCents,
        method: charge.method,
        buyer: { name: charge.buyerName, email: charge.buyerEmail },
        pixCode: charge.pixCode,
        providerRef: charge.providerRef,
        createdAt: charge.createdAt.toISOString(),
        expiresAt: charge.expiresAt ? charge.expiresAt.toISOString() : null,
    };
}

function isUniqueViolation(error: unknown): boolean {
    return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

/** Resolve uma Idempotency-Key já existente: replay, conflito ou presa em processamento. */
function resolveExistingRecord(
    record: { requestHash: string; responseBody: string },
    requestHash: string
): CreateChargeResult {
    if (record.requestHash !== requestHash) {
        return { kind: "conflict" };
    }
    if (record.responseBody === "") {
        // Registro sem resposta = primeiro pedido morreu no meio (nunca deveria
        // acontecer com a transação atômica) — pede retry em vez de duplicar.
        return { kind: "in_progress" };
    }
    return { kind: "replayed", body: JSON.parse(record.responseBody) as ChargeView };
}

interface ChargeDeps {
    prisma: PrismaClient;
}

interface CreateChargeParams {
    producerSlug: string;
    idempotencyKey: string | undefined;
    input: unknown;
}

interface NewChargeContext {
    key: string;
    producerId: string;
    requestHash: string;
    value: CreateChargeInput;
}

async function persistNewCharge(deps: ChargeDeps, ctx: NewChargeContext): Promise<CreateChargeResult> {
    const { key, producerId, requestHash, value } = ctx;
    const chargeId = newChargeId();
    const now = new Date();
    const expiresAt = value.method === "pix" ? new Date(now.getTime() + PIX_EXPIRES_IN_MS) : null;
    const view: ChargeView = {
        id: chargeId,
        status: "PENDENTE",
        amount: value.amount,
        method: value.method,
        buyer: { name: value.buyerName, email: value.buyerEmail },
        pixCode: value.method === "pix" ? buildPixCode(chargeId, value.amount) : null,
        providerRef: null,
        createdAt: now.toISOString(),
        expiresAt: expiresAt ? expiresAt.toISOString() : null,
    };

    try {
        // Atômico: cobrança + resposta da idempotência + linha do tempo nascem
        // juntos — não existe janela em que outra requisição veja metade.
        await deps.prisma.$transaction([
            deps.prisma.charge.create({
                data: {
                    id: chargeId,
                    producerId,
                    amountCents: value.amount,
                    method: value.method,
                    status: "PENDENTE",
                    buyerName: value.buyerName,
                    buyerEmail: value.buyerEmail,
                    pixCode: view.pixCode,
                    idempotencyKey: key,
                    requestHash,
                    expiresAt,
                },
            }),
            deps.prisma.idempotencyRecord.create({
                data: {
                    key,
                    requestHash,
                    entityType: "charge",
                    entityId: chargeId,
                    responseBody: JSON.stringify(view),
                    responseStatus: 201,
                },
            }),
            deps.prisma.timelineEvent.create({
                data: {
                    entityType: "charge",
                    entityId: chargeId,
                    type: "charge.created",
                    message: `Cobrança criada: ${value.method} de ${value.amount} centavos`,
                    data: JSON.stringify({ amount: value.amount, method: value.method, status: "PENDENTE" }),
                },
            }),
        ]);
    } catch (error) {
        // Corrida: outra requisição com a mesma chave gravou primeiro — o
        // UNIQUE manda no conflito, a gente lê a resposta já gravada.
        if (isUniqueViolation(error)) {
            const winner = await deps.prisma.idempotencyRecord.findUnique({ where: { key } });
            if (winner) {
                return resolveExistingRecord(winner, requestHash);
            }
        }
        throw error;
    }

    return { kind: "created", body: view };
}

export async function createCharge(deps: ChargeDeps, params: CreateChargeParams): Promise<CreateChargeResult> {
    const key = params.idempotencyKey?.trim();
    if (!key) {
        return { kind: "missing_key" };
    }
    if (key.length > MAX_KEY_LENGTH) {
        return { kind: "invalid_key" };
    }

    const validated = validateChargeInput(params.input);
    if (!validated.ok) {
        return { kind: "invalid", details: validated.details };
    }

    const producer = await deps.prisma.producer.findUnique({ where: { slug: params.producerSlug } });
    if (!producer) {
        return { kind: "unknown_producer" };
    }

    const requestHash = hashChargeRequest(params.input);
    const effectiveKey = effectiveIdempotencyKey(producer.id, "charge", key);
    const existing = await deps.prisma.idempotencyRecord.findUnique({ where: { key: effectiveKey } });
    if (existing) {
        return resolveExistingRecord(existing, requestHash);
    }

    return persistNewCharge(deps, {
        key: effectiveKey,
        producerId: producer.id,
        requestHash,
        value: validated.value,
    });
}

export async function getCharge(deps: ChargeDeps, id: string, producerId: string): Promise<ChargeView | null> {
    const charge = await deps.prisma.charge.findUnique({ where: { id } });
    // Ownership: devolver null para id de outro produtor não revela que existe.
    if (!charge || charge.producerId !== producerId) {
        return null;
    }
    return toChargeView(charge);
}
