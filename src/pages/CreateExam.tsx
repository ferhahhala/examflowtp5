import { useState } from "react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import {
  DoorOpen,
  Building2,
  TriangleAlert,
  ListTodo,
  CalendarDays,
  AlarmClock,
  WandSparkles,
  Search,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import { Asset, Button, FormInput, SelectInput } from "../components/ui";
import { useExams } from "../data/ExamContext";
import { modules, groups, teachers, rooms } from "../data/mock";
import { examService, findConflicts, overlaps } from "../services/api";
import { calendarDates, dateKey } from "../components/Calendar";
import { readLocalList, studentGroup, teacherName } from "../data/referentiels";
import type { StudentRecord, TeacherRecord } from "../data/referentiels";
import type { ExamDraft, ExamType } from "../types";
const defaultDraft: ExamDraft = {
  module: "Génie Logiciel",
  group: "M1 GL - Groupe A",
  type: "Examen",
  date: "2027-01-10",
  time: "08:30",
  duration: 120,
  teacher: "Mr. Charif",
  room: "N102",
  invigilators: ["Dr. Karim", "Mme. Yousfi"],
};
export function CreateExam() {
  const { exams, refresh } = useExams();
  const { id } = useParams();
  const existing = exams.find((e) => e.id === id);
  const editing = Boolean(id && existing);
  const candidates = exams.filter((e) => e.id !== id);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [draft, setDraft] = useState<ExamDraft>(existing || defaultDraft);
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [staffSearch, setStaffSearch] = useState("");
  const [roomSearch, setRoomSearch] = useState("");
  const [staffPage, setStaffPage] = useState(1);
  const [catalog] = useState(() => ({
    rooms: readLocalList<{ nom: string; capacite: number }>("salles"),
    teachers: readLocalList<TeacherRecord>("enseignants"),
    modules: readLocalList<{ nom: string; enseignant: string }>("modules"),
    students: readLocalList<StudentRecord>("etudiants"),
  }));
  const roomOptions = [
    ...new Map(
      [
        ...rooms,
        ...catalog.rooms.map((room) => ({
          id: room.nom,
          capacity: room.capacite,
          type: "Salle",
        })),
      ].map((room) => [room.id, room]),
    ).values(),
  ];
  const teacherOptions = [
    ...new Set([
      ...teachers,
      ...catalog.teachers.map(teacherName),
      draft.teacher,
      ...draft.invigilators,
    ]),
  ];
  const moduleOptions = [
    ...new Set([
      ...modules,
      ...catalog.modules.map((module) => module.nom),
      draft.module,
    ]),
  ];
  const groupOptions = [
    ...new Set([...groups, ...catalog.students.map(studentGroup), draft.group]),
  ];
  const change = <K extends keyof ExamDraft>(key: K, value: ExamDraft[K]) => {
    setDraft((v) => ({ ...v, [key]: value }));
    setMessage("");
  };
  const conflicts = findConflicts(draft, candidates);
  const roomBusy = (id: string) =>
    candidates.some((exam) => exam.room === id && overlaps(draft, exam));
  const teacherBusy = (name: string, date = draft.date) =>
    candidates.some(
      (exam) =>
        overlaps({ ...draft, date }, exam) &&
        (exam.teacher === name || exam.invigilators.includes(name)),
    );
  const load = (name: string) =>
    candidates.filter((exam) => exam.invigilators.includes(name)).length;
  const availableTeachers = teacherOptions.filter(
    (name) => name !== draft.teacher && !teacherBusy(name),
  );
  const staff = teacherOptions.filter(
    (name) =>
      name !== draft.teacher &&
      name.toLowerCase().includes(staffSearch.toLowerCase().trim()),
  );
  const dates = draft.date ? calendarDates(draft.date, "week") : [];
  const lastStaffPage = Math.max(1, Math.ceil(staff.length / 8));
  const currentStaffPage = Math.min(staffPage, lastStaffPage);
  const roomList = roomOptions.filter((room) =>
    room.id.toLowerCase().includes(roomSearch.toLowerCase().trim()),
  );
  const assign = () => {
    const available =
      roomOptions.find((r) => r.id === draft.room && !roomBusy(r.id)) ??
      roomOptions.find((r) => !roomBusy(r.id));
    const selected = [...availableTeachers]
      .sort((a, b) => load(a) - load(b))
      .slice(0, 2);
    if (!available || !selected.length) {
      setMessage(
        "Aucune salle ou aucun surveillant disponible sur ce créneau.",
      );
      return;
    }
    setDraft({
      ...draft,
      room: available.id,
      invigilators: selected,
    });
    setMessage(`Salle ${available.id} et ${selected.join(", ")} proposés.`);
  };
  const save = async () => {
    setBusy(true);
    try {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      if (editing) await examService.update(id!, draft);
      else await examService.create(draft);
      await refresh();
      navigate(editing ? "/examens?updated=1" : "/examens?created=1");
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="create-page">
      <h1>{editing ? "Modifier un examen" : "Créer un examen"}</h1>
      <ol className="steps">
        {["Informations", "Salles", "Surveillants", "Résumé"].map((s, i) => (
          <li key={s}>
            <button
              type="button"
              disabled={busy}
              className={step === i + 1 ? "current" : ""}
              onClick={() => {
                setStep(i + 1);
                setMessage("");
              }}
              aria-current={step === i + 1 ? "step" : undefined}
            >
              <span>{i + 1}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>
      {step < 4 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (step === 3 && conflicts.length) {
              setMessage("Corrigez les conflits avant de continuer.");
              return;
            }
            if (step >= 3 && draft.invigilators.length < 1) {
              setMessage("Sélectionnez au moins un surveillant.");
              return;
            }
            setStep(Math.min(4, step + 1));
            setMessage("");
          }}
        >
          <div className="create-columns create-single-step">
            {step === 1 && (
              <section
                className="exam-form panel"
                aria-label="Informations de l’examen"
              >
                <SelectInput
                  label="Module"
                  icon={<Asset name="form-module" />}
                  value={draft.module}
                  onChange={(e) => {
                    const module = catalog.modules.find(
                      (item) => item.nom === e.target.value,
                    );
                    const teacher = catalog.teachers.find(
                      (item) => String(item.id) === module?.enseignant,
                    );
                    const name = teacher ? teacherName(teacher) : draft.teacher;
                    setDraft({
                      ...draft,
                      module: e.target.value,
                      teacher: name,
                      invigilators: draft.invigilators.filter(
                        (value) => value !== name,
                      ),
                    });
                    setMessage("");
                  }}
                >
                  {moduleOptions.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </SelectInput>
                <SelectInput
                  label="Groupe"
                  icon={<Asset name="form-group" />}
                  value={draft.group}
                  onChange={(e) => change("group", e.target.value)}
                >
                  {groupOptions.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </SelectInput>
                <SelectInput
                  label="Type de session"
                  icon={<ListTodo />}
                  value={draft.type}
                  onChange={(e) => change("type", e.target.value as ExamType)}
                >
                  {["Examen", "CC", "Rattrapage", "TP"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </SelectInput>
                <FormInput
                  label="Date"
                  icon={<CalendarDays />}
                  type="date"
                  required
                  value={draft.date}
                  onChange={(e) => change("date", e.target.value)}
                />
                <FormInput
                  label="Heure"
                  icon={<AlarmClock />}
                  type="time"
                  required
                  value={draft.time}
                  onChange={(e) => change("time", e.target.value)}
                />
                <SelectInput
                  label="Durée"
                  icon={<Asset name="form-duration" />}
                  value={draft.duration}
                  onChange={(e) => change("duration", Number(e.target.value))}
                >
                  {[60, 90, 120, 180].map((v) => (
                    <option key={v} value={v}>
                      {v % 60 === 0 ? `${v / 60}h` : "1h30"}
                    </option>
                  ))}
                </SelectInput>
                <SelectInput
                  label="Enseignant res"
                  icon={<Asset name="form-teacher" />}
                  value={draft.teacher}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      teacher: e.target.value,
                      invigilators: draft.invigilators.filter(
                        (name) => name !== e.target.value,
                      ),
                    })
                  }
                >
                  {teacherOptions.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </SelectInput>
              </section>
            )}
            {step === 2 && (
              <section className="room-panel panel">
                <h2>
                  <Asset name="form-rooms" />
                  Salles proposées
                </h2>
                <input
                  className="tp5-search"
                  type="search"
                  aria-label="Rechercher une salle"
                  placeholder="Rechercher une salle"
                  value={roomSearch}
                  onChange={(event) => setRoomSearch(event.target.value)}
                />
                <div className="room-options tp5-room-list">
                  {roomList.map((room, i) => (
                    <button
                      key={room.id}
                      type="button"
                      className={`room-option ${draft.room === room.id ? "selected" : ""}`}
                      onClick={() => change("room", room.id)}
                      aria-pressed={draft.room === room.id}
                    >
                      {i === 2 ? <Building2 /> : <DoorOpen />}
                      <span>
                        <strong>{room.id}</strong>
                        <small>Capacité : {room.capacity}</small>
                      </span>
                      <span className="room-status">
                        <strong
                          className={
                            roomBusy(room.id) ? "text-danger" : "text-success"
                          }
                        >
                          {roomBusy(room.id) ? "Occupée" : "Disponible"}
                        </strong>
                        <small>
                          {draft.time} · {draft.duration} min
                        </small>
                      </span>
                    </button>
                  ))}
                </div>
                <Button type="button" onClick={assign}>
                  <WandSparkles />
                  Lancer l’affectation automatique
                </Button>
              </section>
            )}
          </div>
          {conflicts.length > 0 ? (
            <div role="alert" className="create-conflict">
              <TriangleAlert />
              <div>
                <p>
                  <strong>Conflit détecté :</strong>{" "}
                  {[
                    roomBusy(draft.room) && `salle ${draft.room} occupée`,
                    teacherBusy(draft.teacher) &&
                      "enseignant responsable déjà occupé",
                    conflicts.some((exam) => exam.group === draft.group) &&
                      "groupe déjà en examen",
                    draft.invigilators.some((name) => teacherBusy(name)) &&
                      "surveillant déjà occupé",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setStep(2);
                      setMessage("");
                    }}
                  >
                    <Search />
                    Voir les alternatives
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => {
                      setStep(1);
                      setMessage("");
                    }}
                  >
                    <CalendarDays />
                    Modifier le créneau
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <p className="notice success">
              <CheckCircle2 size={20} />
              Aucun conflit détecté pour cet examen.
            </p>
          )}
          {step === 3 && (
            <section className="invigilators panel">
              <h2>
                <Asset name="form-teacher" />
                Surveillants proposés{" "}
              </h2>
              {step === 3 && (
                <>
                  <input
                    className="tp5-search"
                    type="search"
                    aria-label="Rechercher un surveillant"
                    placeholder="Rechercher un surveillant"
                    value={staffSearch}
                    onChange={(event) => {
                      setStaffSearch(event.target.value);
                      setStaffPage(1);
                    }}
                  />
                  <p>
                    Disponibilités pour {draft.time} pendant {draft.duration}{" "}
                    min. Vert = disponible, rouge = occupé.
                  </p>
                </>
              )}
              {(step === 3
                ? staff.slice((currentStaffPage - 1) * 8, currentStaffPage * 8)
                : draft.invigilators
              ).map((name) => (
                <div key={name} className="invigilator-row">
                  {step === 3 && (
                    <input
                      type="checkbox"
                      aria-label={`Affecter ${name}`}
                      checked={draft.invigilators.includes(name)}
                      onChange={(e) =>
                        change(
                          "invigilators",
                          e.target.checked
                            ? [...draft.invigilators, name]
                            : draft.invigilators.filter((v) => v !== name),
                        )
                      }
                    />
                  )}
                  <div>
                    <strong>{name}</strong>
                    <small>{load(name)} surveillance(s)</small>
                  </div>
                  {step === 3 && (
                    <div className="tp5-availability">
                      {dates.map((day) => {
                        const key = dateKey(day);
                        const occupied = teacherBusy(name, key);
                        return (
                          <span
                            key={key}
                            className={occupied ? "tp5-occupied" : "tp5-free"}
                            title={occupied ? "Occupé" : "Disponible"}
                          >
                            {day.toLocaleDateString("fr-FR", {
                              weekday: "short",
                              day: "numeric",
                            })}{" "}
                            {occupied ? "×" : "✓"}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  <span
                    className={
                      availableTeachers.includes(name)
                        ? "text-success"
                        : "text-danger"
                    }
                  >
                    <CheckCircle2 size={15} />
                    {availableTeachers.includes(name) ? "Disponible" : "Occupé"}
                  </span>
                </div>
              ))}
              {step === 3 && lastStaffPage > 1 && (
                <div className="tp5-pagination">
                  <Button
                    variant="outline"
                    disabled={currentStaffPage === 1}
                    onClick={() => setStaffPage(currentStaffPage - 1)}
                  >
                    Précédent
                  </Button>
                  <span>
                    Page {currentStaffPage} / {lastStaffPage}
                  </span>
                  <Button
                    variant="outline"
                    disabled={currentStaffPage === lastStaffPage}
                    onClick={() => setStaffPage(currentStaffPage + 1)}
                  >
                    Page suivante
                  </Button>
                </div>
              )}
              <Button type="button" variant="outline" onClick={assign}>
                <WandSparkles /> Lancer l’affectation automatique
              </Button>
            </section>
          )}
          {(message || params.has("affectation")) && (
            <p role="status" className="notice info">
              {message ||
                "Choisissez le créneau puis lancez l’affectation automatique."}
            </p>
          )}
          <div className="create-footer">
            <Button
              variant="outline"
              type="button"
              onClick={() => navigate("/examens")}
            >
              Annuler
            </Button>
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStep(step - 1);
                  setMessage("");
                }}
              >
                Précédent
              </Button>
            )}
            <Button type="submit">
              {step >= 3 ? "Vérifier" : "Suivant"}
              <ArrowRight size={20} />
            </Button>
          </div>
        </form>
      )}
      {step === 4 && (
        <section
          className="panel exam-step-summary"
          aria-label="Résumé de l’examen"
        >
          <h2>Résumé de l’examen</h2>
          <dl className="details-grid">
            {Object.entries({
              Module: draft.module,
              Groupe: draft.group,
              Session: draft.type,
              Date: draft.date,
              Heure: draft.time,
              Durée: `${draft.duration} minutes`,
              Salle: draft.room,
              Enseignant: draft.teacher,
              Surveillants: draft.invigilators.join(", "),
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {conflicts.length > 0 && (
            <p className="notice danger">Des conflits restent à résoudre.</p>
          )}
          {!draft.invigilators.length && (
            <p className="notice danger">
              Sélectionnez au moins un surveillant.
            </p>
          )}
          {message && (
            <p role="alert" className="notice danger">
              {message}
            </p>
          )}
          <div className="create-footer">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                setStep(3);
                setMessage("");
              }}
            >
              Précédent
            </Button>
            <Button
              disabled={
                busy || conflicts.length > 0 || draft.invigilators.length < 1
              }
              onClick={save}
            >
              {busy && (
                <LoaderCircle className="tp5-spinner" aria-hidden="true" />
              )}
              {busy
                ? "Enregistrement…"
                : editing
                  ? "Enregistrer les modifications"
                  : "Créer l’examen"}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
