import type { AnalyticsFilters } from "../src";

import type { Experience } from "../src/experience-state";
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
  compose_reply: "Compose answer",
  lookup_previews: "Catalog lookup",
  find_components: "Component search",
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
      program?: string;
      chatProgram?: string;
      markdown?: string;
      artifactResponse?: string;
      artifact?: import("./artifact-turn").DashboardReference;
      summary: string;
      failed?: boolean;
      experience?: Experience;
    }
  | { type: "text.delta"; text: string }
  | { type: "run.completed"; experience?: Experience }
  | { type: "run.error"; error: string };
