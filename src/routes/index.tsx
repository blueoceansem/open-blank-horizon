import { createFileRoute } from "@tanstack/react-router";

import landingPage from "@/content/nettone.html?raw";

const makeWebhook = "https://hook.us1.make.com/a5er87jljl9vs2oe6dd1175uwlrn7j68";
const leadFields = ["nome", "whatsapp", "email", "empresa", "equipe"] as const;

export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: () =>
        new Response(landingPage, {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
      POST: async ({ request }) => {
        const form = await request.formData().catch(() => null);
        if (!form) return new Response(null, { status: 400 });

        const lead = Object.fromEntries(
          leadFields.map((field) => [field, String(form.get(field) ?? "").trim()]),
        );
        if (!Object.values(lead).some(Boolean)) return new Response(null, { status: 400 });

        try {
          const response = await fetch(makeWebhook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lead),
            signal: AbortSignal.timeout(15_000),
          });
          return new Response(null, { status: response.ok ? 204 : 502 });
        } catch {
          return new Response(null, { status: 502 });
        }
      },
    },
  },
});
