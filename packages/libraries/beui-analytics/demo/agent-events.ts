import type { AnalyticsFilters } from "../src";
import type { View } from "./data";

import type { Experience } from "../src/experience-state";
export type Board = { title: string; views: View[]; filters: AnalyticsFilters };
export const toolLabels = {
  search_web: "Thesys web search",
  search_images: "Thesys image search",
  search_books: "Project Gutenberg",
  lookup_destination: "Map and weather lookup",
  local_time: "Local time",
  trip_budget: "Trip budget",
  query_signups: "Signup data",
  list_dashboards: "Saved dashboards",
  save_data_dashboard: "Save dashboard",
  update_dashboard: "Update dashboard",
  compose_reply: "Compose answer",
  render_timeline: "Build timeline",
  find_components: "Component search",
  show_components: "Component previews",
  open_experience: "Start activity",
  continue_experience: "Continue activity",
};

export type ToolName = keyof typeof toolLabels;

export type AgentEvent =
  | { type: "run.started" }
  | { type: "run.model"; model: string }
  | { type: "tool.started"; id: string; name: ToolName }
  | {
      type: "tool.result";
      id: string;
      name: ToolName;
      filters: AnalyticsFilters;
      views: View[];
      program?: string;
      board?: Board;
      chatProgram?: string;
      markdown?: string;
      artifactResponse?: string;
      artifact?: import("./artifact-turn").DashboardReference;
      summary: string;
      failed?: boolean;
      experience?: Experience;
      components?: string[];
    }
  | { type: "text.delta"; text: string }
  | { type: "run.completed" }
  | { type: "run.error"; error: string };
