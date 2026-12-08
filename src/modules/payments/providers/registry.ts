import type { PaymentProvider } from "@/modules/payments/domain/provider";
import type { PaymentProviderId } from "@/modules/payments/domain/types";
import { MercadoPagoProvider } from "./mercadopago";

const providers: Record<PaymentProviderId, PaymentProvider | null> = {
  mercadopago: new MercadoPagoProvider(),
  stripe: null, // Reserved — implement StripeProvider without touching registration/checkout services.
};

export function getPaymentProvider(id: PaymentProviderId): PaymentProvider {
  const provider = providers[id];
  if (!provider) {
    throw new Error(`Proveedor de pago "${id}" aún no está implementado.`);
  }
  return provider;
}
