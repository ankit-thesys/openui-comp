"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Panel } from "../../components/Panel";
import { AvatarGroup } from "../../vendor/components/motion/avatar-group";
import { TeamRosterSchema } from "./schema";
export const TeamRoster = defineComponent({
  name: "TeamRoster",
  description:
    "Show the supplied people, their initials or provided avatars, and their roles. Use for a project team, guest list, or shift roster.",
  props: TeamRosterSchema,
  component: ({ props }) => {
    const result = TeamRosterSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Panel title={p.title}>
        <AvatarGroup
          label={p.title}
          max={6}
          members={p.members.map((m, i) => ({ id: String(i), name: m.name, src: m.photo }))}
        />
        <ul>
          {p.members.map((m, i) => (
            <li key={i}>
              {m.name}
              {m.role && " — " + m.role}
            </li>
          ))}
        </ul>
      </Panel>
    );
  },
});
export * from "./schema";
