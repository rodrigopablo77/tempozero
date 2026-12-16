export function stripeSecretKey(): string {
  const value = process.env.STRIPE_SECRET_KEY?.trim();
  if (!value) throw new Error("STRIPE_SECRET_KEY no está configurada.");
  return value;
}

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function stripeWebhookSecret(): string {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() || "";
}

export async function stripeForm<T>(
  path: string,
  init: { method: "GET" | "POST"; accessToken: string; body?: URLSearchParams },
): Promise<T> {
  const response = await fetch(`https://api.stripe.com${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${init.accessToken}`,
      ...(init.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: init.body?.toString(),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Stripe ${path} failed (${response.status}): ${body.slice(0, 400)}`);
  }
  return (await response.json()) as T;
}
