import type { AnalyticsFilters } from "../src";
import type { View } from "./data";

import type { Experience } from "../src/experience-state";
export type Board = { title: string; views: View[]; filters: AnalyticsFilters };
export type ToolName =
  | "list_dashboards"
  | "search_web"
  | "search_images"
  | "search_books"
  | "lookup_destination"
  | "render_timeline"
  | "compose_reply"
  | "query_signups"
  | "save_data_dashboard"
  | "update_dashboard"
  | "find_components"
  | "open_experience"
  | "continue_experience"
  | "show_components";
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
      program: string;
      board?: Board;
      chatProgram?: string;
      markdown?: string;
      artifactResponse?: string;
      artifact?: import("./artifact-turn").DashboardReference;
      summary: string;
      failed?: boolean;
      experience?: Experience;
      components?: string[];
      references?: { name: string; url: string }[];
    }
  | { type: "text.delta"; text: string }
  | { type: "run.completed" }
  | { type: "run.error"; error: string };
