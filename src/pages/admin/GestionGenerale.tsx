import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { AutocompleteInput } from "../../components/AutocompleteInput";
type Categorie =
  | "Années universitaires"
  | "Semestres"
  | "Niveaux"
  | "Parcours"
  | "Groupes";

interface Element {
  id: number;
  nom: string;
}

const categories: Categorie[] = [
  "Années universitaires",
  "Semestres",
  "Niveaux",
  "Parcours",
  "Groupes",
];
const suggestions = {
  "Années universitaires": [
    "2025/2026", "2026/2027", "2027/2028"
  ],
  Semestres: ["Semestre 1", "Semestre 2"],
  Niveaux: [
    "ING1", "ING2", "ING3", "ING4", "ING5",
    "L1", "L2", "L3", "M1", "M2"
  ],
  Parcours: [
    "Génie Logiciel",
    "Intelligence Artificielle",
    "Réseaux",
    "Data Science"
  ],
  Groupes: [
    "Groupe A", "Groupe B", "Groupe C", "Groupe D"
  ],
};
export function GestionGenerale() {
  const [categorie, setCategorie] =
    useState<Categorie>("Années universitaires");

  const [donnees, setDonnees] = useState<
    Record<Categorie, Element[]>
  >({
    "Années universitaires": [
      { id: 1, nom: "2026/2027" },
    ],
    Semestres: [
      { id: 2, nom: "Semestre 1" },
      { id: 3, nom: "Semestre 2" },
    ],
    Niveaux: [
      { id: 4, nom: "ING4" },
      { id: 5, nom: "ING5" },
    ],
    Parcours: [
      { id: 6, nom: "Génie Logiciel" },
    ],
    Groupes: [
      { id: 7, nom: "Groupe A" },
      { id: 8, nom: "Groupe B" },
    ],
  });

  const [nom, setNom] = useState("");
  const [modification, setModification] =
    useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState(false);

  const enregistrer = () => {
    if (!nom.trim()) {
      setErreur(true);
      setMessage("Veuillez remplir le champ.");
      return;
    }

    if (
      donnees[categorie].some(
        (item) =>
          item.nom.toLowerCase() === nom.trim().toLowerCase() &&
          item.id !== modification
      )
    ) {
      setErreur(true);
      setMessage("Cet élément existe déjà.");
      return;
    }

    if (modification !== null) {
      setDonnees((previous) => ({
        ...previous,
        [categorie]: previous[categorie].map((item) =>
          item.id === modification
            ? { ...item, nom: nom.trim() }
            : item
        ),
      }));

      setMessage("Modification réussie.");
    } else {
      setDonnees((previous) => ({
        ...previous,
        [categorie]: [
          ...previous[categorie],
          { id: Date.now(), nom: nom.trim() },
        ],
      }));

      setMessage("Ajout effectué avec succès.");
    }

    setErreur(false);
    setNom("");
    setModification(null);
  };

  const supprimer = (id: number) => {
    if (!window.confirm("Confirmer la suppression ?")) return;

    setDonnees((previous) => ({
      ...previous,
      [categorie]: previous[categorie].filter(
        (item) => item.id !== id
      ),
    }));

    setErreur(false);
    setMessage("Suppression réussie.");
    setNom("");
    setModification(null);
  };

  return (
    <div className="gestion-generale">
      <h1>Gestion générale</h1>

      <div className="gestion-tabs">
        {categories.map((item) => (
          <button
            key={item}
            className={categorie === item ? "active" : ""}
            onClick={() => {
              setCategorie(item);
              setNom("");
              setModification(null);
              setMessage("");
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="panel gestion-panel">
        <h2>{categorie}</h2>

        <form
          className="gestion-form"
          onSubmit={(e) => {
            e.preventDefault();
            enregistrer();
          }}
        >
          <AutocompleteInput
  label="Nom"
  value={nom}
  options={suggestions[categorie]}
  onChange={setNom}
/>

          <button type="submit" className="btn btn-primary">
            <Plus size={18} />
            {modification !== null ? "Enregistrer" : "Ajouter"}
          </button>
        </form>

        {message && (
          <p className={erreur ? "gestion-error" : "gestion-success"}>
            {message}
          </p>
        )}

        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {donnees[categorie].map((item) => (
              <tr key={item.id}>
                <td>{item.nom}</td>

                <td className="gestion-actions">
                  <button
                    className="btn btn-outline"
                    onClick={() => {
                      setNom(item.nom);
                      setModification(item.id);
                      setMessage("");
                    }}
                  >
                    <Pencil size={16} />
                    Modifier
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => supprimer(item.id)}
                  >
                    <Trash2 size={16} />
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}