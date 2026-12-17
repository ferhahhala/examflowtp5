import { useId } from "react";
import { Search, RotateCcw } from "lucide-react";
import type { Exam, Filters as FiltersType } from "../types";
import { dayNames } from "../data/mock";
import { emptyFilters, examProgram } from "../services/api";
export function Filters({
  value,
  onChange,
  exams,
}: {
  value: FiltersType;
  onChange: (v: FiltersType) => void;
  exams: Exam[];
}) {
  const suggestions = useId();
  const fields = [
    ["level", "Niveau"],
    ["program", "Parcours"],
    ["type", "Type d’examen"],
    ["group", "Groupe"],
    ["teacher", "Enseignant"],
    ["room", "Salles"],
    ["day", "Jour"],
  ] as const;
  return (
    <section className="filters" aria-label="Filtres du planning">
      {fields.map(([key, label]) => (
        <select
          key={key}
          aria-label={label}
          value={value[key]}
          onChange={(e) => onChange({ ...value, [key]: e.target.value })}
        >
          <option value="">{label}</option>
          {key === "day"
            ? dayNames.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))
            : [
                ...new Set(
                  exams.flatMap((e) =>
                    key === "teacher"
                      ? [e.teacher, ...e.invigilators]
                      : [key === "program" ? examProgram(e) : e[key]],
                  ),
                ),
              ]
                .sort()
                .map((v) => <option key={v}>{v}</option>)}
        </select>
      ))}
      <label className="search-box">
        <Search size={16} />
        <input
          aria-label="Rechercher un module"
          list={suggestions}
          placeholder="Rechercher"
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
        />
        <datalist id={suggestions}>
          {[...new Set(exams.map((exam) => exam.module))].sort().map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </label>
      {Object.values(value).some(Boolean) && (
        <button
          aria-label="Réinitialiser les filtres"
          onClick={() => onChange(emptyFilters)}
        >
          <RotateCcw size={18} />
        </button>
      )}
    </section>
  );
}
