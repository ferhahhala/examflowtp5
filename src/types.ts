export type Role = "chef" | "responsable" | "enseignant" | "etudiant";
export type ExamType = "Examen" | "CC" | "TP" | "Rattrapage";
export interface User {
  name: string;
  role: Role;
  specialty?: string;
  level?: string;
  group?: string;
}
export interface Exam {
  id: string;
  module: string;
  group: string;
  level: string;
  type: ExamType;
  date: string;
  time: string;
  duration: number;
  room: string;
  teacher: string;
  invigilators: string[];
  status: "Prêt" | "En validation" | "Conflit";
  day: number;
  slot: number;
}
export interface Room {
  id: string;
  capacity: number;
  type: string;
}
export interface ExamDraft {
  module: string;
  group: string;
  type: ExamType;
  date: string;
  time: string;
  duration: number;
  teacher: string;
  room: string;
  invigilators: string[];
}
export interface Filters {
  program: string;
  type: string;
  level: string;
  group: string;
  teacher: string;
  room: string;
  day: string;
  search: string;
}
