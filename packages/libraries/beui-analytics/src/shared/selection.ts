import { createContext } from "react";
export const SelectionContext = createContext<
  ((title: string, value: string, intent?: "submit") => void | string) | undefined
>(undefined);
