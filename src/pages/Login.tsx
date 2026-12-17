import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  BriefcaseBusiness,
  UsersRound,
  GraduationCap,
  UserRound,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Asset, Button, Modal } from "../components/ui";
import type { Role } from "../types";
const demos = [
  ["chef", "Chef", BriefcaseBusiness],
  ["responsable", "Responsable", UsersRound],
  ["enseignant", "Enseignant", GraduationCap],
  ["etudiant", "Étudiant", UserRound],
] as const;
export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [help, setHelp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const passwordRules = [
    { label: "Minimum 8 caractères", valid: password.length >= 8 },
    { label: "Une lettre majuscule", valid: /[A-Z]/.test(password) },
    { label: "Une lettre minuscule", valid: /[a-z]/.test(password) },
    { label: "Un chiffre", valid: /[0-9]/.test(password) },
    { label: "Un caractère spécial", valid: /[\p{P}\p{S}]/u.test(password) },
  ];
  const isPasswordValid = passwordRules.every((rule) => rule.valid);
  if (user)
    return (
      <Navigate
        to={
          user.role === "etudiant"
            ? "/etudiant"
            : user.role === "enseignant"
              ? "/enseignant"
              : "/dashboard"
        }
        replace
      />
    );
  const enter = (role: Role) => {
    login(role, remember);
    navigate(
      role === "etudiant"
        ? "/etudiant"
        : role === "enseignant"
          ? "/enseignant"
          : "/dashboard",
    );
  };
  return (
    <div className="login-page">
      <aside className="login-brand">
        <Asset
          name="logo-white"
          className="login-logo"
          alt="Université Abou Bekr Belkaïd de Tlemcen"
        />
        <h1>EXAMENS · TLEMCEN</h1>
        <div className="brand-rule" />
        <p>Département Informatique</p>
        <Asset name="login-city" className="login-city" />
        <Asset name="login-illustration" className="login-illustration" />
      </aside>
      <main className="login-main">
        <div className="login-content">
          <h2>
            Bienvenue sur
            <br />
            Examens Tlemcen
          </h2>
          <p className="login-intro">
            Planifiez, validez et consultez les examens
            <br className="desktop-only" /> en toute simplicité
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!isPasswordValid) {
                setError("Veuillez respecter les conditions du mot de passe.");
                return;
              }
              setError(
                "Le serveur d’authentification n’est pas connecté. Utilisez un accès de démonstration ci-dessous.",
              );
            }}
          >
            <label className="login-field">
              Adresse e-mail
              <div>
                <Mail />
                <input
                  type="email"
                  aria-label="Adresse e-mail"
                  autoComplete="username"
                  placeholder="Votre adresse e-mail"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                />
              </div>
            </label>
            <label className="login-field">
              Mot de passe
              <div>
                <LockKeyhole />
                <input
                  type={show ? "text" : "password"}
                  aria-label="Mot de passe"
                  autoComplete="current-password"
                  aria-describedby={password ? "password-rules" : undefined}
                  placeholder="Entrez votre mot de passe"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={
                    show
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
            {password.length > 0 && (
              <ul
                className="password-rules"
                id="password-rules"
                aria-label="Conditions du mot de passe"
              >
                {passwordRules.map((rule) => (
                  <li
                    key={rule.label}
                    className={rule.valid ? "rule-valid" : "rule-invalid"}
                  >
                    <span aria-hidden="true">{rule.valid ? "✓" : "✗"}</span>{" "}
                    {rule.label} — {rule.valid ? "respecté" : "non respecté"}
                  </li>
                ))}
              </ul>
            )}
            <label className="remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Se souvenir de moi
            </label>
            <Button className="login-submit" type="submit">
              <LockKeyhole size={23} />
              Se connecter
            </Button>
            {error && (
              <p role="alert" className="login-error">
                {error}
              </p>
            )}
            <button
              type="button"
              className="forgot"
              onClick={() => setHelp(true)}
            >
              Mot de passe oublié ?
            </button>
          </form>
          <section className="demo-access">
            <h3>Se connecter en tant que (démo)</h3>
            <div>
              {demos.map(([role, label, Icon]) => (
                <button
                  key={role}
                  onClick={() => enter(role)}
                  aria-label={`Accès démo ${label}`}
                >
                  <Icon />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
      {help && (
        <Modal
          title="Réinitialiser le mot de passe"
          onClose={() => setHelp(false)}
        >
          <p>
            La connexion au serveur sera nécessaire pour envoyer un lien de
            réinitialisation. Pour découvrir l’interface, utilisez les accès de
            démonstration.
          </p>
          <Button onClick={() => setHelp(false)}>Compris</Button>
        </Modal>
      )}
    </div>
  );
}
