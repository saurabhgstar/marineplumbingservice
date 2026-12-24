import type { SceneKind, Topic } from "./types";
export const TOPIC_ICONS: [string, string][] = [["heater", "Water heater"], ["leak", "Dripping tap"], ["gas", "Flame"], ["pressure", "Gauge"], ["toilet", "Toilet"], ["other", "Wrench"]];
export const topics: Topic[] = [
  { label: "No hot water", icon: "heater" }, { label: "A leak", icon: "leak" }, { label: "Gas line", icon: "gas" },
  { label: "Pressure or noise", icon: "pressure" }, { label: "Toilet", icon: "toilet" }, { label: "Something else", icon: "other" },
];
/* Which choice to preselect on each service page. */
const BY_SCENE: Record<SceneKind, string> = { heater: "heater", flush: "heater", manifold: "leak", pinhole: "leak", corrosion: "leak", gas: "gas", pressure: "pressure", toilet: "toilet", building: "other" };
export const topicFor = (list: Topic[], k: SceneKind) => list.find((t) => t.icon === BY_SCENE[k])?.label;
