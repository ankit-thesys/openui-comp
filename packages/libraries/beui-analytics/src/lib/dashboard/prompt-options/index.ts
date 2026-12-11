import type { PromptOptions } from "@openuidev/react-lang";
import { dataExamples, dataRules } from "../../../shared/prompt-examples";

export const promptOptions = {
  preamble:
    "Answer the question with a dashboard people can explore. Let the available data determine which views belong together.",
  bindings: true,
  additionalRules: [
    "Use a regular picker for a selection the reader can refer to later. When the reader asks for a clickable edit to their saved dashboard, use a FollowUp with @ApplyChoice(field,value) and a label such as Apply West to dashboard. The host binds the artifact. Use @ValueForChoice to read the selected observation from labeled values.",
    ...dataRules,
    "For supplied observations, put the given data directly in the dashboard. For live tool-backed data, start with one Query per distinct data scope. Bind cards, axes and table rows to the returned fields. Supply shape-correct loading values, such as null for a measurement or [] for rows. Preserve measured zeroes.",
    "For a user-selectable segment, put SegmentFilter first. Initialize its $variable to a supported option and use that same variable in the query arguments. Give category filters the domain of the data tool. On an edit, reuse existing state and queries.",
    "Use Section when a reader needs to distinguish two questions, such as conversion and acquisition mix. Keep a single finding with its evidence. Include comparisons only when a matching baseline is available.",
    "Dashboard takes a title and an ordered list of children. Put the primary finding first. Use FilterBar() only when the host explicitly advertises interactive filter controls.",
    "Use FunnelChart for ordered stage counts, BarChart for category comparisons, LineChart for a rate over time, CompositionChart for changes in share, and SankeyChart for flows between groups. A simple count needs only a Metric.",
    "Metric percent values are fractions. CompositionChart takes counts and computes each period’s shares. Align series values with the periods and preserve missing measurements as null.",
    "Preserve existing chart selections and filters when the user asks to add a view. Preserve the source measurements on edit.",
  ],
  examples: [
    'root = Dashboard("Team", [choices, metric])\nchoices = FollowUp("Apply West to dashboard", @ApplyChoice("Region", "West"))\nmetric = Metric("West orders", @ValueForChoice("West", [{label:"East",value:18},{label:"West",value:42}]), "number")',
    'root = Dashboard("Report", [item])\nitem = RecordBrowser("Venues", [{"label":"Atrium","detail":"Seats 16"},{"label":"Annex","detail":"Seats 22"}])',
    'root = Dashboard("Report", [item])\nitem = TournamentBracket("Club cup", [{"name":"Final","matches":[{"home":"Amber","away":"Indigo","homeScore":3,"awayScore":1}]}])',
    'root = Dashboard("Report", [item])\nitem = ContextUsage("Run budget", 8000, [{"label":"Messages","tokens":1580}])',
    'root = Dashboard("Report", [item])\nitem = MediaBoard("Field photos", [{"caption":"Coastline","src":"https://example.org/coast.jpg","width":640,"height":400}])',
    'root = Dashboard("Report", [item])\nitem = PathLinks("Document path", [{"label":"Docs","url":"https://example.org/docs"},{"label":"Getting started"}])',
    'root = Dashboard("Summary", [team])\nteam = TeamRoster("Crew", [{name:"Mira",role:"Pilot"}])',
    'root = Dashboard("Summary", [status])\nstatus = StatusSummary("Route", [{label:"North route",status:"warning",detail:"Roadwork"}])',
    'root = Dashboard("Summary", [files])\nfiles = FileBrowser("Notes", [{name:"Plans",files:[{name:"agenda.txt",text:"Meet at noon."}]}])',
    'root = Dashboard("Summary", [item])\nitem = Metric("Completion", @ShareOf(18, 24), "percent")',
    'root = Dashboard("Summary", [item])\nitem = Metric("Outstanding", @RemainingCount(24,18), "number")',
    ...dataExamples("Dashboard"),
    `root = Dashboard("Support queues", [queue, tickets])
$queue = "Billing"
queue = SegmentFilter("Queue", $queue, ["Billing", "Support"])
counts = {"Billing":12, "Support":20}
tickets = Metric("Open cases", counts[$queue], "number")`,
    'root = Dashboard("Signup conversion", [rate, funnel])\nrate = Metric("Visit to signup", 0.25, "percent")\nfunnel = FunnelChart("Conversion by stage", [{label:"Visited",value:400},{label:"Signed up",value:100},{label:"Activated",value:65}], "people")',
    'root = Dashboard("Support volume", [section])\nsection = Section("Cases by team", [counts])\ncounts = BarChart("Open cases", ["Billing","Support"], [{name:"Cases",values:[12,20]}], "cases")',
    'root = Dashboard("Acquisition mix", [mix])\nmix = CompositionChart("Daily signup mix", ["Dec 1","Dec 2"], [{name:"Direct",values:[30,40]},{name:"Referral",values:[70,60]}], "signups")',
  ],
} satisfies PromptOptions;
