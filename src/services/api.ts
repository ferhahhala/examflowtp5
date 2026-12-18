import { initialExams } from "../data/mock";
import type { Exam, ExamDraft, Filters } from "../types";

const key = "examflow.exams.v1";
const publishedKey = "examflow.published";

const DEBUT_JOURNEE = 8 * 60;
const FIN_JOURNEE = 18 * 60;
const PAS_MINUTES = 15;

export interface ExamService {
  list(): Promise<Exam[]>;
  create(draft: ExamDraft): Promise<Exam>;
  update(id: string, draft: ExamDraft): Promise<Exam>;
  publish(): Promise<void>;
}

export interface PropositionCorrections {
  source: string;
  planning: Exam[];
  deplacements: { avant: Exam; apres: Exam }[];
  restants: Exam[];
  statutsCorriges: number;
}

export function readExams(): Exam[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");

    return Array.isArray(data) &&
      data.every(
        (exam) =>
          exam &&
          typeof exam.id === "string" &&
          Array.isArray(exam.invigilators),
      )
      ? data
      : initialExams;
  } catch {
    return initialExams;
  }
}

function minute(heure: string) {
  return Number(heure.slice(0, 2)) * 60 + Number(heure.slice(3, 5));
}

function formatHeure(minutes: number) {
  const heures = String(Math.floor(minutes / 60)).padStart(2, "0");
  const reste = String(minutes % 60).padStart(2, "0");
  return `${heures}:${reste}`;
}

function infosPlanning(draft: ExamDraft) {
  const heure = Number(draft.time.slice(0, 2));

  return {
    level: draft.group.split(" ")[0].toUpperCase(),
    day: new Date(`${draft.date}T12:00:00`).getDay(),
    slot: heure < 11 ? 0 : heure < 13 ? 1 : heure < 15 ? 2 : 3,
  };
}

export function overlaps(
  draft: Pick<ExamDraft, "date" | "time" | "duration">,
  exam: Exam,
) {
  return (
    exam.date === draft.date &&
    minute(exam.time) < minute(draft.time) + draft.duration &&
    minute(draft.time) < minute(exam.time) + exam.duration
  );
}

