import { useEffect, useId, useRef } from "react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { X } from "lucide-react";
import type { Exam, ExamType } from "../types";
export function Asset({
  name,
  className = "",
  alt = "",
  style,
}: {
  name: string;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
}) {
  return (
    <img
      src={`/assets/${name}.png`}
      className={className}
      alt={alt}
      style={style}
      draggable={false}
    />
  );
}
export function Button({
  children,
  className = "",
  variant = "primary",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "danger" | "plain";
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
export function StatusBadge({
  type,
  children,
}: {
  type: ExamType | "Prêt" | "En validation" | "Conflit";
  children?: ReactNode;
}) {
  return (
    <span
      className={`badge badge-${type === "Examen" ? "exam" : type === "TP" || type === "CC" || type === "Prêt" ? "success" : type === "Conflit" ? "danger" : "warning"}`}
    >
      {children || type}
    </span>
  );
}
export function FormInput({
  label,
  icon,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: ReactNode;
}) {
  return (
    <label className="field">
      <span>
        {icon}
        {label}
      </span>
      <input {...props} />
    </label>
  );
}
export function SelectInput({
  label,
  icon,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>
        {icon}
        {label}
      </span>
      <select {...props}>{children}</select>
    </label>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={titleId}>{title}</h2>
        <Button variant="plain" onClick={onClose} aria-label="Fermer">
          <X size={22} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
export function ExamDetails({
  exam,
  onClose,
}: {
  exam: Exam;
  onClose: () => void;
}) {
  const { user } = useAuth();
  return (
    <Modal title={exam.module} onClose={onClose}>
      <StatusBadge type={exam.type} />
      <dl className="details-grid">
        {Object.entries({
          Groupe: exam.group,
          Date: exam.date,
          Heure: exam.time,
          Durée: `${exam.duration} minutes`,
          Salle: exam.room,
          Enseignant: exam.teacher,
          Surveillants: exam.invigilators.join(", "),
          Statut: exam.status,
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {user?.role === "responsable" && (
        <Link className="btn btn-primary" to={`/examens/${exam.id}/modifier`}>
          Modifier l’examen
        </Link>
      )}
    </Modal>
  );
}
