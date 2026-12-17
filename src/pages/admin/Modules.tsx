import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Upload } from "lucide-react";
import { AutocompleteInput } from "../../components/AutocompleteInput";
interface Module {
  id: string;
  code: string;
  nom: string;
  semestre: string;
  enseignant: string;
}

interface Enseignant {
  id: number;
  nom: string;
  prenom: string;
}

const formulaireInitial = {
  code: "",
  nom: "",
  semestre: "",
  enseignant: "",
};

export function Modules() {
  const [modules, setModules] = useState<Module[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("modules") || "[]");
    } catch {
      return [];
    }
  });

  const [enseignants] = useState<Enseignant[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("enseignants") || "[]");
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
    localStorage.setItem("modules", JSON.stringify(modules));
  }, [modules]);

  const enregistrer = () => {
    const code = formulaire.code.trim().toUpperCase();

    if (!code || !formulaire.nom.trim()) {
      setErreur(true);
      setMessage("Veuillez remplir tous les champs.");
      return;
    }

    if (
      modules.some(
        (m) =>
          m.code.toUpperCase() === code &&
          m.id !== modification
      )
    ) {
      setErreur(true);
      setMessage("Ce code de module existe déjà.");
      return;
    }

    const module = {
      ...formulaire,
      code,
      nom: formulaire.nom.trim(),
      id: modification ?? String(Date.now()),
    };

    if (modification !== null) {
      setModules(
        modules.map((m) =>
          m.id === modification ? module : m
        )
      );
      setMessage("Module modifié avec succès.");
    } else {
      setModules([...modules, module]);
      setMessage("Module ajouté avec succès.");
    }

    setErreur(false);
    setAfficher(false);
    setFormulaire(formulaireInitial);
    setModification(null);
  };

  const modifier = (module: Module) => {
    setFormulaire(module);
    setModification(module.id);
    setAfficher(true);
    setMessage("");
  };

  const supprimer = (id: string) => {
    if (!window.confirm("Supprimer ce module ?")) return;

    setModules(modules.filter((m) => m.id !== id));
    setErreur(false);
    setMessage("Module supprimé avec succès.");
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

      const codes = new Set(
        modules.map((m) => m.code.toUpperCase())
      );

      const nouveauxModules = rows.map((row, index) => {
        const code = String(row.Code ?? "").trim().toUpperCase();
        const nom = String(row.Nom ?? "").trim();
        const semestre = String(row.Semestre ?? "").trim();
        const enseignant = String(row.Enseignant ?? "").trim();

        if (!code || !nom || !semestre) {
          throw new Error(
            `Champs manquants à la ligne ${index + 2}.`
          );
        }

        if (codes.has(code)) {
          throw new Error(`Code en double : ${code}`);
        }

        if (!["S1", "S2"].includes(semestre)) {
          throw new Error(`Semestre incorrect : ${semestre}`);
        }

       

        codes.add(code);

        return {
  id: `${Date.now()}-${index}`,
  code,
  nom,
  semestre,
  enseignant: enseignants.some(
    (e) => String(e.id) === enseignant
  ) ? enseignant : "",
};
      });

      setModules((previous) => [
        ...previous,
        ...nouveauxModules,
      ]);

      setErreur(false);
      setMessage(
        `${nouveauxModules.length} module(s) importé(s).`
      );
    } catch (error) {
      setErreur(true);
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const nomEnseignant = (id: string) => {
    const enseignant = enseignants.find(
      (e) => String(e.id) === id
    );

    return enseignant
      ? `${enseignant.nom} ${enseignant.prenom}`
     : "Non affecté";
  };

  const resultats = modules.filter((m) =>
    `${m.code} ${m.nom} ${m.semestre} ${nomEnseignant(m.enseignant)}`
      .toLowerCase()
      .includes(recherche.toLowerCase())
  );

  return (
    <div className="gestion-generale">
      <h1>Gestion des modules</h1>

      <section className="panel gestion-panel">
        <div className="gestion-form">
          <input
            placeholder="Rechercher un module..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />

          <button
            className="btn btn-primary"
            onClick={() => {
              setFormulaire(formulaireInitial);
              setModification(null);
              setAfficher(true);
              setMessage("");
            }}
          >
            <Plus size={18} />
            Ajouter un module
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
                ? "Modifier le module"
                : "Ajouter un module"}
            </h2>

            <label>
              Code du module
              <input
                required
                value={formulaire.code}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    code: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Nom du module
              <AutocompleteInput
  label="Nom du module"
  value={formulaire.nom}
  options={[
    "Architectures logicielles",
    "Data Mining",
    "Réseaux et protocoles",
    "Management agile",
    "Bases de données",
    "Génie Logiciel",
    "Développement Web",
    ...modules.map((m) => m.nom),
  ]}
  onChange={(value) =>
    setFormulaire({ ...formulaire, nom: value })
  }
/>
            </label>

            <label>
              Semestre
              <select
                required
                value={formulaire.semestre}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    semestre: e.target.value,
                  })
                }
              >
                <option value="">Sélectionner</option>
                <option value="S1">Semestre 1</option>
                <option value="S2">Semestre 2</option>
              </select>
            </label>

            <label>
              Enseignant responsable
              <select
                required
                value={formulaire.enseignant}
                onChange={(e) =>
                  setFormulaire({
                    ...formulaire,
                    enseignant: e.target.value,
                  })
                }
              >
                <option value="">Sélectionner</option>

                {enseignants.map((e) => (
                  <option key={e.id} value={String(e.id)}>
                    {e.nom} {e.prenom}
                  </option>
                ))}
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
              <th>Code</th>
              <th>Nom du module</th>
              <th>Semestre</th>
              <th>Enseignant responsable</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {resultats.map((m) => (
              <tr key={m.id}>
                <td>{m.code}</td>
                <td>{m.nom}</td>
                <td>{m.semestre}</td>
                <td>{nomEnseignant(m.enseignant)}</td>

                <td className="gestion-actions">
                  <button
                    className="btn btn-outline"
                    aria-label="Modifier"
                    onClick={() => modifier(m)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="btn btn-danger"
                    aria-label="Supprimer"
                    onClick={() => supprimer(m.id)}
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
            Aucun module trouvé.
          </p>
        )}
      </section>
    </div>
  );
}
