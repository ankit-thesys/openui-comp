import { BarChart } from "./BarChart";
import { BumpChart } from "./BumpChart";
import { CandlestickChart } from "./CandlestickChart";
import { CompositionChart } from "./CompositionChart";
import { DataTable } from "./DataTable";
import { DetailList } from "./DetailList";
import { DonutChart } from "./DonutChart";
import { FunnelChart } from "./FunnelChart";
import { HeatCalendar } from "./HeatCalendar";
import { LineChart } from "./LineChart";
import { LiquidityHeatmap } from "./LiquidityHeatmap";
import { Metric } from "./Metric";
import { OrderBook } from "./OrderBook";
import { PriceTargetFan } from "./PriceTargetFan";
import { ReturnsCalendar } from "./ReturnsCalendar";
import { SankeyChart } from "./SankeyChart";
import { Sparkline } from "./Sparkline";
import { StatusBar } from "./StatusBar";
import { TaskChecklist } from "./TaskChecklist";
import { Treemap } from "./Treemap";
import { VolumeProfile } from "./VolumeProfile";

export const dataBlocks = [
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
