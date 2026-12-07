import { createI18n, frCatalog } from "@packages/i18n";
import { TooltipProvider } from "@packages/ui/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { prerender } from "react-dom/static";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { router } from "../router";
import { sessionQueryOptions } from "../shared/api/queries/session";
import { queryClient } from "../shared/api/query-client";

vi.mock("@packages/web-kit/theme/use-theme", () => ({
  useTheme: () => ({
    theme: "system",
    resolvedTheme: "light",
    changeTheme: () => Promise.resolve(),
  }),
}));

const SHELL_NAV = /<nav[^>]*aria-label="Navigation principale"/;

async function renderUnknownUrl() {
  const i18n = await createI18n({ locale: "fr", resources: frCatalog });
  router.update({
    ...router.options,
    history: createMemoryHistory({ initialEntries: ["/no-such-page"] }),
  });
  await router.load();

  const { prelude } = await prerender(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <TooltipProvider>
          <RouterProvider router={router} />
        </TooltipProvider>
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return new Response(prelude).text();
}

describe("unknown url", () => {
  afterEach(() => {
    queryClient.clear();
  });

  it("given a guest, when the app renders a path no route matches, then it shows the bare not found page with a link home", async () => {
    queryClient.setQueryData(sessionQueryOptions.queryKey, null);

    const html = await renderUnknownUrl();

    expect(html).toContain("<h1");
    expect(html).toContain("Page introuvable");
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Revenir à l(&#x27;|')accueil<\/a>/);
    expect(html).not.toMatch(SHELL_NAV);
  });

  it("given a signed in user, when the app renders a path no route matches, then it shows the not found page inside the app shell", async () => {
    queryClient.setQueryData(sessionQueryOptions.queryKey, {
      user: { id: "user-1", name: "Ada Lovelace", email: "ada@example.com" },
      session: { token: "token-1" },
    });

    const html = await renderUnknownUrl();

    expect(html).toMatch(SHELL_NAV);
    expect(html).toContain("Page introuvable");
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });
});
