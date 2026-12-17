import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Enseignant {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  specialite: string;
  grade: string;
}

const formulaireInitial = {
  nom: "",
  prenom: "",
  email: "",
  specialite: "",
  grade: "",
};

export function Enseignants() {
const [enseignants, setEnseignants] = useState<Enseignant[]>(() => {
  try {
    return JSON.parse(localStorage.getItem("enseignants") || "[]");
  } catch {
    return [];
  }
});

useEffect(() => {
  localStorage.setItem("enseignants", JSON.stringify(enseignants));
}, [enseignants]);  const [formulaire, setFormulaire] = useState(formulaireInitial);
  const [afficher, setAfficher] = useState(false);
  const [modification, setModification] = useState<number | null>(null);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState(false);

  const enregistrer = () => {
    if (
      enseignants.some(
        (e) =>
          e.email.toLowerCase() === formulaire.email.trim().toLowerCase() &&
          e.id !== modification
      )
    ) {
      setErreur(true);
      setMessage("Cette adresse e-mail existe déjà.");
      return;
    }

    if (modification !== null) {
      setEnseignants(
        enseignants.map((e) =>
          e.id === modification
            ? { ...formulaire, id: modification }
            : e
        )
      );

      setMessage("Enseignant modifié avec succès.");
    } else {
      setEnseignants([
        ...enseignants,
        { ...formulaire, id: Date.now() },
      ]);

      setMessage("Enseignant ajouté avec succès.");
    }

    setErreur(false);
    setAfficher(false);
    setFormulaire(formulaireInitial);
    setModification(null);
  };

  const modifier = (enseignant: Enseignant) => {
    setFormulaire(enseignant);
    setModification(enseignant.id);
    setAfficher(true);
    setMessage("");
  };

  const supprimer = (id: number) => {
    if (!window.confirm("Supprimer cet enseignant ?")) return;

    setEnseignants(
      enseignants.filter((e) => e.id !== id)
    );

    setErreur(false);
    setMessage("Enseignant supprimé avec succès.");
  };

  const resultats = enseignants.filter((e) =>
    `${e.nom} ${e.prenom} ${e.email} ${e.specialite}`
      .toLowerCase()
      .includes(recherche.toLowerCase())
  );

  return (
    <div className="gestion-generale">
      <h1>Gestion des enseignants</h1>

      <section className="panel gestion-panel">
        <div className="gestion-form">
          <input
            placeholder="Rechercher un enseignant..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />

          <button
            className="btn btn-primary"
            onClick={() => {
              setFormulaire(formulaireInitial);
              setModification(null);
              setMessage("");
              setAfficher(true);
            }}
          >
            <Plus size={18} />
            Ajouter un enseignant
          </button>
        </div>

        {message && (
          <p className={erreur ? "gestion-error" : "gestion-success"}>
            {message}
          </p>
        )}

        {afficher && (
          <form
            className="admin-form"
            onSubmit={(e) => {
              e.preventDefault();
              enregistrer();
            }}
          >
            <h2>
              {modification !== null
                ? "Modifier un enseignant"
                : "Ajouter un enseignant"}
            </h2>

            <label>
              Nom
              <input
                required
                value={formulaire.nom}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    nom: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Prénom
              <input
                required
                value={formulaire.prenom}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    prenom: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Email
              <input
                type="email"
                required
                value={formulaire.email}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    email: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Spécialité
              <input
                required
                value={formulaire.specialite}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    specialite: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Grade
              <select
                required
                value={formulaire.grade}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    grade: e.target.value,
                  })
                }
              >
                <option value="">Sélectionner un grade</option>
                <option value="Professeur">Professeur</option>
                <option value="MCA">MCA</option>
                <option value="MCB">MCB</option>
                <option value="MAA">MAA</option>
                <option value="MAB">MAB</option>
              </select>
            </label>

            <div className="gestion-actions">
              <button type="submit" className="btn btn-primary">
                Enregistrer
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setAfficher(false)}
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Spécialité</th>
              <th>Grade</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {resultats.map((e) => (
              <tr key={e.id}>
                <td>{e.nom}</td>
                <td>{e.prenom}</td>
                <td>{e.email}</td>
                <td>{e.specialite}</td>
                <td>{e.grade}</td>

                <td className="gestion-actions">
                  <button
                    className="btn btn-outline"
                    onClick={() => modifier(e)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => supprimer(e.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {resultats.length === 0 && (
          <p className="empty-state">Aucun enseignant trouvé.</p>
        )}
      </section>
    </div>
  );
}