import { createContext } from "react";
export const SelectionContext = createContext<((title: string, value: string) => void) | undefined>(
  undefined,
);
