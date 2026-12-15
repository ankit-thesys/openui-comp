"use client";
import { defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { useContext, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { AddToCart } from "../../vendor/components/motion/add-to-cart";
import { Button } from "../../vendor/components/motion/button";
import { DeleteButton } from "../../vendor/components/motion/delete-button";
import { LockToggle } from "../../vendor/components/motion/lock-toggle";
import { TextMorph } from "../../vendor/components/motion/text-morph";
import { CostPlannerSchema, type CostPlannerProps } from "./schema";

function Planner({ title, currency, items }: CostPlannerProps) {
  const emit = useContext(SelectionContext);
  const trigger = useTriggerAction();
  const [quantities, setQuantities] = useState(() => items.map((i) => i.quantity));
  const [locked, setLocked] = useState<boolean[]>(() => items.map(() => false));
  const money = (minor: number) => currency + " " + (minor / 100).toFixed(2);
  const prices = items.map((item) => Math.round(item.unitPrice * 100));
  const total = (values: number[]) => money(values.reduce((sum, n, i) => sum + prices[i] * n, 0));
  const summary = (values: number[]) =>
    items
      .map((item, i) => markdownText(item.label) + " × " + values[i] + " at " + money(prices[i]))
      .join(", ") +
    ". Total " +
    total(values) +
    ".";
  function update(values: number[]) {
    setQuantities(values);
    emit?.(title, summary(values));
  }
  return (
    <Panel title={title}>
      <ul className="divide-y divide-border">
        {items.map((item, i) => {
          const name = markdownText(item.label);
          return (
            <li key={item.label} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="min-w-0 break-words">
                <strong className="text-sm">
                  <InlineMarkdownRenderer content={item.label} links={false} />
                </strong>
                <div className="text-xs text-muted-foreground">
                  {money(prices[i])} each · {money(prices[i] * quantities[i])}
                </div>
              </div>
              <div className="flex items-center gap-2" role="group" aria-label={name}>
                <LockToggle
                  locked={locked[i]}
                  showLabel={false}
                  labels={{ lock: "Lock quantity for " + name }}
                  onLockedChange={(next) =>
                    setLocked((prev) => prev.map((v, j) => (i === j ? next : v)))
                  }
                />
                <AddToCart
                  quantity={quantities[i]}
                  max={item.limit ?? 999}
                  disabled={locked[i]}
                  labels={{
                    add: "Add",
                    increase: "Add one " + name,
                    decrease: "Remove one " + name,
                    remove: "Remove " + name,
                  }}
                  onQuantityChange={(next) =>
                    update(quantities.map((v, j) => (i === j ? next : v)))
                  }
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <div>
          <p className="text-xs text-muted-foreground">Estimated total</p>
          <output className="text-xl font-semibold tabular-nums" aria-label="Estimated total">
            <TextMorph>{total(quantities)}</TextMorph>
          </output>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DeleteButton
            disabled={!quantities.some((n, i) => n > 0 && !locked[i])}
            labels={{
              delete: "Clear unlocked quantities",
              confirm: "Confirm clear",
              deleted: "Cleared",
            }}
            onDelete={() => update(quantities.map((n, i) => (locked[i] ? n : 0)))}
          />
          <Button
            size="sm"
            onClick={() =>
              trigger("Use this estimate for " + markdownText(title) + ". " + summary(quantities))
            }
          >
            Use estimate
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Lock items to keep them when clearing. Select <strong>Use estimate</strong> to draft a
        message.
      </p>
    </Panel>
  );
}

export const CostPlanner = defineComponent({
  name: "CostPlanner",
  description:
    "Estimate a cost from known unit prices. Let the reader adjust quantities, lock items, clear unlocked quantities and draft a follow-up. No checkout, booking or payment.",
  props: CostPlannerSchema,
  component: ({ props }) => {
    const parsed = CostPlannerSchema.safeParse(props);
    return parsed.success ? <Planner key={JSON.stringify(parsed.data)} {...parsed.data} /> : null;
  },
});
export * from "./schema";
