"use client";

import { RichHtmlEditor } from "./rich-html-editor";

export function PaymentHtmlForm({
  action,
  defaultValue,
}: {
  action: (formData: FormData) => void | Promise<void>;
  defaultValue: string;
}) {
  return (
    <form
      action={action}
      className="stack"
      onSubmit={(event) => {
        const form = event.currentTarget;
        const editor = form.querySelector<HTMLDivElement>(".rich-editor");
        const hidden = form.querySelector<HTMLInputElement>('input[name="paymentHtml"]');
        if (editor && hidden) hidden.value = editor.innerHTML;
      }}
    >
      <RichHtmlEditor name="paymentHtml" label="Texto e instrucciones de pago" defaultValue={defaultValue} />
      <button type="submit">Guardar texto de pagos</button>
    </form>
  );
}
