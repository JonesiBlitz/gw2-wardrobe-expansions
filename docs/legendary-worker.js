// Runs the route search off the main thread; a full set of weapons takes several seconds.
import { plan } from "./legendary-core.js";

onmessage = ({ data: { id, weapons, places, started } }) => {
  try {
    const { summary, trips, atTheEnd } = plan(weapons, places, { started: new Set(started) });
    postMessage({ id, result: { summary, trips, atTheEnd } });
  } catch (err) {
    postMessage({ id, error: String(err?.message ?? err) });
  }
};
