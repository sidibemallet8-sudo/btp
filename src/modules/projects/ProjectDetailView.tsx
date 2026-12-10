import React, { useState } from 'react';
import { ArrowLeft, Check, MapPin, Pencil, Trash2 } from 'lucide-react';
import { CONSTRUCTION_TYPES, NIYA_MODULES } from '../../config/modules';
import { formatCoordinatePair, formatHectares, formatPerimeter } from '../../services/geo/geometry';
import {
  ConstructionType,
  CreateProjectInput,
  LandParcel,
  ModuleId,
  NiyaProject,
} from '../../types/niya';
import { formatAreaSqm, formatFcfa, formatShortDate } from '../../utils/formatters';
import { MODULE_ICONS } from '../../utils/moduleIcons';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface ProjectDetailViewProps {
  project: NiyaProject;
  parcels: LandParcel[];
  onBack: () => void;
  onUpdateProject: (
    id: string,
    patch: Partial<CreateProjectInput>
  ) => Promise<NiyaProject | null>;
  onDeleteProject: (id: string) => Promise<boolean>;
  onOpenModule: (moduleId: ModuleId) => void;
  onOpenGeoForProject: (projectId: string) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  parcels,
  onBack,
  onUpdateProject,
  onDeleteProject,
  onOpenModule,
  onOpenGeoForProject,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const [constructionType, setConstructionType] = useState<ConstructionType>(
    project.constructionType
  );
  const [location, setLocation] = useState(project.location);
  const [landAreaRaw, setLandAreaRaw] = useState(
    project.landAreaSqm !== null ? String(project.landAreaSqm) : ''
  );
  const [budgetRaw, setBudgetRaw] = useState(
    project.estimatedBudgetFcfa !== null ? String(project.estimatedBudgetFcfa) : ''
  );
  const [description, setDescription] = useState(project.description);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const relatedModules = NIYA_MODULES.filter(
    (m) => m.id !== 'home' && m.id !== 'settings'
  );

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaveNotice(null);

    if (!name.trim() || !location.trim() || !description.trim()) {
      setErrorMsg('Le nom, la localisation et la description sont obligatoires.');
      return;
    }

    const landAreaSqm =
      landAreaRaw.trim() === '' ? null : Number(landAreaRaw.replace(',', '.'));
    if (landAreaSqm !== null && (Number.isNaN(landAreaSqm) || landAreaSqm <= 0)) {
      setErrorMsg('La surface du terrain doit être un nombre positif.');
      return;
    }

    const estimatedBudgetFcfa =
      budgetRaw.trim() === '' ? null : Number(budgetRaw.replace(/\s+/g, ''));
    if (
      estimatedBudgetFcfa !== null &&
      (Number.isNaN(estimatedBudgetFcfa) || estimatedBudgetFcfa < 0)
    ) {
      setErrorMsg('Le budget prévisionnel doit être un nombre valide.');
      return;
    }

    await onUpdateProject(project.id, {
      name: name.trim(),
      constructionType,
      location: location.trim(),
      landAreaSqm,
      estimatedBudgetFcfa,
      description: description.trim(),
    });

    setIsEditing(false);
    setSaveNotice('Modifications enregistrées.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  const handleDelete = async () => {
    await onDeleteProject(project.id);
    setIsDeleteOpen(false);
    onBack();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à mes projets</span>
        </button>

        <div className="flex items-center gap-2">
          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Modifier</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Supprimer</span>
          </button>
        </div>
      </div>

      {saveNotice && (
        <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-sm text-emerald-800">
          {saveNotice}
        </div>
      )}

      {isEditing ? (
        <form
          onSubmit={handleSaveEdit}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            Modifier les informations du projet
          </h2>

          {errorMsg && (
            <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">
              Nom du projet
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">
                Type de construction
              </label>
              <select
                value={constructionType}
                onChange={(e) => setConstructionType(e.target.value as ConstructionType)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              >
                {CONSTRUCTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">
                Localisation
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">
                Surface du terrain (m²)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={landAreaRaw}
                onChange={(e) => setLandAreaRaw(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">
                Budget prévisionnel (FCFA)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={budgetRaw}
                onChange={(e) => setBudgetRaw(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              required
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Enregistrer</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs text-slate-500 font-mono-tabular">
              {project.constructionType} · Créé le {formatShortDate(project.createdAt)} · Mis à jour le{' '}
              {formatShortDate(project.updatedAt)}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {project.name}
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500">Localisation</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{project.location}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Surface du terrain</p>
              <p className="text-sm font-semibold text-slate-900 mt-1 font-mono-tabular">
                {formatAreaSqm(project.landAreaSqm)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Budget prévisionnel</p>
              <p className="text-sm font-semibold text-slate-900 mt-1 font-mono-tabular">
                {formatFcfa(project.estimatedBudgetFcfa)}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Description du programme
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {project.description}
            </p>
          </div>
        </div>
      )}

      {/* Parcelles foncières liées */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Parcelles délimitées (NIYA GEO)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Surfaces et périmètres estimés en coordonnées WGS 84 (EPSG:4326).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenGeoForProject(project.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span>Ouvrir dans NIYA GEO</span>
          </button>
        </div>

        {parcels.length === 0 ? (
          <p className="text-sm text-slate-600">
            Aucune parcelle géographique n’est encore rattachée à ce projet. Utilisez NIYA GEO pour tracer le contour sur la carte OpenStreetMap.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {parcels.map((parcel) => (
              <div
                key={parcel.id}
                className="p-4 rounded-lg border border-slate-200 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{parcel.name}</p>
                  <span className="text-[11px] font-mono-tabular text-slate-500">
                    {parcel.coordinateSystem}
                  </span>
                </div>
                <p className="text-xs text-slate-700 font-mono-tabular">
                  {formatAreaSqm(parcel.areaSqm)} · {formatHectares(parcel.areaHectares)}
                </p>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  Périmètre : {formatPerimeter(parcel.perimeterMeters)} · Centroïde :{' '}
                  {formatCoordinatePair(parcel.centroid)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Linked Modules */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Modules métier associés
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            NIYA GEO est opérationnel pour la délimitation foncière ; les autres ateliers sont en préparation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {relatedModules.map((mod) => {
            const Icon = MODULE_ICONS[mod.id];
            const isActive = mod.status === 'active';
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() =>
                  mod.id === 'geo'
                    ? onOpenGeoForProject(project.id)
                    : onOpenModule(mod.id)
                }
                className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-blue-700' : 'text-slate-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{mod.shortLabel}</p>
                    <p className="text-xs text-slate-500 truncate">{mod.domain}</p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-mono-tabular shrink-0 ${
                    isActive ? 'text-blue-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {isActive ? 'Actif' : 'Prévu'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Supprimer ce projet ?"
        message={`Confirmez-vous la suppression définitive de « ${project.name} » ?`}
        confirmLabel="Supprimer"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};
