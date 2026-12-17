import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Upload } from "lucide-react";

interface Salle {
  id: string;
  nom: string;
  capacite: number;
  localisation: string;
}

const formulaireInitial = {
  nom: "",
  capacite: "",
  localisation: "",
};

export function Salles() {
  const [salles, setSalles] = useState<Salle[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("salles") || "[]");
    } catch {
      return [];
    }
  });

  const [formulaire, setFormulaire] = useState(formulaireInitial);
  const [afficher, setAfficher] = useState(false);
  const [modification, setModification] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem("salles", JSON.stringify(salles));
  }, [salles]);

  const enregistrer = () => {
    const nom = formulaire.nom.trim();
    const capacite = Number(formulaire.capacite);
    const localisation = formulaire.localisation.trim();

    if (!nom || !localisation) {
      setErreur(true);
      setMessage("Veuillez remplir tous les champs.");
      return;
    }

    if (!Number.isInteger(capacite) || capacite <= 0) {
      setErreur(true);
      setMessage("La capacité doit être un entier supérieur à 0.");
      return;
    }

    if (
      salles.some(
        (s) =>
          s.nom.toLowerCase() === nom.toLowerCase() &&
          s.id !== modification
      )
    ) {
      setErreur(true);
      setMessage("Cette salle existe déjà.");
      return;
    }

    const salle: Salle = {
      id: modification ?? String(Date.now()),
      nom,
      capacite,
      localisation,
    };

    if (modification !== null) {
      setSalles(
        salles.map((s) =>
          s.id === modification ? salle : s
        )
      );

      setMessage("Salle modifiée avec succès.");
    } else {
      setSalles([...salles, salle]);
      setMessage("Salle ajoutée avec succès.");
    }

    setErreur(false);
    setAfficher(false);
    setFormulaire(formulaireInitial);
    setModification(null);
  };

  const modifier = (salle: Salle) => {
    setFormulaire({
      nom: salle.nom,
      capacite: String(salle.capacite),
      localisation: salle.localisation,
    });

    setModification(salle.id);
    setAfficher(true);
    setMessage("");
  };

  const supprimer = (id: string) => {
    if (!window.confirm("Voulez-vous supprimer cette salle ?")) {
      return;
    }

    setSalles(salles.filter((s) => s.id !== id));

    setErreur(false);
    setMessage("Salle supprimée avec succès.");
  };

  const importerExcel = async (file?: File) => {
    if (!file) return;

    setLoading(true);
    setMessage("");

    try {
      const data = await file.arrayBuffer();
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];

      const rows = XLSX.utils.sheet_to_json<
        Record<string, unknown>
      >(sheet);

      if (rows.length === 0) {
        throw new Error("Le fichier Excel est vide.");
      }

      const noms = new Set(
        salles.map((s) => s.nom.toLowerCase())
      );

      const nouvellesSalles = rows.map((row, index) => {
        const nom = String(row.Nom ?? "").trim();
        const capacite = Number(row.Capacite);
        const localisation = String(row.Localisation ?? "").trim();

        if (!nom || !localisation) {
          throw new Error(
            `Champs manquants à la ligne ${index + 2}.`
          );
        }

        if (!Number.isInteger(capacite) || capacite <= 0) {
          throw new Error(
            `Capacité invalide à la ligne ${index + 2}.`
          );
        }

        if (noms.has(nom.toLowerCase())) {
          throw new Error(`Salle en double : ${nom}`);
        }

        noms.add(nom.toLowerCase());

        return {
          id: `${Date.now()}-${index}`,
          nom,
          capacite,
          localisation,
        };
      });

      setSalles((previous) => [
        ...previous,
        ...nouvellesSalles,
      ]);

      setErreur(false);
      setMessage(
        `${nouvellesSalles.length} salle(s) importée(s) avec succès.`
      );
    } catch (error) {
      setErreur(true);
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const resultats = salles.filter((s) =>
    `${s.nom} ${s.capacite} ${s.localisation}`
      .toLowerCase()
      .includes(recherche.toLowerCase())
  );

  return (
    <div className="gestion-generale">
      <h1>Gestion des salles</h1>

      <section className="panel gestion-panel">

        <div className="gestion-form">
          <input
            placeholder="Rechercher une salle..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />

          <button
            className="btn btn-primary"
            disabled={loading}
            onClick={() => {
              setFormulaire(formulaireInitial);
              setModification(null);
              setAfficher(true);
              setMessage("");
            }}
          >
            <Plus size={18} />
            Ajouter une salle
          </button>

          <label className="btn btn-outline">
            <Upload size={18} />
            Importer Excel

            <input
              type="file"
              accept=".xlsx,.xls"
              hidden
              disabled={loading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                importerExcel(file);
              }}
            />
          </label>
        </div>

        {loading && (
          <p role="status">Importation en cours...</p>
        )}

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
              {modification
                ? "Modifier une salle"
                : "Ajouter une salle"}
            </h2>

            <label>
              Nom de la salle
              <input
                required
                placeholder="Exemple : A12"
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
              Capacité
              <input
                type="number"
                min="1"
                step="1"
                required
                placeholder="Exemple : 50"
                value={formulaire.capacite}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    capacite: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Localisation
              <input
                required
                placeholder="Exemple : Bloc A"
                value={formulaire.localisation}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    localisation: e.target.value,
                  })
                }
              />
            </label>

            <div className="gestion-actions">

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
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
              <th>Nom de la salle</th>
              <th>Capacité</th>
              <th>Localisation</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {resultats.map((s) => (
              <tr key={s.id}>
                <td>{s.nom}</td>
                <td>{s.capacite} places</td>
                <td>{s.localisation}</td>

                <td className="gestion-actions">
                  <button
                    className="btn btn-outline"
                    aria-label="Modifier"
                    disabled={loading}
                    onClick={() => modifier(s)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="btn btn-danger"
                    aria-label="Supprimer"
                    disabled={loading}
                    onClick={() => supprimer(s.id)}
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
            Aucune salle trouvée.
          </p>
        )}

      </section>
    </div>
  );
}
