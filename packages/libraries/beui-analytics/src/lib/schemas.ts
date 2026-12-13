import { BarChartSchema } from "./BarChart/schema";
import { BumpChartSchema } from "./BumpChart/schema";
import { CandlestickChartSchema } from "./CandlestickChart/schema";
import { CompositionChartSchema } from "./CompositionChart/schema";
import { ContextUsageSchema } from "./ContextUsage/schema";
import { CostPlannerSchema } from "./CostPlanner/schema";
import { DataTableSchema } from "./DataTable/schema";
import { DetailListSchema } from "./DetailList/schema";
import { DonutChartSchema } from "./DonutChart/schema";
import { FileBrowserSchema } from "./FileBrowser/schema";
import { FollowUpSchema } from "./FollowUp/schema";
import { FormSchema } from "./Form/schema";
import { FunnelChartSchema } from "./FunnelChart/schema";
import { HeatCalendarSchema } from "./HeatCalendar/schema";
import { LineChartSchema } from "./LineChart/schema";
import { LiquidityHeatmapSchema } from "./LiquidityHeatmap/schema";
import { MarkdownSchema } from "./Markdown/schema";
import { MediaBoardSchema } from "./MediaBoard/schema";
import { MetricSchema } from "./Metric/schema";
import { OrderBookSchema } from "./OrderBook/schema";
import { PathLinksSchema } from "./PathLinks/schema";
import { PriceTargetFanSchema } from "./PriceTargetFan/schema";
import { RecordBrowserSchema } from "./RecordBrowser/schema";
import { ReturnsCalendarSchema } from "./ReturnsCalendar/schema";
import { SankeyChartSchema } from "./SankeyChart/schema";
import { SparklineSchema } from "./Sparkline/schema";
import { StatusBarSchema } from "./StatusBar/schema";
import { StatusSummarySchema } from "./StatusSummary/schema";
import { TaskChecklistSchema } from "./TaskChecklist/schema";
import { TeamRosterSchema } from "./TeamRoster/schema";
import { TimelineSchema } from "./Timeline/schema";
import { TournamentBracketSchema } from "./TournamentBracket/schema";
import { TreemapSchema } from "./Treemap/schema";
import { VolumeProfileSchema } from "./VolumeProfile/schema";
export const dataSchemas = {
  Markdown: MarkdownSchema,
  Timeline: TimelineSchema,
  Form: FormSchema,
  FollowUp: FollowUpSchema,
  PathLinks: PathLinksSchema,
  CostPlanner: CostPlannerSchema,
  ContextUsage: ContextUsageSchema,
  MediaBoard: MediaBoardSchema,
  FileBrowser: FileBrowserSchema,
  TournamentBracket: TournamentBracketSchema,
  RecordBrowser: RecordBrowserSchema,
  StatusSummary: StatusSummarySchema,
  TeamRoster: TeamRosterSchema,
  Metric: MetricSchema,
  LineChart: LineChartSchema,
  BarChart: BarChartSchema,
  CompositionChart: CompositionChartSchema,
  FunnelChart: FunnelChartSchema,
  DonutChart: DonutChartSchema,
  Treemap: TreemapSchema,
  SankeyChart: SankeyChartSchema,
  DataTable: DataTableSchema,
  Sparkline: SparklineSchema,
  BumpChart: BumpChartSchema,
  CandlestickChart: CandlestickChartSchema,
  HeatCalendar: HeatCalendarSchema,
  LiquidityHeatmap: LiquidityHeatmapSchema,
  OrderBook: OrderBookSchema,
  PriceTargetFan: PriceTargetFanSchema,
  ReturnsCalendar: ReturnsCalendarSchema,
  StatusBar: StatusBarSchema,
  VolumeProfile: VolumeProfileSchema,
  DetailList: DetailListSchema,
  TaskChecklist: TaskChecklistSchema,
};
