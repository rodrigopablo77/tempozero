import { describe, expect, it } from "vitest";
import { getPaymentProvider } from "@/modules/payments/providers/registry";

describe("payment provider registry", () => {
  it("returns Mercado Pago without coupling callers to the SDK", () => {
    const provider = getPaymentProvider("mercadopago");
    expect(provider.id).toBe("mercadopago");
    expect(typeof provider.createCheckout).toBe("function");
    expect(typeof provider.verifyWebhook).toBe("function");
  });

  it("keeps Stripe reserved for a later adapter", () => {
    expect(() => getPaymentProvider("stripe")).toThrow(/aún no está implementado/);
  });
});
