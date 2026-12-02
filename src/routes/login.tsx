import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/kyven/auth-page";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Log in | Kyven Markets" },
    { name: "description", content: "Log in to access your Kyven Markets demo trading account." },
    { property: "og:title", content: "Log in | Kyven Markets" },
    { property: "og:description", content: "Log in to access your Kyven Markets demo trading account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AuthPage mode="login" />,
});
