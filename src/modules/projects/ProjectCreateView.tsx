import React, { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { CONSTRUCTION_TYPES, WEST_AFRICA_LOCATIONS } from '../../config/modules';
import { ConstructionType, CreateProjectInput, NiyaProject } from '../../types/niya';
import { formatFcfa } from '../../utils/formatters';

interface ProjectCreateViewProps {
  defaultLocation: string;
  onCreateProject: (input: CreateProjectInput) => Promise<NiyaProject>;
  onCancel: () => void;
  onSuccess: (createdProject: NiyaProject) => void;
}

export const ProjectCreateView: React.FC<ProjectCreateViewProps> = ({
  defaultLocation,
  onCreateProject,
  onCancel,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [constructionType, setConstructionType] = useState<ConstructionType>(
    CONSTRUCTION_TYPES[0]
  );
  const [location, setLocation] = useState(defaultLocation || '');
  const [landAreaRaw, setLandAreaRaw] = useState('');
  const [budgetRaw, setBudgetRaw] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const parsedBudget =
    budgetRaw.trim() === '' ? null : Number(budgetRaw.replace(/\s+/g, ''));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Veuillez saisir le nom du projet.');
      return;
    }

    if (!location.trim()) {
      setErrorMessage('Veuillez indiquer la localisation du projet.');
      return;
    }

    const landAreaSqm =
      landAreaRaw.trim() === '' ? null : Number(landAreaRaw.replace(',', '.'));
    if (landAreaSqm !== null && (Number.isNaN(landAreaSqm) || landAreaSqm <= 0)) {
      setErrorMessage('La surface du terrain doit être un nombre positif en m².');
      return;
    }

    if (parsedBudget !== null && (Number.isNaN(parsedBudget) || parsedBudget < 0)) {
      setErrorMessage('Le budget prévisionnel en FCFA doit être un nombre valide.');
      return;
    }

    if (!description.trim()) {
      setErrorMessage('Veuillez ajouter une description succincte du projet.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await onCreateProject({
        name,
        constructionType,
        location,
        landAreaSqm,
        estimatedBudgetFcfa: parsedBudget,
        description,
      });
      onSuccess(created);
    } catch {
      setErrorMessage('Une erreur est survenue lors de l’enregistrement du projet.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-3 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>

        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Créer un nouveau projet
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Renseignez les informations initiales du projet. Ces données sont enregistrées et conservées dans votre espace de travail.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
        noValidate
      >
        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800"
          >
            {errorMessage}
          </div>
        )}

        {/* Nom du projet */}
        <div>
          <label htmlFor="project-name" className="block text-sm font-medium text-slate-800 mb-1.5">
            Nom du projet <span className="text-red-600">*</span>
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. : Résidence familiale à Hamdallaye ACI"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            required
          />
        </div>

        {/* Type de construction & Localisation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="construction-type"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Type de construction <span className="text-red-600">*</span>
            </label>
            <select
              id="construction-type"
              value={constructionType}
              onChange={(e) => setConstructionType(e.target.value as ConstructionType)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            >
              {CONSTRUCTION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="project-location"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Localisation <span className="text-red-600">*</span>
            </label>
            <input
              id="project-location"
              type="text"
              list="niya-locations-suggestions"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex. : Bamako, Mali"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
              required
            />
            <datalist id="niya-locations-suggestions">
              {WEST_AFRICA_LOCATIONS.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Surface du terrain & Budget prévisionnel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="land-area"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Surface du terrain (m²) <span className="text-xs font-normal text-slate-500">— si connue</span>
            </label>
            <input
              id="land-area"
              type="number"
              min="1"
              step="0.01"
              value={landAreaRaw}
              onChange={(e) => setLandAreaRaw(e.target.value)}
              placeholder="Ex. : 450"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono-tabular placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            />
          </div>

          <div>
            <label
              htmlFor="budget-fcfa"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Budget prévisionnel (FCFA) <span className="text-xs font-normal text-slate-500">— optionnel</span>
            </label>
            <input
              id="budget-fcfa"
              type="number"
              min="0"
              step="1000"
              value={budgetRaw}
              onChange={(e) => setBudgetRaw(e.target.value)}
              placeholder="Ex. : 45000000"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono-tabular placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            />
            {parsedBudget !== null && !Number.isNaN(parsedBudget) && parsedBudget >= 0 && (
              <p className="text-xs text-slate-500 mt-1 font-mono-tabular">
                Montant saisi : {formatFcfa(parsedBudget)}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="project-description"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Description du projet <span className="text-red-600">*</span>
          </label>
          <textarea
            id="project-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez le programme architectural envisagé, le nombre de niveaux souhaités, les usages ou contraintes spécifiques..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            required
          />
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{isSubmitting ? 'Enregistrement...' : 'Enregistrer le projet'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