export function findConflicts(draft: ExamDraft, exams: Exam[]) {
  const enseignants = [draft.teacher, ...draft.invigilators];

  return exams.filter(
    (exam) =>
      overlaps(draft, exam) &&
      (exam.room === draft.room ||
        exam.group === draft.group ||
        [exam.teacher, ...exam.invigilators].some((nom) =>
          enseignants.includes(nom),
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
    minute(draft.time) + draft.duration > 1440 ||
    !draft.invigilators.length ||
    draft.invigilators.includes(draft.teacher) ||
    new Set(draft.invigilators).size !== draft.invigilators.length
  ) {
    throw new Error(
      "Vérifiez les informations et choisissez des surveillants distincts du responsable. L’examen doit se terminer le même jour.",
    );
  }
}

function enregistrerPlanning(exams: Exam[]) {
  localStorage.setItem(key, JSON.stringify(exams));
  localStorage.removeItem(publishedKey);
}

function chercherCreneau(
  examen: Exam,
  autres: Exam[],
  dates: string[],
): Exam | undefined {
  try {
    validateDraft(examen);
  } catch {
    return undefined;
  }

  const datesCandidates = [
    examen.date,
    ...dates.filter((date) => date !== examen.date),
  ];

  const horaires: number[] = [];

  for (
    let debut = DEBUT_JOURNEE;
    debut + examen.duration <= FIN_JOURNEE;
    debut += PAS_MINUTES
  ) {
    horaires.push(debut);
  }

  const horaireInitial = minute(examen.time);
  horaires.sort(
    (a, b) =>
      Math.abs(a - horaireInitial) - Math.abs(b - horaireInitial),
  );

  for (const date of datesCandidates) {
    for (const debut of horaires) {
      const candidat = { ...examen, date, time: formatHeure(debut) };

      if (findConflicts(candidat, autres).length === 0) {
        return {
          ...candidat,
          ...infosPlanning(candidat),
          status: "En validation",
        };
      }
    }
  }

  return undefined;
}

export function proposerCorrections(): PropositionCorrections {
  const initial = readExams();
  const planning = [...initial];
  const dates = [...new Set(initial.map((exam) => exam.date))].sort();
  const deplacements: PropositionCorrections["deplacements"] = [];

  for (const [index, avant] of planning.entries()) {
    const autres = planning.filter((exam) => exam.id !== avant.id);

    if (findConflicts(avant, autres).length === 0) continue;

    const apres = chercherCreneau(avant, autres, dates);

    if (apres) {
      planning[index] = apres;
      deplacements.push({ avant, apres });
    }
  }

  const restants = planning.filter(
    (exam) =>
      findConflicts(
        exam,
        planning.filter((other) => other.id !== exam.id),
      ).length > 0,
  );

  const idsEnConflit = new Set(restants.map((exam) => exam.id));
  let statutsCorriges = 0;

  const planningCorrige = planning.map((exam): Exam => {
    if (exam.status === "Conflit" && !idsEnConflit.has(exam.id)) {
      statutsCorriges += 1;
      return { ...exam, status: "En validation" };
    }

    return exam;
  });

  return {
    source: JSON.stringify(initial),
    planning: planningCorrige,
    deplacements,
    restants,
    statutsCorriges,
  };
}

export function appliquerCorrections(proposition: PropositionCorrections) {
  if (JSON.stringify(readExams()) !== proposition.source) {
    throw new Error(
      "Le planning a changé. Cliquez sur « Proposer des corrections » pour actualiser les créneaux.",
    );
  }

  if (proposition.deplacements.length || proposition.statutsCorriges) {
    enregistrerPlanning(proposition.planning);
  }
}

export const examService: ExamService = {
  async list() {
    return readExams();
  },

  async create(draft) {
    validateDraft(draft);
    const exams = readExams();

    if (findConflicts(draft, exams).length) {
      throw new Error(
        "Ce créneau présente un conflit de salle, de groupe ou d’enseignant.",
      );
    }

    const exam: Exam = {
      ...draft,
      ...infosPlanning(draft),
      id:
        globalThis.crypto?.randomUUID?.() ??
        `exam-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      status: "En validation",
    };

    enregistrerPlanning([...exams, exam]);
    return exam;
  },

  async update(id, draft) {
    validateDraft(draft);
    const exams = readExams();
    const existing = exams.find((exam) => exam.id === id);

    if (!existing) {
      throw new Error("Examen introuvable.");
    }

    const autres = exams.filter((exam) => exam.id !== id);

    if (findConflicts(draft, autres).length) {
      throw new Error("Ce créneau présente encore un conflit.");
    }

    const updated: Exam = {
      ...existing,
      ...draft,
      ...infosPlanning(draft),
      status: "En validation",
    };

    enregistrerPlanning(
      exams.map((exam) => (exam.id === id ? updated : exam)),
    );

    return updated;
  },

  async publish() {
    const exams = readExams();

    if (
      exams.some(
        (exam) =>
          exam.status === "Conflit" ||
          findConflicts(
            exam,
            exams.filter((other) => other.id !== exam.id),
          ).length > 0,
      )
    ) {
      throw new Error(
        "Résolvez tous les conflits avant de publier le planning.",
      );
    }

    localStorage.setItem(publishedKey, "true");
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

export function filterExams(exams: Exam[], filters: Filters) {
  return exams.filter(
    (exam) =>
      (!filters.level || exam.level === filters.level) &&
      (!filters.program || examProgram(exam) === filters.program) &&
      (!filters.type || exam.type === filters.type) &&
      (!filters.group || exam.group === filters.group) &&
      (!filters.teacher ||
        exam.teacher === filters.teacher ||
        exam.invigilators.includes(filters.teacher)) &&
      (!filters.room || exam.room === filters.room) &&
      (!filters.day || String(exam.day) === filters.day) &&
      (!filters.search ||
        exam.module
          .toLocaleLowerCase("fr")
          .includes(filters.search.toLocaleLowerCase("fr"))),
  );
}