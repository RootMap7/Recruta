import { redirect } from "next/navigation";

// proxy.ts sends signed-out visitors to /login first.
export default function Home() {
  redirect("/dashboard");
}
