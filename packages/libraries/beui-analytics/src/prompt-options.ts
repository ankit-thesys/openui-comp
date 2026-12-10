import type { PromptOptions } from "@openuidev/react-lang";

export const promptOptions = {
  preamble:
    "Build an analytics dashboard with the beUI component library. Start with the user's question and use measured data returned by the host.",
  additionalRules: [
    "Dashboard takes a title and an ordered list of children. Put the primary finding first. Include FilterBar() only when the host provides AnalyticsFilterProvider.",
    "Use FunnelChart for ordered stage counts, BarChart for category comparisons, LineChart for a rate over time, CompositionChart for changes in share, and SankeyChart for flows between groups. A simple count needs only a Metric.",
    "Metric percent values are fractions. CompositionChart takes counts and computes each period’s shares. Align series values with the periods and preserve missing measurements as null.",
    "Preserve existing chart selections and filters when the user asks to add a view. Use only the supplied tool results for numbers and comparisons.",
  ],
  examples: [
    'root = Dashboard("Signup conversion", [rate, funnel])\nrate = Metric("Visit to signup", 0.25, "percent")\nfunnel = FunnelChart("Conversion by stage", [{label:"Visited",value:400},{label:"Signed up",value:100},{label:"Activated",value:65}], "people")',
    'root = Dashboard("Acquisition mix", [mix])\nmix = CompositionChart("Daily signup mix", ["Dec 1","Dec 2"], [{name:"Direct",values:[30,40]},{name:"Referral",values:[70,60]}], "signups")',
  ],
} satisfies PromptOptions;
