import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listOrgPaymentAccounts } from "@/modules/payments/accounts";
import {
  beginMercadoPagoConnect,
  disconnectMercadoPago,
  mercadopagoConfigured,
} from "@/modules/payments/providers/mercadopago";

export default async function PaymentsSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; connected?: string }>;
}) {
  const session = await auth();
  if (session?.role !== "admin" || !session.organizationId) redirect("/admin");
  const query = await searchParams;
  const accounts = await listOrgPaymentAccounts(session.organizationId);
  const mp = accounts.find((account) => account.provider === "mercadopago");
  const mpReady = mercadopagoConfigured();

  async function connectMp() {
    "use server";
    const current = await auth();
    if (!current?.organizationId || current.role !== "admin") redirect("/admin");
    try {
      const { url } = await beginMercadoPagoConnect(current.organizationId);
      redirect(url);
    } catch (error) {
      redirect(
        `/admin/settings/payments?error=${encodeURIComponent(error instanceof Error ? error.message : "Error")}`,
      );
    }
  }

  async function disconnectMp() {
    "use server";
    const current = await auth();
    if (!current?.organizationId || current.role !== "admin") redirect("/admin");
    await disconnectMercadoPago(current.organizationId);
    redirect("/admin/settings/payments");
  }

  return (
    <div className="stack">
      {query.error ? <p className="error">{query.error}</p> : null}
      {query.connected === "mercadopago" ? (
        <p className="notice">
          Mercado Pago conectado. Los cobros de ese medio llegan a la cuenta de la organización.
        </p>
      ) : null}

      <div className="cards-2">
        <section className="card stack">
          <h2>Mercado Pago</h2>
          {mp ? (
            <>
              <p>
                Cuenta conectada{mp.externalAccountId ? ` (#${mp.externalAccountId})` : ""}. Los cobros de
                competencias de pago se depositan aquí.
              </p>
              <form action={disconnectMp}>
                <button type="submit" className="ghost">
                  Desconectar Mercado Pago
                </button>
              </form>
            </>
          ) : (
            <>
              <p>
                {mpReady
                  ? "Cuenta no conectada. Al conectarla, los cobros de ese medio llegan a la cuenta de la organización. Si no conectas una cuenta, Tempozero puede cobrar con la cuenta de plataforma (MP_ACCESS_TOKEN)."
                  : "Configura MP_CLIENT_ID y MP_CLIENT_SECRET en el entorno para habilitar la conexión OAuth."}
              </p>
              <form action={connectMp}>
                <button type="submit" disabled={!mpReady}>
                  Conectar Mercado Pago
                </button>
              </form>
            </>
          )}
        </section>
        <section className="card stack">
          <h2>Stripe</h2>
          <p>
            Reservado para una integración posterior. El módulo de inscripciones usa la interfaz{" "}
            <code>PaymentProvider</code>, así que Stripe no requiere reescribir el checkout.
          </p>
          <button type="button" disabled>
            Conectar Stripe
          </button>
        </section>
      </div>
    </div>
  );
}
