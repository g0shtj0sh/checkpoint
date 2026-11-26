import { redirect } from "next/navigation";

// The 0.x catalogue page now lives at /serveur-de-jeux
export default function AnciennesOffres() {
  redirect("/serveur-de-jeux");
}
