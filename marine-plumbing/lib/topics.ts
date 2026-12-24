import type { SceneKind } from "./types";
export const TOPICS = ["No hot water", "A leak", "Gas line", "Pressure or noise", "Toilet", "Something else"];
/* Which choice to preselect on each service page. */
export const topicFor = (k: SceneKind) => ({ heater: 0, flush: 0, manifold: 1, pinhole: 1, corrosion: 1, gas: 2, pressure: 3, toilet: 4, building: 5 })[k];
