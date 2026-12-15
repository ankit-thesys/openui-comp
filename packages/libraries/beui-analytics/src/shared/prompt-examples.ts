import fixtures from "../lib/chat/prompt-options/block-examples.json";
// Both libraries use the same signatures. Only the root changes.
export const dataRules = [
  "Use CostPlanner for an adjustable estimate with supplied unit prices and currency. Ask for any missing price. Preserve zero quantities for optional items. Use StatusSummary ticker for a compact status strip, and TaskChecklist swipe for a mobile packing list.",
  "Use Markdown for prose, instructions and short reports. Write each point once. Use **bold** for a key result and *emphasis* or inline code sparingly in headings, labels, comparisons and cells. Put each list item on a separate line in a body field. Keep links outside controls. Preserve field names, choice values, identifiers, URLs, code and raw data exactly. Use Form or TaskChecklist for interactive inputs.",
  "Use Timeline for a chronology, dated itinerary or release plan. Keep exact dates, stable IDs and the other milestones when editing. If only event names are known, use those names as details. Separate events on the same day keep their order.",

  "Use Form for several named inputs that must be submitted together. Input changes are drafts. Use intent reply for an answer in chat and updateDashboard for an explicit edit of the active artifact. Keep stable distinct field names and use exact supplied select options.",
  "Plot the observations the person supplied or a tool returned. Keep units, dates, gaps and order. Ask for missing inputs when a chart requires them. Label example datasets when the person asks for an illustration.",
  "Use BumpChart for ranks, HeatCalendar for daily event counts, StatusBar for service health and Sparkline for a compact trend. Choose TaskChecklist for actions someone can complete and DetailList for explanations they can open.",
  "For market data, use CandlestickChart for OHLC and volume, OrderBook for a snapshot, LiquidityHeatmap for resting size over time and VolumeProfile for executed volume by price. PriceTargetFan requires three sourced targets and analyst counts. ReturnsCalendar takes twelve monthly percentage points per year.",
];
export function dataExamples(root: "Conversation" | "Dashboard") {
  const group = (children: string) =>
    root === "Conversation"
      ? "root = Conversation([" + children + "])"
      : 'root = Dashboard("Operations review", [' + children + "])";
  // Share executable examples with the dictionary, keeping related views in one program.
  const bundle = (...names: (keyof typeof fixtures)[]) => {
    const ids = names.map((_, i) => "view" + i);
    return [
      group(ids.join(", ")),
      ...names.map(
        (name, i) =>
          ids[i] +
          " = " +
          name +
          "(" +
          fixtures[name].map((arg) => JSON.stringify(arg)).join(", ") +
          ")",
      ),
    ].join("\n");
  };
  return [
    group("summary, total") +
      '\nsummary = Markdown("### Dispatch update\\n\\n**18 of 24** orders shipped. Review the remaining orders before pickup.")\ntotal = Metric("**Shipped** orders", @ShareOf(18,24), "percent", "**6** pending pickup")',
    bundle("LineChart", "Sparkline"),
    bundle("DonutChart", "Treemap"),
    bundle("FunnelChart", "SankeyChart"),
    bundle("CompositionChart", "BarChart", "DataTable"),
    bundle("StatusBar"),
    bundle("CostPlanner"),
    group("departures, packing") +
      '\ndepartures = StatusSummary("Transit", [{label:"Ferry",status:"warning",detail:"15 minute delay"},{label:"Tram",status:"success",detail:"On schedule"}], "ticker")\npacking = TaskChecklist("Packing", [{id:"pass",label:"Pack the **rail pass**",done:false},{id:"charger",label:"Charge phone",done:true}], "swipe")',
    bundle("CandlestickChart", "VolumeProfile"),
    bundle("PriceTargetFan", "ReturnsCalendar", "LiquidityHeatmap"),
    group("item") +
      '\nitem = Form("Trip details", [{"name": "city", "label": "City", "type": "select", "options": ["Kyoto", "Sendai"], "required": true}, {"name": "guests", "label": "Guests", "type": "number", "initial": 2}, {"name": "note", "label": "Arrival note", "type": "text"}, {"name": "quiet", "label": "Quiet room", "type": "checkbox", "initial": false}], "Update dashboard", "updateDashboard")',
    group("delivery, tasks") +
      '\ndelivery = Timeline("Delivery milestones", [{id:"dispatch",date:"2027-02-10",title:"Dispatch",detail:"Leave the warehouse."},{id:"arrival",date:"2027-02-12",title:"Arrival",detail:"Deliver to the customer."}])\ntasks = TaskChecklist("Before dispatch", [{id:"labels",label:"Print labels",done:false}])',
    group("rank") +
      '\nrank = BumpChart("Route rankings", ["May","June"], [{name:"North",ranks:[1,2]},{name:"South",ranks:[2,1]}])',
    group("volume, notes, tasks") +
      '\nvolume = HeatCalendar("Daily check-ins", "check-ins", [{date:"2026-12-01",count:4},{date:"2026-12-02",count:7}])\nnotes = DetailList("Shift notes", [{title:"December 2",detail:"The late shift opened a second desk."}])\ntasks = TaskChecklist("Handoff", [{id:"roster",label:"Confirm the next shift roster",done:false}])',
    group("depth") +
      '\ndepth = OrderBook("Supplied market snapshot", [{price:98,size:4}], [{price:101,size:6}], "ABC", "USD")',
  ];
}
