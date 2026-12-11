import { createContext, type ReactNode } from "react";
import type { Choice } from "../experience-state";
export const Host = createContext<{
  onChoice?: (choice: Choice, message: string) => void;
  renderExamples?: (names: string[]) => ReactNode;
}>({});
export const ConversationHost = Host.Provider;
