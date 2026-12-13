# beUI component audit

The installed web registry contains 205 entries and the app adds one Approval Card variant. Each row records the published registry slug, its preview, and the OpenUI blocks that use it. App controls receive state from the host. Gallery previews use example data. A dash means that kit has no model-facing block for the entry.

Of the 206 rows, 170 are used by schema-backed chat blocks, 0 have dashboard-only mappings, 14 are controls used by the app and 22 are available only with their preview data.

| # | Component | Registry slug | Category | Task group | Chat schema | Dashboard schema | Integration |
|---:|---|---|---|---|---|---|---|
| 1 | [Bookshelf](../../demo/./components/previews/motion/bookshelf.preview.tsx) | bookshelf | motion | Reading and documents | ReadingShelf | — | Chat block |
| 2 | [Dropdown Menu](../../demo/./components/previews/motion/dropdown-menu.preview.tsx) | dropdown-menu | motion | Workspace and navigation | NextStepsMenu | — | Chat block |
| 3 | [Before After Slider](../../demo/./components/previews/motion/before-after-slider.preview.tsx) | before-after-slider | motion | Sources and media | ImageComparison | — | Chat block |
| 4 | [Timeline](../../demo/./components/previews/motion/timeline.preview.tsx) | timeline | motion | Travel and schedules | Timeline | Timeline | Chat block |
| 5 | [Animated Alert](../../demo/./components/previews/motion/alert.preview.tsx) | alert | motion | Tasks and feedback | Notice | — | Chat block |
| 6 | [Animated Collapsible](../../demo/./components/previews/motion/collapsible.preview.tsx) | collapsible | motion | Reading and documents | Glossary | — | Chat block |
| 7 | [Aspect Ratio](../../demo/./components/previews/motion/aspect-ratio.preview.tsx) | aspect-ratio | motion | Visual effects | MediaBoard | MediaBoard | Chat block |
| 8 | [Arc Picker](../../demo/./components/previews/motion/arc-picker.preview.tsx) | arc-picker | motion | Choices and filters | ChoicePicker | — | Chat block |
| 9 | [Sortable List](../../demo/./components/previews/motion/sortable-stack.preview.tsx) | sortable-stack | motion | Tasks and feedback | RankedList | — | Chat block |
| 10 | [Image Viewer](../../demo/./components/previews/motion/morphing-lightbox.preview.tsx) | image-viewer | motion | Sources and media | ImageGallery | — | Chat block |
| 11 | [Date Range Picker](../../demo/./components/previews/motion/date-range-picker.preview.tsx) | date-range-picker | motion | Travel and schedules | Activity, DateWindow, Form, Timeline | Form, FilterBar, Timeline | Chat block |
| 12 | [Card](../../demo/./components/previews/motion/card.preview.tsx) | card | motion | Reading and documents | Brief, Metric | Metric | Chat block |
| 13 | [Color Picker](../../demo/./components/previews/motion/color-picker.preview.tsx) | color-picker | motion | Choices and filters | ColorChoice | — | Chat block |
| 14 | [Animated Color Selector](../../demo/./components/previews/motion/color-selector.preview.tsx) | color-selector | motion | Choices and filters | ColorChoice | — | Chat block |
| 15 | [Animated Pagination](../../demo/./components/previews/motion/pagination.preview.tsx) | pagination | motion | Workspace and navigation | RecordBrowser | RecordBrowser | Chat block |
| 16 | [Animated Avatar Group](../../demo/./components/previews/motion/avatar-group.preview.tsx) | avatar-group | motion | Visual effects | TeamRoster | TeamRoster | Chat block |
| 17 | [Animated Breadcrumb](../../demo/./components/previews/motion/breadcrumb.preview.tsx) | breadcrumb | motion | Workspace and navigation | PathLinks | PathLinks | Chat block |
| 18 | [Tilt Card](../../demo/./components/previews/motion/tilt-card.preview.tsx) | tilt-card | motion | Visual effects | MediaBoard | MediaBoard | Chat block |
| 19 | [Button](../../demo/./components/previews/motion/button-base.preview.tsx) | button | motion | Workspace and navigation | BookReader | — | Chat block |
| 20 | [Animated CTA Buttons](../../demo/./components/previews/motion/expanding-arrow-button.preview.tsx) | expanding-arrow-button | motion | Workspace and navigation | FollowUp | FollowUp | Chat block |
| 21 | [Expandable Control](../../demo/./components/previews/motion/expandable-control.preview.tsx) | expandable-control | motion | Choices and filters | NextStepsMenu | — | Chat block |
| 22 | [Adaptive Stepper](../../demo/./components/previews/motion/adaptive-stepper.preview.tsx) | adaptive-stepper | motion | Tasks and feedback | AmountControl | — | Chat block |
| 23 | [Marquee](../../demo/./components/previews/motion/marquee.preview.tsx) | marquee | motion | Tasks and feedback | StatusSummary | StatusSummary | Chat block |
| 24 | [Tabs](../../demo/./components/previews/motion/tabs.preview.tsx) | tabs | motion | Workspace and navigation | TabbedNotes | — | Chat block |
| 25 | [Switch](../../demo/./components/previews/motion/switch.preview.tsx) | switch | motion | Choices and filters | PreferenceToggle | — | Chat block |
| 26 | [Input](../../demo/./components/previews/motion/input.preview.tsx) | input | motion | Choices and filters | Form | Form | Chat block |
| 27 | [Select](../../demo/./components/previews/motion/select.preview.tsx) | select | motion | Choices and filters | Form, ChoicePicker | Form, SegmentFilter, FilterBar | Chat block |
| 28 | [Combobox](../../demo/./components/previews/motion/combobox.preview.tsx) | combobox | motion | Choices and filters | ChoicePicker | — | Chat block |
| 29 | [Multi Select](../../demo/./components/previews/motion/multi-select.preview.tsx) | multi-select | motion | Choices and filters | ChoicePicker | — | Chat block |
| 30 | [Checkbox](../../demo/./components/previews/motion/checkbox.preview.tsx) | checkbox | motion | Choices and filters | Form, TaskChecklist | Form, TaskChecklist | Chat block |
| 31 | [Radio Group](../../demo/./components/previews/motion/radio.preview.tsx) | radio | motion | Choices and filters | ChoicePicker | — | Chat block |
| 32 | [Bottom Sheet](../../demo/./components/previews/motion/bottom-sheet.preview.tsx) | bottom-sheet | motion | Reading and documents | DetailsPanel | — | Chat block |
| 33 | [Pull to Refresh](../../demo/./components/previews/motion/pull-to-refresh.preview.tsx) | pull-to-refresh | motion | Tasks and feedback | — | — | Gallery preview |
| 34 | [Shared Layout Background](../../demo/./components/previews/motion/shared-layout-bg.preview.tsx) | shared-layout-bg | motion | Workspace and navigation | NextStepsMenu | — | Chat block |
| 35 | [Bounce Sidebar](../../demo/./components/previews/motion/bounce-sidebar.preview.tsx) | bounce-sidebar | motion | Reading and documents | TabbedNotes | — | Chat block |
| 36 | [Animated Sidebar](../../demo/./components/previews/motion/animated-sidebar.preview.tsx) | animated-sidebar | motion | Workspace and navigation | — | — | Workspace navigation |
| 37 | [File Tree](../../demo/./components/previews/motion/file-tree.preview.tsx) | file-tree | motion | Reading and documents | FileBrowser | FileBrowser | Chat block |
| 38 | [Preview Rail](../../demo/./components/previews/motion/preview-rail.preview.tsx) | preview-rail | motion | Workspace and navigation | TabbedNotes | — | Chat block |
| 39 | [Dock](../../demo/./components/previews/motion/dock.preview.tsx) | dock | motion | Reading and documents | TabbedNotes | — | Chat block |
| 40 | [Tooltip](../../demo/./components/previews/motion/tooltip.preview.tsx) | tooltip | motion | Reading and documents | Glossary | — | Chat block |
| 41 | [Animated Context Menu](../../demo/./components/previews/motion/context-menu.preview.tsx) | context-menu | motion | Sources and media | ImageGallery | — | Chat block |
| 42 | [Popover](../../demo/./components/previews/motion/popover.preview.tsx) | popover | motion | Reading and documents | DetailsPanel | — | Chat block |
| 43 | [Morphing Modal](../../demo/./components/previews/motion/morphing-modal.preview.tsx) | morphing-modal | motion | Reading and documents | DetailsPanel | — | Chat block |
| 44 | [Center Morph Modal](../../demo/./components/previews/motion/center-morph-modal.preview.tsx) | center-morph-modal | motion | Reading and documents | DetailsPanel | — | Chat block |
| 45 | [Text Animation](../../demo/./components/previews/motion/text-animation.preview.tsx) | text-animation | motion | Visual effects | — | — | Gallery preview |
| 46 | [Number Animation](../../demo/./components/previews/motion/number.preview.tsx) | number | motion | Trends and comparisons | Metric | Metric | Chat block |
| 47 | [Animated Badge](../../demo/./components/previews/motion/animated-badge.preview.tsx) | animated-badge | motion | Tasks and feedback | StatusSummary | StatusSummary | Chat block |
| 48 | [Action Swap](../../demo/./components/previews/motion/action-swap.preview.tsx) | action-swap | motion | Tasks and feedback | StatusSummary | StatusSummary | Chat block |
| 49 | [Animated Toast Stack](../../demo/./components/previews/motion/animated-toast-stack.preview.tsx) | animated-toast-stack | motion | Tasks and feedback | UpdateStack | — | Chat block |
| 50 | [Theme Toggle](../../demo/./components/previews/motion/theme-toggle.preview.tsx) | theme-toggle | motion | Workspace and navigation | — | — | Workspace theme |
| 51 | [Wave Reveal](../../demo/./components/previews/motion/wave-reveal.preview.tsx) | wave-reveal | motion | Visual effects | — | — | Gallery preview |
| 52 | [QR Code](../../demo/./components/previews/motion/qr-code.preview.tsx) | qr-code | motion | Sources and media | LinkCard | — | Chat block |
| 53 | [Bouncy Accordion](../../demo/./components/previews/motion/bouncy-accordion.preview.tsx) | bouncy-accordion | motion | Reading and documents | DetailList | DetailList | Chat block |
| 54 | [Drawer](../../demo/./components/previews/motion/drawer.preview.tsx) | drawer | motion | Reading and documents | DetailsPanel | — | Chat block |
| 55 | [Scroll Animation](../../demo/./components/previews/motion/smooth-scroll.preview.tsx) | scroll-animation | motion | Visual effects | — | — | Gallery preview |
| 56 | [Range Slider](../../demo/./components/previews/motion/range-slider.preview.tsx) | range-slider | motion | Choices and filters | AmountControl | — | Chat block |
| 57 | [Wheel Picker](../../demo/./components/previews/motion/wheel-picker.preview.tsx) | wheel-picker | motion | Choices and filters | ChoicePicker | — | Chat block |
| 58 | [Table](../../demo/./components/previews/motion/table.preview.tsx) | table | motion | Trends and comparisons | DataTable | DataTable | Chat block |
| 59 | [Shader Background](../../demo/./components/previews/motion/shader-background.preview.tsx) | shader-background | motion | Visual effects | — | — | Gallery preview |
| 60 | [Cylinder Carousel](../../demo/./components/previews/motion/cylinder-carousel.preview.tsx) | cylinder-carousel | motion | Sources and media | ImageGallery | — | Chat block |
| 61 | [Loader](../../demo/./components/previews/motion/loader.preview.tsx) | loader | motion | Visual effects | — | — | Dashboard loading, generation and fetch activity |
| 62 | [Line Chart](../../demo/./components/previews/charts/line-chart.preview.tsx) | line-chart | charts | Trends and comparisons | LineChart | LineChart | Chat block |
| 63 | [Bar Chart](../../demo/./components/previews/charts/bar-chart.preview.tsx) | bar-chart | charts | Trends and comparisons | BarChart | BarChart | Chat block |
| 64 | [Sparkline](../../demo/./components/previews/charts/sparkline.preview.tsx) | sparkline | charts | Trends and comparisons | Sparkline | Sparkline | Chat block |
| 65 | [Sankey Chart](../../demo/./components/previews/charts/sankey-chart.preview.tsx) | sankey-chart | charts | Composition and flows | SankeyChart | SankeyChart | Chat block |
| 66 | [Treemap](../../demo/./components/previews/charts/treemap.preview.tsx) | treemap | charts | Composition and flows | Treemap | Treemap | Chat block |
| 67 | [Candlestick Chart](../../demo/./components/previews/charts/candlestick-chart.preview.tsx) | candlestick-chart | charts | Market data | CandlestickChart | CandlestickChart | Chat block |
| 68 | [Donut Chart](../../demo/./components/previews/charts/donut-chart.preview.tsx) | donut-chart | charts | Composition and flows | DonutChart | DonutChart | Chat block |
| 69 | [Volume Profile](../../demo/./components/previews/charts/volume-profile.preview.tsx) | volume-profile | charts | Market data | VolumeProfile | VolumeProfile | Chat block |
| 70 | [Status Bar](../../demo/./components/previews/charts/status-bar.preview.tsx) | status-bar | charts | Trends and comparisons | StatusBar | StatusBar | Chat block |
| 71 | [Composition Chart](../../demo/./components/previews/charts/composition-chart.preview.tsx) | composition-chart | charts | Composition and flows | CompositionChart | CompositionChart | Chat block |
| 72 | [Funnel Chart](../../demo/./components/previews/charts/funnel-chart.preview.tsx) | funnel-chart | charts | Composition and flows | FunnelChart | FunnelChart | Chat block |
| 73 | [Liquidity Heatmap](../../demo/./components/previews/charts/liquidity-heatmap.preview.tsx) | liquidity-heatmap | charts | Market data | LiquidityHeatmap | LiquidityHeatmap | Chat block |
| 74 | [Bump Chart](../../demo/./components/previews/charts/bump-chart.preview.tsx) | bump-chart | charts | Trends and comparisons | BumpChart | BumpChart | Chat block |
| 75 | [Order Book](../../demo/./components/previews/charts/order-book.preview.tsx) | order-book | charts | Market data | OrderBook | OrderBook | Chat block |
| 76 | [Heat Calendar](../../demo/./components/previews/charts/heat-calendar.preview.tsx) | heat-calendar | charts | Trends and comparisons | HeatCalendar | HeatCalendar | Chat block |
| 77 | [Returns Calendar](../../demo/./components/previews/charts/returns-calendar.preview.tsx) | returns-calendar | charts | Market data | ReturnsCalendar | ReturnsCalendar | Chat block |
| 78 | [Price Target Fan](../../demo/./components/previews/charts/price-target-fan.preview.tsx) | price-target-fan | charts | Market data | PriceTargetFan | PriceTargetFan | Chat block |
| 79 | [Crash](../../demo/./components/previews/casino/crash.preview.tsx) | crash | casino | Games and guided activities | GameRound | — | Chat block |
| 80 | [Mines](../../demo/./components/previews/casino/mines.preview.tsx) | mines | casino | Games and guided activities | GameRound | — | Chat block |
| 81 | [Plinko](../../demo/./components/previews/casino/plinko.preview.tsx) | plinko | casino | Games and guided activities | GameRound | — | Chat block |
| 82 | [Slide](../../demo/./components/previews/casino/slide-game.preview.tsx) | slide-game | casino | Games and guided activities | GameRound | — | Chat block |
| 83 | [Like Button](../../demo/./components/previews/micro-interactions/like-button.preview.tsx) | like-button | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 84 | [Bookmark Button](../../demo/./components/previews/micro-interactions/bookmark-button.preview.tsx) | bookmark-button | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 85 | [Upvote Button](../../demo/./components/previews/micro-interactions/upvote-button.preview.tsx) | upvote-button | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 86 | [Copy Button](../../demo/./components/previews/micro-interactions/copy-button.preview.tsx) | copy-button | micro-interactions | Reading and documents | CopyText | — | Chat block |
| 87 | [Text Morph](../../demo/./components/previews/micro-interactions/text-morph.preview.tsx) | text-morph | micro-interactions | Choices and filters | CostPlanner | CostPlanner | Chat block |
| 88 | [Follow Button](../../demo/./components/previews/micro-interactions/follow-button.preview.tsx) | follow-button | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 89 | [Star Rating](../../demo/./components/previews/micro-interactions/star-rating.preview.tsx) | star-rating | micro-interactions | Reading and documents | BookReader | — | Chat block |
| 90 | [Add to Cart](../../demo/./components/previews/micro-interactions/add-to-cart.preview.tsx) | add-to-cart | micro-interactions | Choices and filters | CostPlanner | CostPlanner | Chat block |
| 91 | [Delete Button](../../demo/./components/previews/micro-interactions/delete-button.preview.tsx) | delete-button | micro-interactions | Choices and filters | CostPlanner | CostPlanner | Chat block |
| 92 | [Download Button](../../demo/./components/previews/micro-interactions/download-button.preview.tsx) | download-button | micro-interactions | Reading and documents | FileBrowser | FileBrowser | Chat block |
| 93 | [Send Button](../../demo/./components/previews/micro-interactions/send-button.preview.tsx) | send-button | micro-interactions | Agent messages | — | — | Gallery preview |
| 94 | [Refresh Button](../../demo/./components/previews/micro-interactions/refresh-button.preview.tsx) | refresh-button | micro-interactions | Tasks and feedback | — | — | Reload saved dashboards from Thesys Cloud |
| 95 | [Message Status](../../demo/./components/previews/micro-interactions/message-status.preview.tsx) | message-status | micro-interactions | Agent messages | — | — | Gallery preview |
| 96 | [Notification Bell](../../demo/./components/previews/micro-interactions/notification-bell.preview.tsx) | notification-bell | micro-interactions | Tasks and feedback | UpdateStack | — | Chat block |
| 97 | [Reaction Picker](../../demo/./components/previews/micro-interactions/reaction-picker.preview.tsx) | reaction-picker | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 98 | [Share Button](../../demo/./components/previews/micro-interactions/share-button.preview.tsx) | share-button | micro-interactions | Sources and media | LinkCard | — | Chat block |
| 99 | [Mute Toggle](../../demo/./components/previews/micro-interactions/mute-toggle.preview.tsx) | mute-toggle | micro-interactions | Sound | SoundPalette | — | Chat block |
| 100 | [Lock Toggle](../../demo/./components/previews/micro-interactions/lock-toggle.preview.tsx) | lock-toggle | micro-interactions | Choices and filters | CostPlanner | CostPlanner | Chat block |
| 101 | [Poll Vote](../../demo/./components/previews/micro-interactions/poll-vote.preview.tsx) | poll-vote | micro-interactions | Choices and filters | QuickPoll | — | Chat block |
| 102 | [Status Icon](../../demo/./components/previews/micro-interactions/status-icon.preview.tsx) | status-icon | micro-interactions | Tasks and feedback | StatusSummary | StatusSummary | Chat block |
| 103 | [Confetti](../../demo/./components/previews/micro-interactions/confetti.preview.tsx) | confetti | micro-interactions | Visual effects | GameRound | — | Chat block |
| 104 | [Click Burst](../../demo/./components/previews/micro-interactions/click-burst.preview.tsx) | click-burst | micro-interactions | Tasks and feedback | TaskChecklist | TaskChecklist | Chat block |
| 105 | [Clap Button](../../demo/./components/previews/micro-interactions/clap-button.preview.tsx) | clap-button | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 106 | [Password Reveal](../../demo/./components/previews/micro-interactions/password-reveal.preview.tsx) | password-reveal | micro-interactions | Choices and filters | — | — | Gallery preview |
| 107 | [Task Check](../../demo/./components/previews/micro-interactions/task-check.preview.tsx) | task-check | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 108 | [Resend Button](../../demo/./components/previews/micro-interactions/resend-button.preview.tsx) | resend-button | micro-interactions | Agent messages | — | — | Gallery preview |
| 109 | [Pin Button](../../demo/./components/previews/micro-interactions/pin-button.preview.tsx) | pin-button | micro-interactions | Tasks and feedback | FeedbackActions | — | Chat block |
| 110 | [Back To Top](../../demo/./components/previews/micro-interactions/back-to-top.preview.tsx) | back-to-top | micro-interactions | Workspace and navigation | — | — | Return to the start of a long conversation |
| 111 | [Sound Kit](../../demo/./components/previews/sounds/sound-kit.preview.tsx) | sound-kit | sounds | Sound | SoundPalette | — | Chat block |
| 112 | [Tap Sound](../../demo/./components/previews/sounds/tap-sound.preview.tsx) | tap-sound | sounds | Sound | SoundPalette | — | Chat block |
| 113 | [Press Sound](../../demo/./components/previews/sounds/press-sound.preview.tsx) | press-sound | sounds | Sound | SoundPalette | — | Chat block |
| 114 | [Type Sound](../../demo/./components/previews/sounds/type-sound.preview.tsx) | type-sound | sounds | Sound | SoundPalette | — | Chat block |
| 115 | [Select Sound](../../demo/./components/previews/sounds/select-sound.preview.tsx) | select-sound | sounds | Sound | SoundPalette | — | Chat block |
| 116 | [Toggle Sound](../../demo/./components/previews/sounds/toggle-sound.preview.tsx) | toggle-sound | sounds | Sound | SoundPalette | — | Chat block |
| 117 | [Open Sound](../../demo/./components/previews/sounds/open-sound.preview.tsx) | open-sound | sounds | Sound | SoundPalette | — | Chat block |
| 118 | [Close Sound](../../demo/./components/previews/sounds/close-sound.preview.tsx) | close-sound | sounds | Sound | SoundPalette | — | Chat block |
| 119 | [Navigate Sound](../../demo/./components/previews/sounds/navigate-sound.preview.tsx) | navigate-sound | sounds | Sound | SoundPalette | — | Chat block |
| 120 | [Success Sound](../../demo/./components/previews/sounds/success-sound.preview.tsx) | success-sound | sounds | Sound | SoundPalette | — | Chat block |
| 121 | [Error Sound](../../demo/./components/previews/sounds/error-sound.preview.tsx) | error-sound | sounds | Sound | SoundPalette | — | Chat block |
| 122 | [Warning Sound](../../demo/./components/previews/sounds/warning-sound.preview.tsx) | warning-sound | sounds | Sound | SoundPalette | — | Chat block |
| 123 | [Notify Sound](../../demo/./components/previews/sounds/notify-sound.preview.tsx) | notify-sound | sounds | Sound | SoundPalette | — | Chat block |
| 124 | [Copy Sound](../../demo/./components/previews/sounds/copy-sound.preview.tsx) | copy-sound | sounds | Sound | SoundPalette | — | Chat block |
| 125 | [Delete Sound](../../demo/./components/previews/sounds/delete-sound.preview.tsx) | delete-sound | sounds | Sound | SoundPalette | — | Chat block |
| 126 | [Drop Sound](../../demo/./components/previews/sounds/drop-sound.preview.tsx) | drop-sound | sounds | Sound | SoundPalette | — | Chat block |
| 127 | [Tick Sound](../../demo/./components/previews/sounds/tick-sound.preview.tsx) | tick-sound | sounds | Sound | SoundPalette | — | Chat block |
| 128 | [Bell Sound](../../demo/./components/previews/sounds/bell-sound.preview.tsx) | bell-sound | sounds | Sound | SoundPalette | — | Chat block |
| 129 | [Bubble Sound](../../demo/./components/previews/sounds/bubble-sound.preview.tsx) | bubble-sound | sounds | Sound | SoundPalette | — | Chat block |
| 130 | [Burst Sound](../../demo/./components/previews/sounds/burst-sound.preview.tsx) | burst-sound | sounds | Sound | SoundPalette | — | Chat block |
| 131 | [Buzz Sound](../../demo/./components/previews/sounds/buzz-sound.preview.tsx) | buzz-sound | sounds | Sound | SoundPalette | — | Chat block |
| 132 | [Camera Sound](../../demo/./components/previews/sounds/camera-sound.preview.tsx) | camera-sound | sounds | Sound | SoundPalette | — | Chat block |
| 133 | [Check Sound](../../demo/./components/previews/sounds/check-sound.preview.tsx) | check-sound | sounds | Sound | SoundPalette | — | Chat block |
| 134 | [Chime Sound](../../demo/./components/previews/sounds/chime-sound.preview.tsx) | chime-sound | sounds | Sound | SoundPalette | — | Chat block |
| 135 | [Coin Sound](../../demo/./components/previews/sounds/coin-sound.preview.tsx) | coin-sound | sounds | Sound | SoundPalette | — | Chat block |
| 136 | [Collapse Sound](../../demo/./components/previews/sounds/collapse-sound.preview.tsx) | collapse-sound | sounds | Sound | SoundPalette | — | Chat block |
| 137 | [Connect Sound](../../demo/./components/previews/sounds/connect-sound.preview.tsx) | connect-sound | sounds | Sound | SoundPalette | — | Chat block |
| 138 | [Disconnect Sound](../../demo/./components/previews/sounds/disconnect-sound.preview.tsx) | disconnect-sound | sounds | Sound | SoundPalette | — | Chat block |
| 139 | [Dismiss Sound](../../demo/./components/previews/sounds/dismiss-sound.preview.tsx) | dismiss-sound | sounds | Sound | SoundPalette | — | Chat block |
| 140 | [Dock Sound](../../demo/./components/previews/sounds/dock-sound.preview.tsx) | dock-sound | sounds | Sound | SoundPalette | — | Chat block |
| 141 | [Expand Sound](../../demo/./components/previews/sounds/expand-sound.preview.tsx) | expand-sound | sounds | Sound | SoundPalette | — | Chat block |
| 142 | [Heart Sound](../../demo/./components/previews/sounds/heart-sound.preview.tsx) | heart-sound | sounds | Sound | SoundPalette | — | Chat block |
| 143 | [Lift Sound](../../demo/./components/previews/sounds/lift-sound.preview.tsx) | lift-sound | sounds | Sound | SoundPalette | — | Chat block |
| 144 | [Lock Sound](../../demo/./components/previews/sounds/lock-sound.preview.tsx) | lock-sound | sounds | Sound | SoundPalette | — | Chat block |
| 145 | [Ping Sound](../../demo/./components/previews/sounds/ping-sound.preview.tsx) | ping-sound | sounds | Sound | SoundPalette | — | Chat block |
| 146 | [Pop Sound](../../demo/./components/previews/sounds/pop-sound.preview.tsx) | pop-sound | sounds | Sound | SoundPalette | — | Chat block |
| 147 | [Receive Sound](../../demo/./components/previews/sounds/receive-sound.preview.tsx) | receive-sound | sounds | Sound | SoundPalette | — | Chat block |
| 148 | [Refresh Sound](../../demo/./components/previews/sounds/refresh-sound.preview.tsx) | refresh-sound | sounds | Sound | SoundPalette | — | Chat block |
| 149 | [Reveal Sound](../../demo/./components/previews/sounds/reveal-sound.preview.tsx) | reveal-sound | sounds | Sound | SoundPalette | — | Chat block |
| 150 | [Send Sound](../../demo/./components/previews/sounds/send-sound.preview.tsx) | send-sound | sounds | Sound | SoundPalette | — | Chat block |
| 151 | [Shutter Sound](../../demo/./components/previews/sounds/shutter-sound.preview.tsx) | shutter-sound | sounds | Sound | SoundPalette | — | Chat block |
| 152 | [Snap Sound](../../demo/./components/previews/sounds/snap-sound.preview.tsx) | snap-sound | sounds | Sound | SoundPalette | — | Chat block |
| 153 | [Star Sound](../../demo/./components/previews/sounds/star-sound.preview.tsx) | star-sound | sounds | Sound | SoundPalette | — | Chat block |
| 154 | [Swipe Sound](../../demo/./components/previews/sounds/swipe-sound.preview.tsx) | swipe-sound | sounds | Sound | SoundPalette | — | Chat block |
| 155 | [Switch Sound](../../demo/./components/previews/sounds/switch-sound.preview.tsx) | switch-sound | sounds | Sound | SoundPalette | — | Chat block |
| 156 | [Timer Sound](../../demo/./components/previews/sounds/timer-sound.preview.tsx) | timer-sound | sounds | Sound | SoundPalette | — | Chat block |
| 157 | [Trash Sound](../../demo/./components/previews/sounds/trash-sound.preview.tsx) | trash-sound | sounds | Sound | SoundPalette | — | Chat block |
| 158 | [Unlock Sound](../../demo/./components/previews/sounds/unlock-sound.preview.tsx) | unlock-sound | sounds | Sound | SoundPalette | — | Chat block |
| 159 | [Whisper Sound](../../demo/./components/previews/sounds/whisper-sound.preview.tsx) | whisper-sound | sounds | Sound | SoundPalette | — | Chat block |
| 160 | [Voice Orb](../../demo/./components/previews/agents/voice-orb.preview.tsx) | voice-orb | agents | Agent messages | — | — | Gallery preview |
| 161 | [Voice Note](../../demo/./components/previews/agents/voice-note.preview.tsx) | voice-note | agents | Agent messages | — | — | Gallery preview |
| 162 | [Context Meter](../../demo/./components/previews/agents/context-meter.preview.tsx) | context-meter | agents | Agent messages | ContextUsage | ContextUsage | Chat block |
| 163 | [Message Bubble](../../demo/./components/previews/agents/message-bubble.preview.tsx) | message-bubble | agents | Agent messages | — | — | User message |
| 164 | [Message](../../demo/./components/previews/agents/message.preview.tsx) | message | agents | Agent messages | — | — | Conversation turn |
| 165 | [Message Scroller](../../demo/./components/previews/agents/message-scroller.preview.tsx) | message-scroller | agents | Agent messages | — | — | Message history |
| 166 | [Prompt Input](../../demo/./components/previews/agents/prompt-input.preview.tsx) | prompt-input | agents | Agent messages | — | — | Chat composer |
| 167 | [Todo List](../../demo/./components/previews/agents/todo-list.preview.tsx) | todo-list | agents | Tasks and feedback | TaskProgress | — | Chat block |
| 168 | [Code Block](../../demo/./components/previews/agents/code-block.preview.tsx) | code-block | agents | Reading and documents | CodeSnippet | — | Chat block |
| 169 | [Approval Card](../../demo/./components/previews/agents/approval-card-question.preview.tsx) | approval-card | agents | Games and guided activities | Activity, ReviewQuestions | — | Chat block |
| 170 | [File Diff](../../demo/./components/previews/agents/file-diff.preview.tsx) | file-diff | agents | Reading and documents | FileChanges | — | Chat block |
| 171 | [Tool Result](../../demo/./components/previews/agents/tool-result-terminal.preview.tsx) | tool-result | agents | Agent messages | — | — | Actual tool call results in the conversation |
| 172 | [Streaming Response](../../demo/./components/previews/agents/streaming-response.preview.tsx) | streaming-response | agents | Agent messages | — | — | Streaming answer |
| 173 | [Image Generation](../../demo/./components/previews/agents/image-generation.preview.tsx) | image-generation | agents | Sources and media | — | — | Gallery preview |
| 174 | [Tool Approval](../../demo/./components/previews/agents/tool-approval.preview.tsx) | tool-approval | agents | Agent messages | — | — | Gallery preview |
| 175 | [Citations](../../demo/./components/previews/agents/citations.preview.tsx) | citations | agents | Sources and media | SourceList | — | Chat block |
| 176 | [Agent Activity](../../demo/./components/previews/agents/agent-activity.preview.tsx) | agent-activity | agents | Agent messages | — | — | Agent tool and run events |
| 177 | [Agent Loading States](../../demo/./components/previews/agents/reasoning-text.preview.tsx) | loading-states | agents | Agent messages | — | — | Agent phases in Chat and Travel |
| 178 | [AI Sidebar](../../demo/./components/previews/agents/ai-sidebar.preview.tsx) | ai-sidebar | agents | Agent messages | — | — | Gallery preview |
| 179 | [Chat App](../../demo/./components/previews/agents/chat-app.preview.tsx) | chat-app | agents | Agent messages | — | — | Workspace chat shell |
| 180 | [Infinite Masonry](../../demo/./components/previews/blocks/infinite-masonry.preview.tsx) | infinite-masonry | blocks | Sources and media | MediaBoard | MediaBoard | Chat block |
| 181 | [Notification Stack](../../demo/./components/previews/blocks/notification-stack.preview.tsx) | notification-stack | blocks | Tasks and feedback | UpdateStack | — | Chat block |
| 182 | [Project Folder](../../demo/./components/previews/blocks/project-folder.preview.tsx) | project-folder | blocks | Reading and documents | DocumentFolder | — | Chat block |
| 183 | [Card Folder](../../demo/./components/previews/blocks/card-folder.preview.tsx) | card-folder | blocks | Reading and documents | Activity | — | Chat block |
| 184 | [Fixtures](../../demo/./components/previews/blocks/knockout-bracket.preview.tsx) | knockout-bracket | blocks | Games and guided activities | TournamentBracket | TournamentBracket | Chat block |
| 185 | [Availability Scheduler](../../demo/./components/previews/blocks/availability-scheduler.preview.tsx) | availability-scheduler | blocks | Travel and schedules | WeeklyHours | — | Chat block |
| 186 | [Flight Seat Map](../../demo/./components/previews/blocks/flight-seat-map.preview.tsx) | flight-seat-map | blocks | Travel and schedules | Activity | — | Chat block |
| 187 | [Multi-chain Swap](../../demo/./components/previews/blocks/swap.preview.tsx) | swap | blocks | Choices and filters | — | — | Gallery preview |
| 188 | [Dynamic Island](../../demo/./components/previews/blocks/dynamic-island.preview.tsx) | dynamic-island | blocks | Visual effects | — | — | Gallery preview |
| 189 | [Command Palette](../../demo/./components/previews/blocks/command-palette.preview.tsx) | command-palette | blocks | Workspace and navigation | NextStepsMenu | — | Chat block |
| 190 | [Morphing Search](../../demo/./components/previews/blocks/morphing-search.preview.tsx) | morphing-search | blocks | Workspace and navigation | RecordBrowser | RecordBrowser | Chat block |
| 191 | [Expandable Action Bar](../../demo/./components/previews/blocks/expandable-action-bar.preview.tsx) | expandable-action-bar | blocks | Workspace and navigation | NextStepsMenu | — | Chat block |
| 192 | [Overflow Actions](../../demo/./components/previews/blocks/overflow-actions.preview.tsx) | overflow-actions | blocks | Workspace and navigation | NextStepsMenu | — | Chat block |
| 193 | [Expandable Tabs](../../demo/./components/previews/blocks/expandable-tabs.preview.tsx) | expandable-tabs | blocks | Workspace and navigation | TabbedNotes | — | Chat block |
| 194 | [Morphing Tabs](../../demo/./components/previews/blocks/morphing-tabs.preview.tsx) | morphing-tabs | blocks | Workspace and navigation | TabbedNotes | — | Chat block |
| 195 | [Swipe Deck](../../demo/./components/previews/blocks/swipe-deck.preview.tsx) | swipe-deck | blocks | Choices and filters | ShortlistDeck | — | Chat block |
| 196 | [Swipeable List](../../demo/./components/previews/blocks/swipeable-list.preview.tsx) | swipeable-list | blocks | Tasks and feedback | TaskChecklist | TaskChecklist | Chat block |
| 197 | [File Upload](../../demo/./components/previews/blocks/file-upload.preview.tsx) | file-upload | blocks | Reading and documents | — | — | Gallery preview |
| 198 | [Prediction Market](../../demo/./components/previews/blocks/prediction-market.preview.tsx) | prediction-market | blocks | Games and guided activities | — | — | Gallery preview |
| 199 | [Wallet Card](../../demo/./components/previews/blocks/wallet-card.preview.tsx) | wallet-card | blocks | Choices and filters | — | — | Gallery preview |
| 200 | [OTP Input](../../demo/./components/previews/blocks/otp-input.preview.tsx) | otp-input | blocks | Choices and filters | — | — | Gallery preview |
| 201 | [Sign Up Form](../../demo/./components/previews/blocks/signup-form.preview.tsx) | signup-form | blocks | Choices and filters | — | — | Gallery preview |
| 202 | [Card Dealer](../../demo/./components/previews/blocks/card-dealer.preview.tsx) | card-dealer | blocks | Games and guided activities | Activity | — | Chat block |
| 203 | [Bloom Menu](../../demo/./components/previews/blocks/bloom-menu.preview.tsx) | bloom-menu | blocks | Workspace and navigation | NextStepsMenu | — | Chat block |
| 204 | [Feedback Widget](../../demo/./components/previews/blocks/feedback-widget.preview.tsx) | feedback-widget | blocks | Tasks and feedback | FeedbackActions | — | Chat block |
| 205 | [404 / Not Found](../../demo/./components/previews/blocks/not-found-glitch.preview.tsx) | not-found | blocks | Workspace and navigation | — | — | Gallery preview |
| 206 | [Approval Card Question (local variant)](../../demo/./components/previews/agents/approval-card-question.preview.tsx) | approval-card-question | agents | Games and guided activities | Activity, ReviewQuestions | — | Chat block |

