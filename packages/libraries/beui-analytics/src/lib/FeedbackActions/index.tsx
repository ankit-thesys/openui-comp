"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { BookmarkButton } from "../../vendor/components/motion/bookmark-button";
import { ClapButton } from "../../vendor/components/motion/clap-button";
import { FeedbackWidget } from "../../vendor/components/motion/feedback-widget";
import { FollowButton } from "../../vendor/components/motion/follow-button";
import { LikeButton } from "../../vendor/components/motion/like-button";
import { PinButton } from "../../vendor/components/motion/pin-button";
import { ReactionPicker } from "../../vendor/components/motion/reaction-picker";
import { TaskCheck } from "../../vendor/components/motion/task-check";
import { UpvoteButton } from "../../vendor/components/motion/upvote-button";
import { FeedbackActionsSchema } from "./schema";
export const FeedbackActions = defineComponent({
  name: "FeedbackActions",
  description:
    "Let the reader save, pin, react to or vote on a named item within the conversation. These choices belong to this chat.",
  props: FeedbackActionsSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const parsed = FeedbackActionsSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <div className="flex flex-wrap items-center gap-3">
          {[...new Set(p.actions)].map((action) => {
            const key = p.title + " / " + action;
            switch (action) {
              case "comment":
                return (
                  <div key={key} className="relative min-h-24 w-full">
                    <FeedbackWidget
                      title={"Feedback on " + markdownText(p.title)}
                      labels={{
                        sentDescription: "Your comment is available in this conversation.",
                      }}
                      onSubmit={({ message }) => {
                        emit?.(key, message);
                      }}
                    />
                  </div>
                );
              case "like":
                return <LikeButton key={key} onLikedChange={(v) => emit?.(key, String(v ?? ""))} />;
              case "bookmark":
                return (
                  <BookmarkButton
                    key={key}
                    name={markdownText(p.title)}
                    showLabel
                    onSavedChange={(v) => emit?.(key, String(v ?? ""))}
                  />
                );
              case "pin":
                return (
                  <PinButton
                    key={key}
                    name={markdownText(p.title)}
                    showLabel
                    onPinnedChange={(v) => emit?.(key, String(v ?? ""))}
                  />
                );
              case "follow":
                return (
                  <FollowButton
                    key={key}
                    name={markdownText(p.title)}
                    onFollowingChange={(v) => emit?.(key, String(v ?? ""))}
                  />
                );
              case "upvote":
                return (
                  <UpvoteButton
                    count={p.votes ?? 0}
                    key={key}
                    onVotedChange={(v) => emit?.(key, String(v ?? ""))}
                  />
                );
              case "clap":
                return <ClapButton key={key} onClapsChange={(v) => emit?.(key, String(v ?? ""))} />;
              case "reaction":
                return (
                  <ReactionPicker key={key} onValueChange={(v) => emit?.(key, String(v ?? ""))} />
                );
              case "check":
                return (
                  <TaskCheck key={key} onCheckedChange={(v) => emit?.(key, String(v ?? ""))}>
                    <InlineMarkdownRenderer content={p.title} links={false} />
                  </TaskCheck>
                );
            }
          })}
        </div>
      </Panel>
    );
  },
});
export * from "./schema";
