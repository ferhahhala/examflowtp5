import type { Exam } from "../types";
import { dayNames } from "../data/mock";
export async function exportPDF(exams: Exam[], title = "Planning des examens") {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFont("helvetica", "bold");
  doc.setTextColor("#0b3a75");
  doc.setFontSize(18);
  doc.text("EXAMENS - TLEMCEN", 14, 18);
  doc.setFontSize(12);
  doc.text(title, 14, 28);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  let y = 42;
  for (const e of [...exams].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  )) {
    if (y > 185) {
      doc.addPage();
      y = 20;
    }
    doc.text(
      `${e.date}  ${e.time}  |  ${e.module}  |  ${e.group}  |  ${e.room}`,
      14,
      y,
    );
    y += 10;
  }
  doc.save("examflow-planning.pdf");
}
export async function exportExcel(exams: Exam[]) {
  const XLSX = await import("xlsx");
  const sheet = XLSX.utils.json_to_sheet(
    exams.map((e) => ({
      Module: e.module,
      Groupe: e.group,
      Jour: dayNames[e.day],
      Date: e.date,
      Heure: e.time,
      Durée: e.duration,
      Salle: e.room,
      Enseignant: e.teacher,
      Surveillants: e.invigilators.join(", "),
      Statut: e.status,
    })),
  );
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Examens");
  XLSX.writeFile(book, "examflow-planning.xlsx");
}
