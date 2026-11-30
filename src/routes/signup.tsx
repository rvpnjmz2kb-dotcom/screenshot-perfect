import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/kyven/auth-page";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create account | Kyven Markets" }, { name: "description", content: "Create your Kyven Markets account." }] }),
  component: () => <AuthPage mode="signup" />,
});
