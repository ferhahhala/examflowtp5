import type { Exam } from "../types";
import { StatusBadge } from "./ui";
export function ExamCard({
  exam,
  onClick,
}: {
  exam: Exam;
  onClick: () => void;
}) {
  return (
    <button
      className={`calendar-exam type-${exam.type.toLowerCase()} ${exam.status === "Conflit" ? "has-conflict" : ""}`}
      onClick={onClick}
      aria-label={`${exam.module}, ${exam.date} à ${exam.time}, ${exam.room}${exam.status === "Conflit" ? ", conflit" : ""}`}
    >
      <StatusBadge type={exam.type} />
      <strong>{exam.module}</strong>
      <small>
        {exam.group} - Salle {exam.room}
      </small>
      {exam.status === "Conflit" && (
        <span className="conflict-dot" title="Conflit" />
      )}
    </button>
  );
}
export function dateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function calendarDates(value: string, mode: "day" | "week" | "month") {
  const start = new Date(value + "T12:00:00");
  if (mode === "week") start.setDate(start.getDate() - start.getDay());
  if (mode === "month") start.setDate(1);
  const length =
    mode === "month"
      ? new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
      : mode === "week"
        ? 7
        : 1;
  return Array.from(
    { length },
    (_, index) =>
      new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + index,
        12,
      ),
  );
}

export function Calendar({
  exams,
  onSelect,
  dates,
  month,
}: {
  exams: Exam[];
  dates: Date[];
  month?: boolean;
  onSelect: (exam: Exam) => void;
}) {
  return (
    <div
      className={`tp5-calendar ${dates.length === 1 ? "single-day" : ""} ${month ? "month-view" : ""}`}
    >
      {month &&
        Array.from({ length: dates[0]?.getDay() ?? 0 }, (_, index) => (
          <span className="tp5-month-spacer" aria-hidden="true" key={index} />
        ))}
      {dates.map((date) => {
        const key = dateKey(date);
        const items = exams
          .filter((exam) => exam.date === key)
          .sort((a, b) => a.time.localeCompare(b.time));
        return (
          <section key={key} className="panel tp5-calendar-day">
            <h2>
              {date.toLocaleDateString("fr-FR", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </h2>
            {items.length ? (
              items.map((exam) => (
                <ExamCard
                  key={exam.id}
                  exam={exam}
                  onClick={() => onSelect(exam)}
                />
              ))
            ) : (
              <p>Aucun examen</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
