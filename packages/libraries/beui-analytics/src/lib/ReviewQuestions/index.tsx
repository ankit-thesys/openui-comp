"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { SelectionContext } from "../../shared/selection";
import { ApprovalCard } from "../../vendor/components/agents/approval-card";
import { ReviewQuestionsSchema } from "./schema";

export const ReviewQuestions = defineComponent({
  name: "ReviewQuestions",
  description:
    "Collect named answers to a multi-step decision. Submit the completed answers to continue the conversation with the agent.",
  props: ReviewQuestionsSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const result = ReviewQuestionsSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <>
        <ApprovalCard
          title={<InlineMarkdownRenderer content={p.title} links={false} />}
          status={submitted ? "answered" : "pending"}
          questions={p.questions.map((q, i) => ({
            id: String(i),
            title: <InlineMarkdownRenderer content={q.question} links={false} />,
            options: q.options.map((v) => ({
              value: v,
              label: <InlineMarkdownRenderer content={v} links={false} />,
            })),
            multiple: q.multiple,
            allowCustom: q.allowCustom,
          }))}
          onSubmit={(answers) => {
            if (!emit) {
              setError("Open this questionnaire in a conversation to submit your answers.");
              return;
            }
            const problem = emit(
              p.title,
              JSON.stringify(
                p.questions.map((q, i) => ({ question: q.question, ...answers[String(i)] })),
              ),
              "submit",
            );
            if (problem) {
              setError(problem);
              return;
            }
            setError("");
            setSubmitted(true);
          }}
        />
        {error && (
          <p role="alert">
            <InlineMarkdownRenderer content={error} links={false} />
          </p>
        )}
      </>
    );
  },
});
export * from "./schema";
