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
  {
    group: "Blocks",
    title: "Flight seat map",
    slug: "flight-seat-map",
    Preview: lazy(() =>
      import("./components/previews/blocks/flight-seat-map.preview").then((m) => ({
        default: m.FlightSeatMapPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Card folder",
    slug: "card-folder",
    Preview: lazy(() =>
      import("./components/previews/blocks/card-folder.preview").then((m) => ({
        default: m.CardFolderPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Card dealer",
    slug: "card-dealer",
    Preview: lazy(() =>
      import("./components/previews/blocks/card-dealer.preview").then((m) => ({
        default: m.CardDealerPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Bookshelf",
    slug: "bookshelf",
    Preview: lazy(() =>
      import("./components/previews/motion/bookshelf.preview").then((m) => ({
        default: m.BookshelfPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Star rating",
    slug: "star-rating",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/star-rating.preview").then((m) => ({
        default: m.StarRatingPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Dropdown Menu",
    slug: "dropdown-menu",
    Preview: lazy(() =>
      import("./components/previews/motion/dropdown-menu.preview").then((m) => ({
        default: m.DropdownMenuPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Before After Slider",
    slug: "before-after-slider",
    Preview: lazy(() =>
      import("./components/previews/motion/before-after-slider.preview").then((m) => ({
        default: m.BeforeAfterSliderPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Alert",
    slug: "alert",
    Preview: lazy(() =>
      import("./components/previews/motion/alert.preview").then((m) => ({
        default: m.AlertPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Collapsible",
    slug: "collapsible",
    Preview: lazy(() =>
      import("./components/previews/motion/collapsible.preview").then((m) => ({
        default: m.CollapsiblePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Aspect Ratio",
    slug: "aspect-ratio",
    Preview: lazy(() =>
      import("./components/previews/motion/aspect-ratio.preview").then((m) => ({
        default: m.AspectRatioPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Arc Picker",
    slug: "arc-picker",
    Preview: lazy(() =>
      import("./components/previews/motion/arc-picker.preview").then((m) => ({
        default: m.ArcPickerPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Sortable List",
    slug: "sortable-stack",
    Preview: lazy(() =>
      import("./components/previews/motion/sortable-stack.preview").then((m) => ({
        default: m.SortableListPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Image Viewer",
    slug: "image-viewer",
    Preview: lazy(() =>
      import("./components/previews/motion/morphing-lightbox.preview").then((m) => ({
        default: m.MorphingLightboxPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Card",
    slug: "card",
    Preview: lazy(() =>
      import("./components/previews/motion/card.preview").then((m) => ({ default: m.CardPreview })),
    ),
  },
  {
    group: "Controls",
    title: "Color Picker",
    slug: "color-picker",
    Preview: lazy(() =>
      import("./components/previews/motion/color-picker.preview").then((m) => ({
        default: m.ColorPickerPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Color Selector",
    slug: "color-selector",
    Preview: lazy(() =>
      import("./components/previews/motion/color-selector.preview").then((m) => ({
        default: m.ColorSelectorPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Pagination",
    slug: "pagination",
    Preview: lazy(() =>
      import("./components/previews/motion/pagination.preview").then((m) => ({
        default: m.PaginationPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Avatar Group",
    slug: "avatar-group",
    Preview: lazy(() =>
      import("./components/previews/motion/avatar-group.preview").then((m) => ({
        default: m.AvatarGroupPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Breadcrumb",
    slug: "breadcrumb",
    Preview: lazy(() =>
      import("./components/previews/motion/breadcrumb.preview").then((m) => ({
        default: m.BreadcrumbPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Tilt Card",
    slug: "tilt-card",
    Preview: lazy(() =>
      import("./components/previews/motion/tilt-card.preview").then((m) => ({
        default: m.TiltCardPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Button",
    slug: "button",
    Preview: lazy(() =>
      import("./components/previews/motion/button-base.preview").then((m) => ({
        default: m.ButtonBasePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated CTA Buttons",
    slug: "expanding-arrow-button",
    Preview: lazy(() =>
      import("./components/previews/motion/expanding-arrow-button.preview").then((m) => ({
        default: m.ExpandingArrowButtonPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Expandable Control",
    slug: "expandable-control",
    Preview: lazy(() =>
      import("./components/previews/motion/expandable-control.preview").then((m) => ({
        default: m.ExpandableControlPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Marquee",
    slug: "marquee",
    Preview: lazy(() =>
      import("./components/previews/motion/marquee.preview").then((m) => ({
        default: m.MarqueePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Input",
    slug: "input",
    Preview: lazy(() =>
      import("./components/previews/motion/input.preview").then((m) => ({
        default: m.InputPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Select",
    slug: "select",
    Preview: lazy(() =>
      import("./components/previews/motion/select.preview").then((m) => ({
        default: m.SelectPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Combobox",
    slug: "combobox",
    Preview: lazy(() =>
      import("./components/previews/motion/combobox.preview").then((m) => ({
        default: m.ComboboxPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Checkbox",
    slug: "checkbox",
    Preview: lazy(() =>
      import("./components/previews/motion/checkbox.preview").then((m) => ({
        default: m.CheckboxPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Radio Group",
    slug: "radio",
    Preview: lazy(() =>
      import("./components/previews/motion/radio.preview").then((m) => ({
        default: m.RadioPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Bottom Sheet",
    slug: "bottom-sheet",
    Preview: lazy(() =>
      import("./components/previews/motion/bottom-sheet.preview").then((m) => ({
        default: m.BottomSheetPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Pull to Refresh",
    slug: "pull-to-refresh",
    Preview: lazy(() =>
      import("./components/previews/motion/pull-to-refresh.preview").then((m) => ({
        default: m.PullToRefreshPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Shared Layout Background",
    slug: "shared-layout-bg",
    Preview: lazy(() =>
      import("./components/previews/motion/shared-layout-bg.preview").then((m) => ({
        default: m.SharedLayoutBgPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Bounce Sidebar",
    slug: "bounce-sidebar",
    Preview: lazy(() =>
      import("./components/previews/motion/bounce-sidebar.preview").then((m) => ({
        default: m.BounceSidebarPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Sidebar",
    slug: "animated-sidebar",
    Preview: lazy(() =>
      import("./components/previews/motion/animated-sidebar.preview").then((m) => ({
        default: m.AnimatedSidebarPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "File Tree",
    slug: "file-tree",
    Preview: lazy(() =>
      import("./components/previews/motion/file-tree.preview").then((m) => ({
        default: m.FileTreePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Preview Rail",
    slug: "preview-rail",
    Preview: lazy(() =>
      import("./components/previews/motion/preview-rail.preview").then((m) => ({
        default: m.PreviewRailPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Dock",
    slug: "dock",
    Preview: lazy(() =>
      import("./components/previews/motion/dock.preview").then((m) => ({ default: m.DockPreview })),
    ),
  },
  {
    group: "Controls",
    title: "Tooltip",
    slug: "tooltip",
    Preview: lazy(() =>
      import("./components/previews/motion/tooltip.preview").then((m) => ({
        default: m.TooltipPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Context Menu",
    slug: "context-menu",
    Preview: lazy(() =>
      import("./components/previews/motion/context-menu.preview").then((m) => ({
        default: m.ContextMenuPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Popover",
    slug: "popover",
    Preview: lazy(() =>
      import("./components/previews/motion/popover.preview").then((m) => ({
        default: m.PopoverPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Morphing Modal",
    slug: "morphing-modal",
    Preview: lazy(() =>
      import("./components/previews/motion/morphing-modal.preview").then((m) => ({
        default: m.MorphingModalPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Center Morph Modal",
    slug: "center-morph-modal",
    Preview: lazy(() =>
      import("./components/previews/motion/center-morph-modal.preview").then((m) => ({
        default: m.CenterMorphModalPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Text Animation",
    slug: "text-animation",
    Preview: lazy(() =>
      import("./components/previews/motion/text-animation.preview").then((m) => ({
        default: m.TextAnimationPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Number Animation",
    slug: "number",
    Preview: lazy(() =>
      import("./components/previews/motion/number.preview").then((m) => ({
        default: m.NumberPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Action Swap",
    slug: "action-swap",
    Preview: lazy(() =>
      import("./components/previews/motion/action-swap.preview").then((m) => ({
        default: m.ActionSwapPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Animated Toast Stack",
    slug: "animated-toast-stack",
    Preview: lazy(() =>
      import("./components/previews/motion/animated-toast-stack.preview").then((m) => ({
        default: m.AnimatedToastStackPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Theme Toggle",
    slug: "theme-toggle",
    Preview: lazy(() =>
      import("./components/previews/motion/theme-toggle.preview").then((m) => ({
        default: m.ThemeTogglePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Wave Reveal",
    slug: "wave-reveal",
    Preview: lazy(() =>
      import("./components/previews/motion/wave-reveal.preview").then((m) => ({
        default: m.WaveRevealPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "QR Code",
    slug: "qr-code",
    Preview: lazy(() =>
      import("./components/previews/motion/qr-code.preview").then((m) => ({
        default: m.QrCodePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Drawer",
    slug: "drawer",
    Preview: lazy(() =>
      import("./components/previews/motion/drawer.preview").then((m) => ({
        default: m.DrawerPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Scroll Animation",
    slug: "scroll-animation",
    Preview: lazy(() =>
      import("./components/previews/motion/smooth-scroll.preview").then((m) => ({
        default: m.SmoothScrollPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Range Slider",
    slug: "range-slider",
    Preview: lazy(() =>
      import("./components/previews/motion/range-slider.preview").then((m) => ({
        default: m.RangeSliderPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Wheel Picker",
    slug: "wheel-picker",
    Preview: lazy(() =>
      import("./components/previews/motion/wheel-picker.preview").then((m) => ({
        default: m.WheelPickerPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Table",
    slug: "table",
    Preview: lazy(() =>
      import("./components/previews/motion/table.preview").then((m) => ({
        default: m.TablePreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Shader Background",
    slug: "shader-background",
    Preview: lazy(() =>
      import("./components/previews/motion/shader-background.preview").then((m) => ({
        default: m.ShaderBackgroundPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Cylinder Carousel",
    slug: "cylinder-carousel",
    Preview: lazy(() =>
      import("./components/previews/motion/cylinder-carousel.preview").then((m) => ({
        default: m.CylinderCarouselPreview,
      })),
    ),
  },
  {
    group: "Controls",
    title: "Loader",
    slug: "loader",
    Preview: lazy(() =>
      import("./components/previews/motion/loader.preview").then((m) => ({
        default: m.LoaderPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Candlestick Chart",
    slug: "candlestick-chart",
    Preview: lazy(() =>
      import("./components/previews/charts/candlestick-chart.preview").then((m) => ({
        default: m.CandlestickChartPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Volume Profile",
    slug: "volume-profile",
    Preview: lazy(() =>
      import("./components/previews/charts/volume-profile.preview").then((m) => ({
        default: m.VolumeProfilePreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Liquidity Heatmap",
    slug: "liquidity-heatmap",
    Preview: lazy(() =>
      import("./components/previews/charts/liquidity-heatmap.preview").then((m) => ({
        default: m.LiquidityHeatmapPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Order Book",
    slug: "order-book",
    Preview: lazy(() =>
      import("./components/previews/charts/order-book.preview").then((m) => ({
        default: m.OrderBookPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Returns Calendar",
    slug: "returns-calendar",
    Preview: lazy(() =>
      import("./components/previews/charts/returns-calendar.preview").then((m) => ({
        default: m.ReturnsCalendarPreview,
      })),
    ),
  },
  {
    group: "Charts",
    title: "Price Target Fan",
    slug: "price-target-fan",
    Preview: lazy(() =>
      import("./components/previews/charts/price-target-fan.preview").then((m) => ({
        default: m.PriceTargetFanPreview,
      })),
    ),
  },
  {
    group: "Games",
    title: "Crash",
    slug: "crash",
    Preview: lazy(() =>
      import("./components/previews/casino/crash.preview").then((m) => ({
        default: m.CrashPreview,
      })),
    ),
  },
  {
    group: "Games",
    title: "Mines",
    slug: "mines",
    Preview: lazy(() =>
      import("./components/previews/casino/mines.preview").then((m) => ({
        default: m.MinesPreview,
      })),
    ),
  },
  {
    group: "Games",
    title: "Plinko",
    slug: "plinko",
    Preview: lazy(() =>
      import("./components/previews/casino/plinko.preview").then((m) => ({
        default: m.PlinkoPreview,
      })),
    ),
  },
  {
    group: "Games",
    title: "Slide",
    slug: "slide-game",
    Preview: lazy(() =>
      import("./components/previews/casino/slide-game.preview").then((m) => ({
        default: m.SlideGamePreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Like Button",
    slug: "like-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/like-button.preview").then((m) => ({
        default: m.LikeButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Bookmark Button",
    slug: "bookmark-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/bookmark-button.preview").then((m) => ({
        default: m.BookmarkButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Upvote Button",
    slug: "upvote-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/upvote-button.preview").then((m) => ({
        default: m.UpvoteButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Copy Button",
    slug: "copy-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/copy-button.preview").then((m) => ({
        default: m.CopyButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Text Morph",
    slug: "text-morph",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/text-morph.preview").then((m) => ({
        default: m.TextMorphPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Follow Button",
    slug: "follow-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/follow-button.preview").then((m) => ({
        default: m.FollowButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Add to Cart",
    slug: "add-to-cart",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/add-to-cart.preview").then((m) => ({
        default: m.AddToCartPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Delete Button",
    slug: "delete-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/delete-button.preview").then((m) => ({
        default: m.DeleteButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Download Button",
    slug: "download-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/download-button.preview").then((m) => ({
        default: m.DownloadButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Send Button",
    slug: "send-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/send-button.preview").then((m) => ({
        default: m.SendButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Refresh Button",
    slug: "refresh-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/refresh-button.preview").then((m) => ({
        default: m.RefreshButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Message Status",
    slug: "message-status",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/message-status.preview").then((m) => ({
        default: m.MessageStatusPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Notification Bell",
    slug: "notification-bell",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/notification-bell.preview").then((m) => ({
        default: m.NotificationBellPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Reaction Picker",
    slug: "reaction-picker",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/reaction-picker.preview").then((m) => ({
        default: m.ReactionPickerPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Share Button",
    slug: "share-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/share-button.preview").then((m) => ({
        default: m.ShareButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Mute Toggle",
    slug: "mute-toggle",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/mute-toggle.preview").then((m) => ({
        default: m.MuteTogglePreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Lock Toggle",
    slug: "lock-toggle",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/lock-toggle.preview").then((m) => ({
        default: m.LockTogglePreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Poll Vote",
    slug: "poll-vote",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/poll-vote.preview").then((m) => ({
        default: m.PollVotePreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Status Icon",
    slug: "status-icon",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/status-icon.preview").then((m) => ({
        default: m.StatusIconPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Confetti",
    slug: "confetti",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/confetti.preview").then((m) => ({
        default: m.ConfettiPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Click Burst",
    slug: "click-burst",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/click-burst.preview").then((m) => ({
        default: m.ClickBurstPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Clap Button",
    slug: "clap-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/clap-button.preview").then((m) => ({
        default: m.ClapButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Password Reveal",
    slug: "password-reveal",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/password-reveal.preview").then((m) => ({
        default: m.PasswordRevealPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Task Check",
    slug: "task-check",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/task-check.preview").then((m) => ({
        default: m.TaskCheckPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Resend Button",
    slug: "resend-button",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/resend-button.preview").then((m) => ({
        default: m.ResendButtonPreview,
      })),
    ),
  },
  {
    group: "Interactions",
    title: "Back To Top",
    slug: "back-to-top",
    Preview: lazy(() =>
      import("./components/previews/micro-interactions/back-to-top.preview").then((m) => ({
        default: m.BackToTopPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Sound Kit",
    slug: "sound-kit",
    Preview: lazy(() =>
      import("./components/previews/sounds/sound-kit.preview").then((m) => ({
        default: m.SoundKitPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Tap Sound",
    slug: "tap-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/tap-sound.preview").then((m) => ({
        default: m.TapSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Press Sound",
    slug: "press-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/press-sound.preview").then((m) => ({
        default: m.PressSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Type Sound",
    slug: "type-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/type-sound.preview").then((m) => ({
        default: m.TypeSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Select Sound",
    slug: "select-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/select-sound.preview").then((m) => ({
        default: m.SelectSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Toggle Sound",
    slug: "toggle-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/toggle-sound.preview").then((m) => ({
        default: m.ToggleSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Open Sound",
    slug: "open-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/open-sound.preview").then((m) => ({
        default: m.OpenSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Close Sound",
    slug: "close-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/close-sound.preview").then((m) => ({
        default: m.CloseSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Navigate Sound",
    slug: "navigate-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/navigate-sound.preview").then((m) => ({
        default: m.NavigateSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Success Sound",
    slug: "success-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/success-sound.preview").then((m) => ({
        default: m.SuccessSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Error Sound",
    slug: "error-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/error-sound.preview").then((m) => ({
        default: m.ErrorSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Warning Sound",
    slug: "warning-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/warning-sound.preview").then((m) => ({
        default: m.WarningSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Notify Sound",
    slug: "notify-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/notify-sound.preview").then((m) => ({
        default: m.NotifySoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Copy Sound",
    slug: "copy-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/copy-sound.preview").then((m) => ({
        default: m.CopySoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Delete Sound",
    slug: "delete-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/delete-sound.preview").then((m) => ({
        default: m.DeleteSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Drop Sound",
    slug: "drop-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/drop-sound.preview").then((m) => ({
        default: m.DropSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Tick Sound",
    slug: "tick-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/tick-sound.preview").then((m) => ({
        default: m.TickSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Bell Sound",
    slug: "bell-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/bell-sound.preview").then((m) => ({
        default: m.BellSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Bubble Sound",
    slug: "bubble-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/bubble-sound.preview").then((m) => ({
        default: m.BubbleSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Burst Sound",
    slug: "burst-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/burst-sound.preview").then((m) => ({
        default: m.BurstSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Buzz Sound",
    slug: "buzz-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/buzz-sound.preview").then((m) => ({
        default: m.BuzzSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Camera Sound",
    slug: "camera-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/camera-sound.preview").then((m) => ({
        default: m.CameraSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Check Sound",
    slug: "check-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/check-sound.preview").then((m) => ({
        default: m.CheckSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Chime Sound",
    slug: "chime-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/chime-sound.preview").then((m) => ({
        default: m.ChimeSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Coin Sound",
    slug: "coin-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/coin-sound.preview").then((m) => ({
        default: m.CoinSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Collapse Sound",
    slug: "collapse-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/collapse-sound.preview").then((m) => ({
        default: m.CollapseSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Connect Sound",
    slug: "connect-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/connect-sound.preview").then((m) => ({
        default: m.ConnectSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Disconnect Sound",
    slug: "disconnect-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/disconnect-sound.preview").then((m) => ({
        default: m.DisconnectSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Dismiss Sound",
    slug: "dismiss-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/dismiss-sound.preview").then((m) => ({
        default: m.DismissSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Dock Sound",
    slug: "dock-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/dock-sound.preview").then((m) => ({
        default: m.DockSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Expand Sound",
    slug: "expand-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/expand-sound.preview").then((m) => ({
        default: m.ExpandSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Heart Sound",
    slug: "heart-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/heart-sound.preview").then((m) => ({
        default: m.HeartSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Lift Sound",
    slug: "lift-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/lift-sound.preview").then((m) => ({
        default: m.LiftSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Lock Sound",
    slug: "lock-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/lock-sound.preview").then((m) => ({
        default: m.LockSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Ping Sound",
    slug: "ping-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/ping-sound.preview").then((m) => ({
        default: m.PingSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Pop Sound",
    slug: "pop-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/pop-sound.preview").then((m) => ({
        default: m.PopSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Receive Sound",
    slug: "receive-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/receive-sound.preview").then((m) => ({
        default: m.ReceiveSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Refresh Sound",
    slug: "refresh-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/refresh-sound.preview").then((m) => ({
        default: m.RefreshSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Reveal Sound",
    slug: "reveal-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/reveal-sound.preview").then((m) => ({
        default: m.RevealSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Send Sound",
    slug: "send-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/send-sound.preview").then((m) => ({
        default: m.SendSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Shutter Sound",
    slug: "shutter-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/shutter-sound.preview").then((m) => ({
        default: m.ShutterSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Snap Sound",
    slug: "snap-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/snap-sound.preview").then((m) => ({
        default: m.SnapSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Star Sound",
    slug: "star-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/star-sound.preview").then((m) => ({
        default: m.StarSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Swipe Sound",
    slug: "swipe-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/swipe-sound.preview").then((m) => ({
        default: m.SwipeSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Switch Sound",
    slug: "switch-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/switch-sound.preview").then((m) => ({
        default: m.SwitchSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Timer Sound",
    slug: "timer-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/timer-sound.preview").then((m) => ({
        default: m.TimerSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Trash Sound",
    slug: "trash-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/trash-sound.preview").then((m) => ({
        default: m.TrashSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Unlock Sound",
    slug: "unlock-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/unlock-sound.preview").then((m) => ({
        default: m.UnlockSoundPreview,
      })),
    ),
  },
  {
    group: "Sounds",
    title: "Whisper Sound",
    slug: "whisper-sound",
    Preview: lazy(() =>
      import("./components/previews/sounds/whisper-sound.preview").then((m) => ({
        default: m.WhisperSoundPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Voice Orb",
    slug: "voice-orb",
    Preview: lazy(() =>
      import("./components/previews/agents/voice-orb.preview").then((m) => ({
        default: m.VoiceOrbPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Voice Note",
    slug: "voice-note",
    Preview: lazy(() =>
      import("./components/previews/agents/voice-note.preview").then((m) => ({
        default: m.VoiceNotePreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Message Bubble",
    slug: "message-bubble",
    Preview: lazy(() =>
      import("./components/previews/agents/message-bubble.preview").then((m) => ({
        default: m.MessageBubblePreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Message",
    slug: "message",
    Preview: lazy(() =>
      import("./components/previews/agents/message.preview").then((m) => ({
        default: m.MessagePreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Prompt Input",
    slug: "prompt-input",
    Preview: lazy(() =>
      import("./components/previews/agents/prompt-input.preview").then((m) => ({
        default: m.PromptInputPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Code Block",
    slug: "code-block",
    Preview: lazy(() =>
      import("./components/previews/agents/code-block.preview").then((m) => ({
        default: m.CodeBlockPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Approval Card",
    slug: "approval-card",
    Preview: lazy(() =>
      import("./components/previews/agents/approval-card-question.preview").then((m) => ({
        default: m.ApprovalCardQuestionPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "File Diff",
    slug: "file-diff",
    Preview: lazy(() =>
      import("./components/previews/agents/file-diff.preview").then((m) => ({
        default: m.FileDiffPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Tool Result",
    slug: "tool-result",
    Preview: lazy(() =>
      import("./components/previews/agents/tool-result-terminal.preview").then((m) => ({
        default: m.ToolResultTerminalPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Streaming Response",
    slug: "streaming-response",
    Preview: lazy(() =>
      import("./components/previews/agents/streaming-response.preview").then((m) => ({
        default: m.StreamingResponsePreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Image Generation",
    slug: "image-generation",
    Preview: lazy(() =>
      import("./components/previews/agents/image-generation.preview").then((m) => ({
        default: m.ImageGenerationPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Agent Loading States",
    slug: "loading-states",
    Preview: lazy(() =>
      import("./components/previews/agents/reasoning-text.preview").then((m) => ({
        default: m.ReasoningTextPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "AI Sidebar",
    slug: "ai-sidebar",
    Preview: lazy(() =>
      import("./components/previews/agents/ai-sidebar.preview").then((m) => ({
        default: m.AISidebarPreview,
      })),
    ),
  },
  {
    group: "Agents",
    title: "Chat App",
    slug: "chat-app",
    Preview: lazy(() =>
      import("./components/previews/agents/chat-app.preview").then((m) => ({
        default: m.ChatAppPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Infinite Masonry",
    slug: "infinite-masonry",
    Preview: lazy(() =>
      import("./components/previews/blocks/infinite-masonry.preview").then((m) => ({
        default: m.InfiniteMasonryPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Project Folder",
    slug: "project-folder",
    Preview: lazy(() =>
      import("./components/previews/blocks/project-folder.preview").then((m) => ({
        default: m.ProjectFolderPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Fixtures",
    slug: "knockout-bracket",
    Preview: lazy(() =>
      import("./components/previews/blocks/knockout-bracket.preview").then((m) => ({
        default: m.KnockoutBracketPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Multi-chain Swap",
    slug: "swap",
    Preview: lazy(() =>
      import("./components/previews/blocks/swap.preview").then((m) => ({ default: m.SwapPreview })),
    ),
  },
  {
    group: "Blocks",
    title: "Dynamic Island",
    slug: "dynamic-island",
    Preview: lazy(() =>
      import("./components/previews/blocks/dynamic-island.preview").then((m) => ({
        default: m.DynamicIslandPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Morphing Search",
    slug: "morphing-search",
    Preview: lazy(() =>
      import("./components/previews/blocks/morphing-search.preview").then((m) => ({
        default: m.MorphingSearchPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Expandable Action Bar",
    slug: "expandable-action-bar",
    Preview: lazy(() =>
      import("./components/previews/blocks/expandable-action-bar.preview").then((m) => ({
        default: m.ExpandableActionBarPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Overflow Actions",
    slug: "overflow-actions",
    Preview: lazy(() =>
      import("./components/previews/blocks/overflow-actions.preview").then((m) => ({
        default: m.OverflowActionsPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Expandable Tabs",
    slug: "expandable-tabs",
    Preview: lazy(() =>
      import("./components/previews/blocks/expandable-tabs.preview").then((m) => ({
        default: m.ExpandableTabsPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Morphing Tabs",
    slug: "morphing-tabs",
    Preview: lazy(() =>
      import("./components/previews/blocks/morphing-tabs.preview").then((m) => ({
        default: m.MorphingTabsPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Swipe Deck",
    slug: "swipe-deck",
    Preview: lazy(() =>
      import("./components/previews/blocks/swipe-deck.preview").then((m) => ({
        default: m.SwipeDeckPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Swipeable List",
    slug: "swipeable-list",
    Preview: lazy(() =>
      import("./components/previews/blocks/swipeable-list.preview").then((m) => ({
        default: m.SwipeableListPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "File Upload",
    slug: "file-upload",
    Preview: lazy(() =>
      import("./components/previews/blocks/file-upload.preview").then((m) => ({
        default: m.FileUploadPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Prediction Market",
    slug: "prediction-market",
    Preview: lazy(() =>
      import("./components/previews/blocks/prediction-market.preview").then((m) => ({
        default: m.PredictionMarketPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Wallet Card",
    slug: "wallet-card",
    Preview: lazy(() =>
      import("./components/previews/blocks/wallet-card.preview").then((m) => ({
        default: m.WalletCardPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "OTP Input",
    slug: "otp-input",
    Preview: lazy(() =>
      import("./components/previews/blocks/otp-input.preview").then((m) => ({
        default: m.OTPInputPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Sign Up Form",
    slug: "signup-form",
    Preview: lazy(() =>
      import("./components/previews/blocks/signup-form.preview").then((m) => ({
        default: m.SignUpFormPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "Bloom Menu",
    slug: "bloom-menu",
    Preview: lazy(() =>
      import("./components/previews/blocks/bloom-menu.preview").then((m) => ({
        default: m.BloomMenuPreview,
      })),
    ),
  },
  {
    group: "Blocks",
    title: "404 / Not Found",
    slug: "not-found",
    Preview: lazy(() =>
      import("./components/previews/blocks/not-found-glitch.preview").then((m) => ({
        default: m.NotFoundGlitchPreview,
      })),
    ),
  },
];
