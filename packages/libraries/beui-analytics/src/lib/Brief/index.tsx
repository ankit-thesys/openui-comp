"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import { BriefSchema } from "./schema";
export const Brief = defineComponent({
  name: "Brief",
  description: "A short recommendation or plan with an ordered set of actionable details.",
  props: BriefSchema,
  component: ({ props }) => (
    <Card>
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="list-decimal space-y-2 pl-5">
          {props.steps?.map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ol>
      </CardContent>
    </Card>
  ),
});
export * from "./schema";
