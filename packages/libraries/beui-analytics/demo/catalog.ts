import { lazy } from "react";
export const catalog = [
  {
    group: "Charts",
    title: "Line chart",
    slug: "line-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/line-chart.preview").then((m) => ({
        default: m.LineChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Bar chart",
    slug: "bar-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/bar-chart.preview").then((m) => ({
        default: m.BarChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Donut chart",
    slug: "donut-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/donut-chart.preview").then((m) => ({
        default: m.DonutChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Funnel chart",
    slug: "funnel-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/funnel-chart.preview").then((m) => ({
        default: m.FunnelChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Composition chart",
    slug: "composition-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/composition-chart.preview").then((m) => ({
        default: m.CompositionChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Heat calendar",
    slug: "heat-calendar",
    Preview: lazy(() =>
      import("./components/previews/charts/heat-calendar.preview").then((m) => ({
        default: m.HeatCalendarPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Sankey chart",
    slug: "sankey-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/sankey-chart.preview").then((m) => ({
        default: m.SankeyChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Treemap",
    slug: "treemap",
    Preview: lazy(() =>
      import("./components/previews/charts/treemap.preview").then((m) => ({
        default: m.TreemapPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Bump chart",
    slug: "bump-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/bump-chart.preview").then((m) => ({
        default: m.BumpChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Sparkline",
    slug: "sparkline",
    Preview: lazy(() =>
      import("./components/previews/charts/sparkline.preview").then((m) => ({
        default: m.SparklinePreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Status bar",
    slug: "status-bar",
    Preview: lazy(() =>
      import("./components/previews/charts/status-bar.preview").then((m) => ({
        default: m.StatusBarPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Agent activity",
    slug: "agent-activity",
    Preview: lazy(() =>
      import("./components/previews/agents/agent-activity.preview").then((m) => ({
        default: m.AgentActivityMixedPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Approval card",
    slug: "approval-card-question",
    Preview: lazy(() =>
      import("./components/previews/agents/approval-card-question.preview").then((m) => ({
        default: m.ApprovalCardQuestionPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Citations",
    slug: "citations",
    Preview: lazy(() =>
      import("./components/previews/agents/citations.preview").then((m) => ({
        default: m.CitationsPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Context meter",
    slug: "context-meter",
    Preview: lazy(() =>
      import("./components/previews/agents/context-meter.preview").then((m) => ({
        default: m.ContextMeterPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Task list",
    slug: "todo-list",
    Preview: lazy(() =>
      import("./components/previews/agents/todo-list.preview").then((m) => ({
        default: m.TodoListPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Tool approval",
    slug: "tool-approval",
    Preview: lazy(() =>
      import("./components/previews/agents/tool-approval.preview").then((m) => ({
        default: m.ToolApprovalPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Message scroller",
    slug: "message-scroller",
    Preview: lazy(() =>
      import("./components/previews/agents/message-scroller.preview").then((m) => ({
        default: m.MessageScrollerPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Pin button",
    slug: "pin-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/pin-button.preview").then((m) => ({
        default: m.PinButtonPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Adaptive stepper",
    slug: "adaptive-stepper",
    Preview: lazy(() =>
      import("./components/previews/motion/adaptive-stepper.preview").then((m) => ({
        default: m.AdaptiveStepperPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated badge",
    slug: "animated-badge",
    Preview: lazy(() =>
      import("./components/previews/motion/animated-badge.preview").then((m) => ({
        default: m.AnimatedBadgePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Accordion",
    slug: "bouncy-accordion",
    Preview: lazy(() =>
      import("./components/previews/motion/bouncy-accordion.preview").then((m) => ({
        default: m.BouncyAccordionPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Date range picker",
    slug: "date-range-picker",
    Preview: lazy(() =>
      import("./components/previews/motion/date-range-picker.preview").then((m) => ({
        default: m.DateRangePickerPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Multi select",
    slug: "multi-select",
    Preview: lazy(() =>
      import("./components/previews/motion/multi-select.preview").then((m) => ({
        default: m.MultiSelectPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Tabs",
    slug: "tabs",
    Preview: lazy(() =>
      import("./components/previews/motion/tabs.preview").then((m) => ({ default: m.TabsPreview })),
    ),
  },
  {
    group: "Controls",
    title: "Timeline",
    slug: "timeline",
    Preview: lazy(() =>
      import("./components/previews/motion/timeline.preview").then((m) => ({
        default: m.TimelinePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Switch",
    slug: "switch",
    Preview: lazy(() =>
      import("./components/previews/motion/switch.preview").then((m) => ({
        default: m.SwitchPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Availability scheduler",
    slug: "availability-scheduler",
    Preview: lazy(() =>
      import("./components/previews/blocks/availability-scheduler.preview").then((m) => ({
        default: m.AvailabilitySchedulerPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Command palette",
    slug: "command-palette",
    Preview: lazy(() =>
      import("./components/previews/blocks/command-palette.preview").then((m) => ({
        default: m.CommandPalettePreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Feedback widget",
    slug: "feedback-widget",
    Preview: lazy(() =>
      import("./components/previews/blocks/feedback-widget.preview").then((m) => ({
        default: m.FeedbackWidgetPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Notification stack",
    slug: "notification-stack",
    Preview: lazy(() =>
      import("./components/previews/blocks/notification-stack.preview").then((m) => ({
        default: m.NotificationStackPreview,
      })),
    ),
  },
];
