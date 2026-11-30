import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/kyven/auth-page";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in | Kyven Markets" }, { name: "description", content: "Log in to your Kyven Markets account." }] }),
  component: () => <AuthPage mode="login" />,
});
