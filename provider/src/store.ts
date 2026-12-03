// Estado em memória do provedor falso — nada persiste entre restarts
// (decisão no DECISOES.md: simulador, não precisa de banco).

export type PaymentStatus = "pending" | "approved" | "rejected";
export type BehaviorMode = "approve" | "reject" | "delay" | "timeout" | "error500";

export interface PaymentRecord {
    chargeId: string;
    amount: number;
    method: string;
    status: PaymentStatus;
    createdAt: Date;
}

export interface Behavior {
    mode: BehaviorMode;
    delayMs: number;
}

export const BEHAVIOR_MODES: readonly BehaviorMode[] = ["approve", "reject", "delay", "timeout", "error500"];

const payments = new Map<string, PaymentRecord>();
let behavior: Behavior = { mode: "approve", delayMs: 0 };

export function resetStore(): void {
    payments.clear();
    behavior = { mode: "approve", delayMs: 0 };
}

export function getBehavior(): Behavior {
    return { ...behavior };
}

export function setBehavior(next: Partial<Behavior>): Behavior {
    behavior = { ...behavior, ...next };
    return getBehavior();
}

export function registerPayment(input: { chargeId: string; amount: number; method: string }): PaymentRecord {
    const existing = payments.get(input.chargeId);
    // Re-registro (corrida do gateway) não reseta um desfecho já dado.
    if (existing) {
        return existing;
    }
    const record: PaymentRecord = { ...input, status: "pending", createdAt: new Date() };
    payments.set(input.chargeId, record);
    return record;
}

export function getPayment(chargeId: string): PaymentRecord | undefined {
    return payments.get(chargeId);
}

export function decidePayment(chargeId: string, status: PaymentStatus): PaymentRecord | undefined {
    const record = payments.get(chargeId);
    if (record) {
        record.status = status;
    }
    return record;
}

export function listPayments(): PaymentRecord[] {
    return [...payments.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
