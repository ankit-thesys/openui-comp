"use client";
import { definePlot } from "../../shared/define-plot";
import { OrderBook as Plot } from "../../vendor/components/charts/order-book";
import { OrderBookSchema } from "./schema";

export const OrderBook = definePlot(
  "OrderBook",
  OrderBookSchema,
  "Inspect a supplied market snapshot of bids, asks and spread.",
  (p) => (
    <Plot
      label={p.title}
      bids={p.bids}
      asks={p.asks}
      baseSymbol={p.baseSymbol}
      quoteSymbol={p.quoteSymbol}
    />
  ),
);
export * from "./schema";
