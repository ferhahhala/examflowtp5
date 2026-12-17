import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Exam } from "../types";
import { readExams, examService } from "../services/api";
const Context = createContext<{
  exams: Exam[];
  refresh: () => Promise<void>;
} | null>(null);
export function ExamProvider({ children }: { children: ReactNode }) {
  const [exams, setExams] = useState(readExams);
  const refresh = async () => setExams(await examService.list());
  return (
    <Context.Provider value={{ exams, refresh }}>{children}</Context.Provider>
  );
}
export function useExams() {
  const context = useContext(Context);
  if (!context) throw Error("ExamProvider absent");
  return context;
}
