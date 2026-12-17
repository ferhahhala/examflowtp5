import { useEffect, useState } from "react";
import { readLocalList } from "../../data/referentiels";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Etudiant {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  email: string;
  niveau: string;
  specialite: string;
  groupe: string;
}

const formulaireInitial = {
  matricule: "",
  nom: "",
  prenom: "",
  email: "",
  niveau: "",
  specialite: "",
  groupe: "",
};

export function Etudiants() {
  const [etudiants, setEtudiants] = useState(() => readLocalList<Etudiant>("etudiants"));
  useEffect(() => {
    localStorage.setItem("etudiants", JSON.stringify(etudiants));
  }, [etudiants]);
  const [formulaire, setFormulaire] = useState(formulaireInitial);
  const [afficher, setAfficher] = useState(false);
  const [modification, setModification] = useState<number | null>(null);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState(false);

  const enregistrer = () => {
    // Vérification du matricule
    if (
      etudiants.some(
        (e) =>
          e.matricule === formulaire.matricule.trim() &&
          e.id !== modification
      )
    ) {
      setErreur(true);
      setMessage("Ce matricule existe déjà.");
      return;
    }

    // Vérification de l'email
    if (
      etudiants.some(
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
      setEtudiants(
        etudiants.map((e) =>
          e.id === modification
            ? { ...formulaire, id: modification }
            : e
        )
      );

      setMessage("Étudiant modifié avec succès.");
    } else {
      setEtudiants([
        ...etudiants,
        { ...formulaire, id: Date.now() },
      ]);

      setMessage("Étudiant ajouté avec succès.");
    }

    setErreur(false);
    setAfficher(false);
    setFormulaire(formulaireInitial);
    setModification(null);
  };

  const modifier = (etudiant: Etudiant) => {
    setFormulaire(etudiant);
    setModification(etudiant.id);
    setAfficher(true);
    setMessage("");
  };

  const supprimer = (id: number) => {
    if (!window.confirm("Supprimer cet étudiant ?")) return;

    setEtudiants(
      etudiants.filter((e) => e.id !== id)
    );

    setErreur(false);
    setMessage("Étudiant supprimé avec succès.");
  };

  const resultats = etudiants.filter((e) =>
    `${e.matricule} ${e.nom} ${e.prenom} ${e.email} ${e.niveau} ${e.specialite} ${e.groupe}`
      .toLowerCase()
      .includes(recherche.toLowerCase())
  );

  return (
    <div className="gestion-generale">
      <h1>Gestion des étudiants</h1>

      <section className="panel gestion-panel">
        <div className="gestion-form">
          <input
            placeholder="Rechercher un étudiant..."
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
            Ajouter un étudiant
          </button>
        </div>

        {message && (
          <p
            role={erreur ? "alert" : "status"}
            className={erreur ? "gestion-error" : "gestion-success"}
          >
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
                ? "Modifier un étudiant"
                : "Ajouter un étudiant"}
            </h2>

            <label>
              Matricule
              <input
                required
                value={formulaire.matricule}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    matricule: e.target.value,
                  })
                }
              />
            </label>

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
              Niveau
              <select
                required
                value={formulaire.niveau}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    niveau: e.target.value,
                  })
                }
              >
                <option value="">Sélectionner un niveau</option>
                <option value="ING1">ING1</option>
                <option value="ING2">ING2</option>
                <option value="ING3">ING3</option>
                <option value="ING4">ING4</option>
                <option value="ING5">ING5</option>
                <option value="L1">L1</option>
                <option value="L2">L2</option>
                <option value="L3">L3</option>
                <option value="M1">M1</option>
                <option value="M2">M2</option>
              </select>
            </label>

            <label>
              Spécialité
              <select
                required
                value={formulaire.specialite}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    specialite: e.target.value,
                  })
                }
              >
                <option value="">Sélectionner une spécialité</option>
                <option value="Génie Logiciel">Génie Logiciel</option>
                <option value="Intelligence Artificielle">
                  Intelligence Artificielle
                </option>
                <option value="Systèmes Informatiques">
                  Systèmes Informatiques
                </option>
                <option value="Réseaux">Réseaux</option>
                <option value="Data Science">Data Science</option>
              </select>
            </label>

            <label>
              Groupe
              <select
                required
                value={formulaire.groupe}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    groupe: e.target.value,
                  })
                }
              >
                <option value="">Sélectionner un groupe</option>
                <option value="Groupe A">Groupe A</option>
                <option value="Groupe B">Groupe B</option>
                <option value="Groupe C">Groupe C</option>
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
              <th>Matricule</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Niveau</th>
              <th>Spécialité</th>
              <th>Groupe</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {resultats.map((e) => (
              <tr key={e.id}>
                <td>{e.matricule}</td>
                <td>{e.nom}</td>
                <td>{e.prenom}</td>
                <td>{e.email}</td>
                <td>{e.niveau}</td>
                <td>{e.specialite}</td>
                <td>{e.groupe}</td>

                <td className="gestion-actions">
                  <button
                    className="btn btn-outline"
                    aria-label="Modifier"
                    onClick={() => modifier(e)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="btn btn-danger"
                    aria-label="Supprimer"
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
          <p className="empty-state">
            Aucun étudiant trouvé.
          </p>
        )}
      </section>
    </div>
  );
}
