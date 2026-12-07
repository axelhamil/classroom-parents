import admin from "./admin";
import appCatalog from "./app";
import emails from "./emails";
import site from "./site";

function withServerNamespaces<App extends object, Rest extends object>(
  app: App,
  rest: Rest,
): App & Rest {
  return { ...app, ...rest };
}

// Marked pure so a bundle that reads only the app catalog (`./app`) drops the other namespaces:
// a bare spread or `Object.keys` counts as a side effect and would keep them.
const catalog = /* @__PURE__ */ withServerNamespaces(appCatalog, { emails, admin, site } as const);

export type Namespace = keyof typeof catalog;

export const NAMESPACES = /* @__PURE__ */ Object.keys(catalog) as Namespace[];

export default catalog;
