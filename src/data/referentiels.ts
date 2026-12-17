export function readLocalList<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export interface StudentRecord {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  email: string;
  niveau: string;
  specialite: string;
  groupe: string;
}

export interface TeacherRecord {
  id: number;
  nom: string;
  prenom: string;
  email: string;
}

export function teacherName(teacher: TeacherRecord) {
  return `${teacher.nom} ${teacher.prenom}`.trim();
}

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export function studentGroup(student: StudentRecord) {
  return `${student.niveau} ${student.specialite} - ${student.groupe}`;
}

export function belongsToGroup(student: StudentRecord, group: string) {
  if (normalize(studentGroup(student)) === normalize(group)) return true;
  const match = /^([a-z]+\d+)\s*(.*?)\s*-?\s*(?:groupe|g\.)\s*(\w+)$/i.exec(
    group.trim(),
  );
  const groupLetter = normalize(student.groupe).replace(
    /^groupe\s*|^g\.\s*/g,
    "",
  );
  if (
    !match ||
    normalize(match[1]) !== normalize(student.niveau) ||
    normalize(match[3]) !== groupLetter
  )
    return false;
  const specialty = normalize(student.specialite);
  const initials = specialty
    .split(/\s+/)
    .map((word) => word[0])
    .join("");
  return (
    !match[2].trim() || [specialty, initials].includes(normalize(match[2]))
  );
}
