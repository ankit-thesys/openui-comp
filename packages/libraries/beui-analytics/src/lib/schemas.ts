import { BarChartSchema } from "./BarChart/schema";
import { BumpChartSchema } from "./BumpChart/schema";
import { CandlestickChartSchema } from "./CandlestickChart/schema";
import { CompositionChartSchema } from "./CompositionChart/schema";
import { DataTableSchema } from "./DataTable/schema";
import { DetailListSchema } from "./DetailList/schema";
import { DonutChartSchema } from "./DonutChart/schema";
import { FunnelChartSchema } from "./FunnelChart/schema";
import { HeatCalendarSchema } from "./HeatCalendar/schema";
import { LineChartSchema } from "./LineChart/schema";
import { LiquidityHeatmapSchema } from "./LiquidityHeatmap/schema";
import { MetricSchema } from "./Metric/schema";
import { OrderBookSchema } from "./OrderBook/schema";
import { PriceTargetFanSchema } from "./PriceTargetFan/schema";
import { ReturnsCalendarSchema } from "./ReturnsCalendar/schema";
import { SankeyChartSchema } from "./SankeyChart/schema";
import { SparklineSchema } from "./Sparkline/schema";
import { StatusBarSchema } from "./StatusBar/schema";
import { TaskChecklistSchema } from "./TaskChecklist/schema";
import { TreemapSchema } from "./Treemap/schema";
import { VolumeProfileSchema } from "./VolumeProfile/schema";
export const dataSchemas = {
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
