import { redirect } from "next/navigation";

/** Private Anfragen stehen seit V3 auf der Chats-Seite. Alte Links führen dorthin. */
export default function RequestsPage() {
  redirect("/chats");
}
