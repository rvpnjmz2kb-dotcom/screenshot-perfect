import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/kyven/auth-page";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [
    { title: "Create Account | Kyven Markets" },
    { name: "description", content: "Create a Kyven Markets account to access simulated crypto markets and paper trading." },
    { property: "og:title", content: "Create Account | Kyven Markets" },
    { property: "og:description", content: "Create a Kyven Markets account to access simulated crypto markets and paper trading." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AuthPage mode="signup" />,
});
