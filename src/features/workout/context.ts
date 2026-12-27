import { createContext, useContext } from "react";
import type { useWorkout } from "./useWorkout";
export const Context = createContext<ReturnType<typeof useWorkout> | null>(
  null,
);
export const useTracker = () => useContext(Context)!;
