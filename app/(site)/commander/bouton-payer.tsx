"use client";

import { useFormStatus } from "react-dom";

// Le bouton de paiement se désactive pendant l'envoi : un double clic ne peut pas payer deux fois
export function BoutonPayer({ montant }: { montant: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn--primary" type="submit" disabled={pending} aria-busy={pending}>
      {pending ? "Paiement en cours…" : `Payer ${montant}`}
    </button>
  );
}
