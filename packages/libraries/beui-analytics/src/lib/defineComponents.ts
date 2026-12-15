import { BarChart } from "./BarChart";
import { BumpChart } from "./BumpChart";
import { CandlestickChart } from "./CandlestickChart";
import { CompositionChart } from "./CompositionChart";
import { ContextUsage } from "./ContextUsage";
import { CostPlanner } from "./CostPlanner";
import { DataTable } from "./DataTable";
import { DetailList } from "./DetailList";
import { DonutChart } from "./DonutChart";
import { FileBrowser } from "./FileBrowser";
import { FollowUp } from "./FollowUp";
import { Form } from "./Form";
import { FunnelChart } from "./FunnelChart";
import { HeatCalendar } from "./HeatCalendar";
import { LineChart } from "./LineChart";
import { LiquidityHeatmap } from "./LiquidityHeatmap";
import { Markdown } from "./Markdown";
import { MediaBoard } from "./MediaBoard";
import { Metric } from "./Metric";
import { OrderBook } from "./OrderBook";
import { PathLinks } from "./PathLinks";
import { PriceTargetFan } from "./PriceTargetFan";
import { RecordBrowser } from "./RecordBrowser";
import { ReturnsCalendar } from "./ReturnsCalendar";
import { SankeyChart } from "./SankeyChart";
import { Sparkline } from "./Sparkline";
import { StatusBar } from "./StatusBar";
import { StatusSummary } from "./StatusSummary";
import { TaskChecklist } from "./TaskChecklist";
import { TeamRoster } from "./TeamRoster";
import { Timeline } from "./Timeline";
import { TournamentBracket } from "./TournamentBracket";
import { Treemap } from "./Treemap";
import { VolumeProfile } from "./VolumeProfile";

export const dataBlocks = [
  Markdown,
  Timeline,
  Form,
  FollowUp,
  PathLinks,
  CostPlanner,
  ContextUsage,
  MediaBoard,
  FileBrowser,
  TournamentBracket,
  RecordBrowser,
  StatusSummary,
  TeamRoster,
  Metric,
  LineChart,
  BarChart,
  CompositionChart,
  FunnelChart,
  DonutChart,
  Treemap,
  SankeyChart,
  DataTable,
  Sparkline,
  BumpChart,
  CandlestickChart,
  HeatCalendar,
  LiquidityHeatmap,
  OrderBook,
  PriceTargetFan,
  ReturnsCalendar,
  StatusBar,
  VolumeProfile,
  DetailList,
  TaskChecklist,
] as const;
export const dataBlockRefs = dataBlocks.map((block) => block.ref);
