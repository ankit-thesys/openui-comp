// Both libraries use the same signatures. Only the root changes.
export const dataRules = [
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
  return [
    group("item") +
      '\nitem = Form("Trip details", [{"name": "city", "label": "City", "type": "select", "options": ["Kyoto", "Sendai"], "required": true}, {"name": "guests", "label": "Guests", "type": "number", "initial": 2}, {"name": "note", "label": "Arrival note", "type": "text"}, {"name": "quiet", "label": "Quiet room", "type": "checkbox", "initial": false}], "Update dashboard", "updateDashboard")',
    group("rank") +
      '\nrank = BumpChart("Route rankings", ["May","June"], [{name:"North",ranks:[1,2]},{name:"South",ranks:[2,1]}])',
    group("volume, notes, tasks") +
      '\nvolume = HeatCalendar("Daily check-ins", "check-ins", [{date:"2026-12-01",count:4},{date:"2026-12-02",count:7}])\nnotes = DetailList("Shift notes", [{title:"December 2",detail:"The late shift opened a second desk."}])\ntasks = TaskChecklist("Handoff", [{id:"roster",label:"Confirm the next shift roster",done:false}])',
    group("depth") +
      '\ndepth = OrderBook("Supplied market snapshot", [{price:98,size:4}], [{price:101,size:6}], "ABC", "USD")',
  ];
}