## Schema structure and prompts

| Component | Kit | Schema definition | Model-facing signature |
|---|---|---|---|
| Activity | Chat | [lib/Activity/schema.ts](../../src/lib/Activity/schema.ts) | `Activity(state: {step: "flights", route: {from: string, to: string}, options: {id: string, departure: string, arrival: string, fare: number, taken: string[]}[], preference?: "window" \| "aisle" \| "extra-legroom", date?: string, flight?: string} \| {step: "cabin", route: {from: string, to: string}, options: {id: string, departure: string, arrival: string, fare: number, taken: string[]}[], preference?: "window" \| "aisle" \| "extra-legroom", flight: string, date: string} \| {step: "review", route: {from: string, to: string}, options: {id: string, departure: string, arrival: string, fare: number, taken: string[]}[], preference?: "window" \| "aisle" \| "extra-legroom", flight: string, date: string, seat: string} \| {step: "pass", route: {from: string, to: string}, options: {id: string, departure: string, arrival: string, fare: number, taken: string[]}[], preference?: "window" \| "aisle" \| "extra-legroom", flight: string, date: string, seat: string} \| {step: "game", cards: number[], score: number, last: string})` |
| AmountControl | Chat | [lib/AmountControl/schema.ts](../../src/lib/AmountControl/schema.ts) | `AmountControl(title: string, min: number, max: number, initial: number, step: number, unit: string, style?: "slider" \| "stepper")` |
| BarChart | Chat, Dashboard | [lib/BarChart/schema.ts](../../src/lib/BarChart/schema.ts) | `BarChart(title: string, categories: string[], series: {name: string, values: number[]}[], unit: string)` |
| BookReader | Chat | [lib/BookReader/schema.ts](../../src/lib/BookReader/schema.ts) | `BookReader(book: {title: string, author: string, source: "catalog" \| "provided" \| "original", catalogId?: number, sections?: {heading: string, text: string}[]})` |
| Brief | Chat | [lib/Brief/schema.ts](../../src/lib/Brief/schema.ts) | `Brief(title: string, steps: string[])` |
| BumpChart | Chat, Dashboard | [lib/BumpChart/schema.ts](../../src/lib/BumpChart/schema.ts) | `BumpChart(title: string, periods: string[], series: {name: string, ranks: number[]}[])` |
| CandlestickChart | Chat, Dashboard | [lib/CandlestickChart/schema.ts](../../src/lib/CandlestickChart/schema.ts) | `CandlestickChart(title: string, candles: {label: string, open: number, high: number, low: number, close: number, volume: number}[])` |
| ChoicePicker | Chat | [lib/ChoicePicker/schema.ts](../../src/lib/ChoicePicker/schema.ts) | `ChoicePicker(title: string, options: string[], style: "list" \| "menu" \| "wheel" \| "arc" \| "search" \| "multiple")` |
| CodeSnippet | Chat | [lib/CodeSnippet/schema.ts](../../src/lib/CodeSnippet/schema.ts) | `CodeSnippet(title: string, code: string, language: "bash" \| "diff" \| "json" \| "text" \| "tsx" \| "typescript")` |
| ColorChoice | Chat | [lib/ColorChoice/schema.ts](../../src/lib/ColorChoice/schema.ts) | `ColorChoice(title: string, initial: string, swatches: {label: string, hex: string}[])` |
| ComponentExamples | Chat | [lib/ComponentExamples/schema.ts](../../src/lib/ComponentExamples/schema.ts) | `ComponentExamples(names: string[])` |
| CompositionChart | Chat, Dashboard | [lib/CompositionChart/schema.ts](../../src/lib/CompositionChart/schema.ts) | `CompositionChart(title: string, periods: string[], series: {name: string, values: number[]}[], unit: string)` |
| ContextUsage | Chat, Dashboard | [lib/ContextUsage/schema.ts](../../src/lib/ContextUsage/schema.ts) | `ContextUsage(title: string, limit: number, segments: {label: string, tokens: number}[])` |
| Conversation | Chat | [lib/chat/library.tsx](../../src/lib/chat/library.tsx) | `Conversation(blocks: (Activity \| ComponentExamples \| Destination \| Forecast \| StayComparison \| Brief \| Markdown \| Timeline \| Form \| FollowUp \| PathLinks \| CostPlanner \| ContextUsage \| MediaBoard \| FileBrowser \| TournamentBracket \| RecordBrowser \| StatusSummary \| TeamRoster \| Metric \| LineChart \| BarChart \| CompositionChart \| FunnelChart \| DonutChart \| Treemap \| SankeyChart \| DataTable \| Sparkline \| BumpChart \| CandlestickChart \| HeatCalendar \| LiquidityHeatmap \| OrderBook \| PriceTargetFan \| ReturnsCalendar \| StatusBar \| VolumeProfile \| DetailList \| TaskChecklist \| NextStepsMenu \| SavedDashboards \| GameRound \| DateWindow \| AmountControl \| PreferenceToggle \| DetailsPanel \| UpdateStack \| DocumentFolder \| ReviewQuestions \| Glossary \| ColorChoice \| CopyText \| FileChanges \| RankedList \| FeedbackActions \| Notice \| TaskProgress \| ShortlistDeck \| WeeklyHours \| ChoicePicker \| SourceList \| ImageGallery \| ImageComparison \| CodeSnippet \| TabbedNotes \| LinkCard \| SoundPalette \| QuickPoll \| ReadingShelf \| BookReader)[])` |
| CopyText | Chat | [lib/CopyText/schema.ts](../../src/lib/CopyText/schema.ts) | `CopyText(title: string, text: string)` |
| CostPlanner | Chat, Dashboard | [lib/CostPlanner/schema.ts](../../src/lib/CostPlanner/schema.ts) | `CostPlanner(title: string, currency: string, items: {label: string, unitPrice: number, quantity: number, limit?: number}[])` |
| Dashboard | Dashboard | [lib/dashboard/library.tsx](../../src/lib/dashboard/library.tsx) | `Dashboard(title: string, children: (Section \| Markdown \| Timeline \| Form \| FollowUp \| PathLinks \| CostPlanner \| ContextUsage \| MediaBoard \| FileBrowser \| TournamentBracket \| RecordBrowser \| StatusSummary \| TeamRoster \| Metric \| LineChart \| BarChart \| CompositionChart \| FunnelChart \| DonutChart \| Treemap \| SankeyChart \| DataTable \| Sparkline \| BumpChart \| CandlestickChart \| HeatCalendar \| LiquidityHeatmap \| OrderBook \| PriceTargetFan \| ReturnsCalendar \| StatusBar \| VolumeProfile \| DetailList \| TaskChecklist \| FilterBar \| SegmentFilter)[])` |
| DataTable | Chat, Dashboard | [lib/DataTable/schema.ts](../../src/lib/DataTable/schema.ts) | `DataTable(title: string, columns: string[], rows: (string \| number)[][])` |
| DateWindow | Chat | [lib/DateWindow/schema.ts](../../src/lib/DateWindow/schema.ts) | `DateWindow(title: string, from: string, to: string)` |
| Destination | Chat | [lib/Destination/schema.ts](../../src/lib/Destination/schema.ts) | `Destination(name: string, region: string, latitude: number, longitude: number)` |
| DetailList | Chat, Dashboard | [lib/DetailList/schema.ts](../../src/lib/DetailList/schema.ts) | `DetailList(title: string, items: {title: string, detail: string}[])` |
| DetailsPanel | Chat | [lib/DetailsPanel/schema.ts](../../src/lib/DetailsPanel/schema.ts) | `DetailsPanel(title: string, text: string, style: "drawer" \| "sheet" \| "dialog" \| "center" \| "popover")` |
| DocumentFolder | Chat | [lib/DocumentFolder/schema.ts](../../src/lib/DocumentFolder/schema.ts) | `DocumentFolder(title: string, description: string, documents: {title: string, text: string}[])` |
| DonutChart | Chat, Dashboard | [lib/DonutChart/schema.ts](../../src/lib/DonutChart/schema.ts) | `DonutChart(title: string, items: {label: string, value: number}[])` |
| FeedbackActions | Chat | [lib/FeedbackActions/schema.ts](../../src/lib/FeedbackActions/schema.ts) | `FeedbackActions(title: string, actions: "like" \| "bookmark" \| "pin" \| "follow" \| "upvote" \| "clap" \| "reaction" \| "check" \| "comment"[], votes?: number)` |
| FileBrowser | Chat, Dashboard | [lib/FileBrowser/schema.ts](../../src/lib/FileBrowser/schema.ts) | `FileBrowser(title: string, folders: {name: string, files: {name: string, text: string}[]}[])` |
| FileChanges | Chat | [lib/FileChanges/schema.ts](../../src/lib/FileChanges/schema.ts) | `FileChanges(title: string, lines: {type: "added" \| "removed" \| "context", content: string, oldLine?: number, newLine?: number}[])` |
| FilterBar | Dashboard | [lib/dashboard/library.tsx](../../src/lib/dashboard/library.tsx) | `FilterBar()` |
| FollowUp | Chat, Dashboard | [lib/FollowUp/schema.ts](../../src/lib/FollowUp/schema.ts) | `FollowUp(label: string, action?: @DraftQuestion \| @ApplyChoice)` |
| Forecast | Chat | [lib/Forecast/schema.ts](../../src/lib/Forecast/schema.ts) | `Forecast(place: string, days: {date: string, low?: number, high?: number}[])` |
| Form | Chat, Dashboard | [lib/Form/schema.ts](../../src/lib/Form/schema.ts) | `Form(title: string, fields: ({name: string, label: string, required?: boolean, type: "date", initial?: string} \| {name: string, label: string, required?: boolean, type: "text", initial?: string} \| {name: string, label: string, required?: boolean, type: "number", initial?: number} \| {name: string, label: string, required?: boolean, type: "select", options: string[], initial?: string} \| {name: string, label: string, required?: boolean, type: "checkbox", initial?: boolean})[], submitLabel: string, intent: "reply" \| "updateDashboard")` |
| FunnelChart | Chat, Dashboard | [lib/FunnelChart/schema.ts](../../src/lib/FunnelChart/schema.ts) | `FunnelChart(title: string, stages: {label: string, value: number}[], unit: string)` |
| GameRound | Chat | [lib/GameRound/schema.ts](../../src/lib/GameRound/schema.ts) | `GameRound(title: string, game: "plinko" \| "mines" \| "slide" \| "crash", slots?: string[], accent?: "none" \| "confetti")` |
| Glossary | Chat | [lib/Glossary/schema.ts](../../src/lib/Glossary/schema.ts) | `Glossary(title: string, terms: {term: string, definition: string, hint?: string}[])` |
| HeatCalendar | Chat, Dashboard | [lib/HeatCalendar/schema.ts](../../src/lib/HeatCalendar/schema.ts) | `HeatCalendar(title: string, unit: string, days: {date: string, count: number}[])` |
| ImageComparison | Chat | [lib/ImageComparison/schema.ts](../../src/lib/ImageComparison/schema.ts) | `ImageComparison(title: string, before: string, after: string, beforeLabel: string, afterLabel: string)` |
| ImageGallery | Chat | [lib/ImageGallery/schema.ts](../../src/lib/ImageGallery/schema.ts) | `ImageGallery(title: string, images: {alt: string, src: string, page?: string, thumbnail?: string, width?: number, height?: number}[], layout?: "carousel" \| "grid")` |
| LineChart | Chat, Dashboard | [lib/LineChart/schema.ts](../../src/lib/LineChart/schema.ts) | `LineChart(title: string, categories: string[], series: {name: string, values: number[]}[], unit: string)` |
| LinkCard | Chat | [lib/LinkCard/schema.ts](../../src/lib/LinkCard/schema.ts) | `LinkCard(title: string, url: string)` |
| LiquidityHeatmap | Chat, Dashboard | [lib/LiquidityHeatmap/schema.ts](../../src/lib/LiquidityHeatmap/schema.ts) | `LiquidityHeatmap(title: string, unit: string, snapshots: {label: string, levels: {price: number, size: number}[], price?: number}[])` |
| Markdown | Chat, Dashboard | [lib/Markdown/schema.ts](../../src/lib/Markdown/schema.ts) | `Markdown(text: string)` |
| MediaBoard | Chat, Dashboard | [lib/MediaBoard/schema.ts](../../src/lib/MediaBoard/schema.ts) | `MediaBoard(title: string, images: {caption: string, src: string, width: number, height: number, page?: string}[], accent?: "flat" \| "tilt")` |
| Metric | Chat, Dashboard | [lib/Metric/schema.ts](../../src/lib/Metric/schema.ts) | `Metric(title: string, value?: number, format: "number" \| "percent", comparison?: string, trend?: number[], accent?: "neutral" \| "info" \| "success" \| "warning" \| "danger")` |
| NextStepsMenu | Chat | [lib/NextStepsMenu/schema.ts](../../src/lib/NextStepsMenu/schema.ts) | `NextStepsMenu(title: string, options: {label: string, question: string}[], style?: "menu" \| "bar" \| "overflow" \| "grid" \| "palette" \| "chips" \| "rows")` |
| Notice | Chat | [lib/Notice/schema.ts](../../src/lib/Notice/schema.ts) | `Notice(title: string, message: string, tone: "info" \| "success" \| "warning" \| "destructive")` |
| OrderBook | Chat, Dashboard | [lib/OrderBook/schema.ts](../../src/lib/OrderBook/schema.ts) | `OrderBook(title: string, bids: {price: number, size: number}[], asks: {price: number, size: number}[], baseSymbol: string, quoteSymbol: string)` |
| PathLinks | Chat, Dashboard | [lib/PathLinks/schema.ts](../../src/lib/PathLinks/schema.ts) | `PathLinks(title: string, path: {label: string, url?: string}[])` |
| PreferenceToggle | Chat | [lib/PreferenceToggle/schema.ts](../../src/lib/PreferenceToggle/schema.ts) | `PreferenceToggle(title: string, enabled: boolean)` |
| PriceTargetFan | Chat, Dashboard | [lib/PriceTargetFan/schema.ts](../../src/lib/PriceTargetFan/schema.ts) | `PriceTargetFan(title: string, current: number, targets: {key: string, price: number, analysts: number}[], history: {date: string, price: number}[], horizon?: string)` |
| QuickPoll | Chat | [lib/QuickPoll/schema.ts](../../src/lib/QuickPoll/schema.ts) | `QuickPoll(title: string, choices: {label: string, votes: number}[])` |
| RankedList | Chat | [lib/RankedList/schema.ts](../../src/lib/RankedList/schema.ts) | `RankedList(title: string, items: {id: string, label: string}[])` |
| ReadingShelf | Chat | [lib/ReadingShelf/schema.ts](../../src/lib/ReadingShelf/schema.ts) | `ReadingShelf(title: string, books: {title: string, author: string, source: "catalog" \| "provided" \| "original", catalogId?: number, sections?: {heading: string, text: string}[]}[])` |
| RecordBrowser | Chat, Dashboard | [lib/RecordBrowser/schema.ts](../../src/lib/RecordBrowser/schema.ts) | `RecordBrowser(title: string, records: {label: string, detail: string}[])` |
| ReturnsCalendar | Chat, Dashboard | [lib/ReturnsCalendar/schema.ts](../../src/lib/ReturnsCalendar/schema.ts) | `ReturnsCalendar(title: string, years: {year: number, months: number[]}[])` |
| ReviewQuestions | Chat | [lib/ReviewQuestions/schema.ts](../../src/lib/ReviewQuestions/schema.ts) | `ReviewQuestions(title: string, questions: {question: string, options: string[], multiple: boolean, allowCustom: boolean}[])` |
| SankeyChart | Chat, Dashboard | [lib/SankeyChart/schema.ts](../../src/lib/SankeyChart/schema.ts) | `SankeyChart(title: string, links: {source: string, target: string, value: number}[])` |
| SavedDashboards | Chat | [lib/SavedDashboards/schema.ts](../../src/lib/SavedDashboards/schema.ts) | `SavedDashboards(dashboards: {id: string, name: string}[])` |
| Section | Dashboard | [lib/dashboard/library.tsx](../../src/lib/dashboard/library.tsx) | `Section(heading: string, panels: (Markdown \| Timeline \| Form \| FollowUp \| PathLinks \| CostPlanner \| ContextUsage \| MediaBoard \| FileBrowser \| TournamentBracket \| RecordBrowser \| StatusSummary \| TeamRoster \| Metric \| LineChart \| BarChart \| CompositionChart \| FunnelChart \| DonutChart \| Treemap \| SankeyChart \| DataTable \| Sparkline \| BumpChart \| CandlestickChart \| HeatCalendar \| LiquidityHeatmap \| OrderBook \| PriceTargetFan \| ReturnsCalendar \| StatusBar \| VolumeProfile \| DetailList \| TaskChecklist \| FilterBar \| SegmentFilter)[])` |
| SegmentFilter | Dashboard | [segment-filter.tsx](../../src/segment-filter.tsx) | `SegmentFilter(label: string, value: $binding<string>, options: string[])` |
| ShortlistDeck | Chat | [lib/ShortlistDeck/schema.ts](../../src/lib/ShortlistDeck/schema.ts) | `ShortlistDeck(title: string, cards: {id: string, label: string, detail: string}[])` |
| SoundPalette | Chat | [lib/SoundPalette/schema.ts](../../src/lib/SoundPalette/schema.ts) | `SoundPalette(title: string, cues: {sound: "bell" \| "bubble" \| "burst" \| "buzz" \| "camera" \| "check" \| "chime" \| "close" \| "coin" \| "collapse" \| "connect" \| "copy" \| "delete" \| "disconnect" \| "dismiss" \| "dock" \| "drop" \| "error" \| "expand" \| "heart" \| "lift" \| "lock" \| "navigate" \| "notify" \| "open" \| "ping" \| "pop" \| "press" \| "receive" \| "refresh" \| "reveal" \| "select" \| "send" \| "shutter" \| "snap" \| "star" \| "success" \| "swipe" \| "switch" \| "tap" \| "tick" \| "timer" \| "toggle" \| "trash" \| "type" \| "unlock" \| "warning" \| "whisper", label: string}[])` |
| SourceList | Chat | [lib/SourceList/schema.ts](../../src/lib/SourceList/schema.ts) | `SourceList(title: string, sources: {label: string, url: string}[])` |
| Sparkline | Chat, Dashboard | [lib/Sparkline/schema.ts](../../src/lib/Sparkline/schema.ts) | `Sparkline(title: string, values: number[], labels?: string[])` |
| StatusBar | Chat, Dashboard | [lib/StatusBar/schema.ts](../../src/lib/StatusBar/schema.ts) | `StatusBar(title: string, periods: {label: string, status: "operational" \| "degraded" \| "outage" \| "maintenance" \| "unknown", description?: string}[])` |
| StatusSummary | Chat, Dashboard | [lib/StatusSummary/schema.ts](../../src/lib/StatusSummary/schema.ts) | `StatusSummary(title: string, items: {label: string, status: "neutral" \| "info" \| "success" \| "warning" \| "danger" \| "loading", detail?: string}[], style?: "list" \| "ticker")` |
| StayComparison | Chat | [lib/StayComparison/schema.ts](../../src/lib/StayComparison/schema.ts) | `StayComparison(city: string, options: {name: string, bestFor: string, tradeoff: string}[])` |
| TabbedNotes | Chat | [lib/TabbedNotes/schema.ts](../../src/lib/TabbedNotes/schema.ts) | `TabbedNotes(title: string, items: {label: string, body: string}[], style?: "tabs" \| "reorder" \| "compact" \| "rail" \| "sidebar" \| "dock")` |
| TaskChecklist | Chat, Dashboard | [lib/TaskChecklist/schema.ts](../../src/lib/TaskChecklist/schema.ts) | `TaskChecklist(title: string, items: {id: string, label: string, done: boolean}[], style?: "list" \| "swipe")` |
| TaskProgress | Chat | [lib/TaskProgress/schema.ts](../../src/lib/TaskProgress/schema.ts) | `TaskProgress(title: string, tasks: {title: string, status: "pending" \| "in-progress" \| "completed" \| "cancelled"}[])` |
| TeamRoster | Chat, Dashboard | [lib/TeamRoster/schema.ts](../../src/lib/TeamRoster/schema.ts) | `TeamRoster(title: string, members: {name: string, role?: string, photo?: string}[])` |
| Timeline | Chat, Dashboard | [lib/Timeline/schema.ts](../../src/lib/Timeline/schema.ts) | `Timeline(title: string, events: {id: string, date: string, title: string, detail: string, label?: string}[])` |
| TournamentBracket | Chat, Dashboard | [lib/TournamentBracket/schema.ts](../../src/lib/TournamentBracket/schema.ts) | `TournamentBracket(title: string, rounds: {name: string, matches: {home: string, away: string, homeScore?: number, awayScore?: number}[]}[])` |
| Treemap | Chat, Dashboard | [lib/Treemap/schema.ts](../../src/lib/Treemap/schema.ts) | `Treemap(title: string, items: {label: string, value: number}[])` |
| UpdateStack | Chat | [lib/UpdateStack/schema.ts](../../src/lib/UpdateStack/schema.ts) | `UpdateStack(title: string, updates: {title: string, detail: string, time?: string}[], style?: "stack" \| "inbox")` |
| VolumeProfile | Chat, Dashboard | [lib/VolumeProfile/schema.ts](../../src/lib/VolumeProfile/schema.ts) | `VolumeProfile(title: string, unit: string, bins: {priceLow: number, priceHigh: number, volume: number}[])` |
| WeeklyHours | Chat | [lib/WeeklyHours/schema.ts](../../src/lib/WeeklyHours/schema.ts) | `WeeklyHours(title: string, days: {day: "mon" \| "tue" \| "wed" \| "thu" \| "fri" \| "sat" \| "sun", ranges: {start: string, end: string}[]}[])` |

Run `pnpm audit:components` after changing the registry, then run `pnpm audit:components --check` to check for drift.
