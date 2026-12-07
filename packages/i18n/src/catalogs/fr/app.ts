import auth from "./auth";
import children from "./children";
import common from "./common";
import errors from "./errors";
import eventEdit from "./event-edit";
import events from "./events";
import help from "./help";
import history from "./history";
import home from "./home";
import notifications from "./notifications";
import onboarding from "./onboarding";
import push from "./push";
import settings from "./settings";
import tour from "./tour";

const appCatalog = {
  common,
  auth,
  errors,
  settings,
  children,
  events,
  eventEdit,
  help,
  history,
  home,
  notifications,
  onboarding,
  push,
  tour,
} as const;

export default appCatalog;
