import type { PaymentLookup, ProviderClient, RegisterResult } from "../../src/modules/provider/provider-client.js";

export interface FakeProvider extends ProviderClient {
    /** Registros feitos pelo gateway, na ordem. */
    readonly registerCalls: { chargeId: string; amount: number; method: string }[];
    /** Consultas feitas pelo gateway, na ordem. */
    readonly getCalls: string[];
    setRegisterResult(
        result: RegisterResult | ((input: { chargeId: string; amount: number; method: string }) => RegisterResult)
    ): void;
    setLookup(lookup: PaymentLookup | ((chargeId: string) => PaymentLookup)): void;
}

interface FakeProviderOptions {
    register?: RegisterResult | ((input: { chargeId: string; amount: number; method: string }) => RegisterResult);
    lookup?: PaymentLookup | ((chargeId: string) => PaymentLookup);
}

function resolve<T>(value: T | ((arg: never) => T), arg: unknown): T {
    return typeof value === "function" ? (value as (arg: unknown) => T)(arg) : value;
}

/**
 * Fake instantâneo do provedor para os testes do gateway: registra as
 * chamadas e devolve o resultado programado (default: pendente).
 */
export function fakeProvider(options: FakeProviderOptions = {}): FakeProvider {
    const registerCalls: FakeProvider["registerCalls"] = [];
    const getCalls: FakeProvider["getCalls"] = [];
    let registerResult = options.register ?? ({ kind: "pending" } as RegisterResult);
    let lookup = options.lookup ?? ("pending" as PaymentLookup);

    return {
        registerCalls,
        getCalls,
        setRegisterResult(result) {
            registerResult = result;
        },
        setLookup(next) {
            lookup = next;
        },
        async registerPayment(input) {
            registerCalls.push(input);
            return resolve(registerResult, input);
        },
        async getPayment(chargeId) {
            getCalls.push(chargeId);
            return resolve(lookup, chargeId);
        },
    };
}
