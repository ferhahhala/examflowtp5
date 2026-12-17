import { initialExams } from "../data/mock";
import type { Exam, ExamDraft, Filters } from "../types";
const key = "examflow.exams.v1";
// Replace this adapter with fetch('/api/exams/') when the DRF endpoints are ready.
export interface ExamService {
  list(): Promise<Exam[]>;
  create(draft: ExamDraft): Promise<Exam>;
  update(id: string, draft: ExamDraft): Promise<Exam>;
  publish(): Promise<void>;
}
export function readExams(): Exam[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(data) &&
      data.every(
        (e) => typeof e.id === "string" && Array.isArray(e.invigilators),
      )
      ? data
      : initialExams;
  } catch {
    return initialExams;
  }
}
export function overlaps(
  draft: Pick<ExamDraft, "date" | "time" | "duration">,
  exam: Exam,
) {
  const minute = (t: string) =>
    Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  return (
    exam.date === draft.date &&
    minute(exam.time) < minute(draft.time) + draft.duration &&
    minute(draft.time) < minute(exam.time) + exam.duration
  );
}
export function findConflicts(draft: ExamDraft, exams: Exam[]) {
  return exams.filter(
    (e) =>
      overlaps(draft, e) &&
      (e.room === draft.room ||
        e.group === draft.group ||
        [e.teacher, ...e.invigilators].some((t) =>
          [draft.teacher, ...draft.invigilators].includes(t),
        )),
  );
}
function validateDraft(draft: ExamDraft) {
  if (
    !draft.module ||
    !draft.group ||
    !draft.room ||
    !draft.teacher ||
    !/^\d{4}-\d{2}-\d{2}$/.test(draft.date) ||
    !Number.isFinite(Date.parse(draft.date)) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time) ||
    !Number.isInteger(draft.duration) ||
    draft.duration < 1 ||
    Number(draft.time.slice(0, 2)) * 60 +
      Number(draft.time.slice(3)) +
      draft.duration >
      1440 ||
    !draft.invigilators.length ||
    draft.invigilators.includes(draft.teacher) ||
    new Set(draft.invigilators).size !== draft.invigilators.length
  ) {
    throw new Error(
      "Vérifiez les informations et choisissez des surveillants distincts du responsable. L’examen doit se terminer le même jour.",
    );
  }
}
export const examService: ExamService = {
  async list() {
    return readExams();
  },
  async create(draft) {
    validateDraft(draft);
    const list = readExams();
    if (findConflicts(draft, list).length)
      throw new Error(
        "Ce créneau présente un conflit de salle, de groupe ou d’enseignant.",
      );
    const exam: Exam = {
      ...draft,
      id:
        globalThis.crypto?.randomUUID?.() ??
        `exam-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      level: draft.group.split(" ")[0].toUpperCase(),
      day: (new Date(draft.date + "T12:00:00").getDay() + 0) % 7,
      slot:
        Number(draft.time.slice(0, 2)) < 11
          ? 0
          : Number(draft.time.slice(0, 2)) < 13
            ? 1
            : Number(draft.time.slice(0, 2)) < 15
              ? 2
              : 3,
      status: "En validation",
    };
    localStorage.setItem(key, JSON.stringify([...list, exam]));
    localStorage.removeItem("examflow.published");
    return exam;
  },
  async update(id, draft) {
    validateDraft(draft);
    const list = readExams();
    const existing = list.find((e) => e.id === id);
    if (!existing) throw new Error("Examen introuvable.");
    if (
      findConflicts(
        draft,
        list.filter((e) => e.id !== id),
      ).length
    )
      throw new Error("Ce créneau présente encore un conflit.");
    const updated: Exam = {
      ...existing,
      ...draft,
      level: draft.group.split(" ")[0].toUpperCase(),
      day: new Date(draft.date + "T12:00:00").getDay(),
      slot:
        Number(draft.time.slice(0, 2)) < 11
          ? 0
          : Number(draft.time.slice(0, 2)) < 13
            ? 1
            : Number(draft.time.slice(0, 2)) < 15
              ? 2
              : 3,
      status: "En validation",
    };
    localStorage.setItem(
      key,
      JSON.stringify(list.map((e) => (e.id === id ? updated : e))),
    );
    localStorage.removeItem("examflow.published");
    return updated;
  },
  async publish() {
    const exams = readExams();
    if (
      exams.some(
        (e) =>
          e.status === "Conflit" ||
          findConflicts(
            e,
            exams.filter((other) => other.id !== e.id),
          ).length,
      )
    )
      throw new Error(
        "Résolvez tous les conflits avant de publier le planning.",
      );
    localStorage.setItem("examflow.published", "true");
  },
};
export const emptyFilters: Filters = {
  program: "",
  type: "",
  level: "",
  group: "",
  teacher: "",
  room: "",
  day: "",
  search: "",
};
export function examProgram(exam: Exam) {
  return (
    exam.group
      .replace(/^[A-Z]+\d+\s*/i, "")
      .replace(/\s*-?\s*(?:Groupe|G\.)\s*\w+$/i, "")
      .trim() || "Non renseigné"
  );
}
export function filterExams(exams: Exam[], f: Filters) {
  return exams.filter(
    (e) =>
      (!f.level || e.level === f.level) &&
      (!f.program || examProgram(e) === f.program) &&
      (!f.type || e.type === f.type) &&
      (!f.group || e.group === f.group) &&
      (!f.teacher ||
        e.teacher === f.teacher ||
        e.invigilators.includes(f.teacher)) &&
      (!f.room || e.room === f.room) &&
      (!f.day || String(e.day) === f.day) &&
      (!f.search ||
        e.module
          .toLocaleLowerCase("fr")
          .includes(f.search.toLocaleLowerCase("fr"))),
  );
}
