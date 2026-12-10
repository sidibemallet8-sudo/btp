import React, { useEffect, useState } from 'react';
import { Check, Code2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { FastApiClient } from '../../services/api/FastApiClient';
import {
  formatCoordinatePair,
  formatHectares,
  formatPerimeter,
  ParcelComputedMetrics,
  ParcelValidationResult,
} from '../../services/geo/geometry';
import {
  GeoSearchResult,
  LandParcel,
  LngLatTuple,
  NiyaProject,
} from '../../types/niya';
import { formatAreaSqm, formatShortDate } from '../../utils/formatters';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface ParcelSidePanelProps {
  projects: NiyaProject[];
  selectedProjectId: string;
  onSelectProjectId: (id: string) => void;
  onCreateProjectShortcut: () => void;
  selectedSearchPlace: GeoSearchResult | null;
  vertices: LngLatTuple[];
  validation: ParcelValidationResult;
  metrics: ParcelComputedMetrics | null;
  editingParcel: LandParcel | null;
  savedParcels: LandParcel[];
  onRemoveVertex: (index: number) => void;
  onSaveParcel: (name: string, notes: string) => Promise<void>;
  onCancelEditing: () => void;
  onLoadParcelForEdit: (parcel: LandParcel) => void;
  onDeleteParcel: (parcelId: string) => Promise<boolean>;
}

export const ParcelSidePanel: React.FC<ParcelSidePanelProps> = ({
  projects,
  selectedProjectId,
  onSelectProjectId,
  onCreateProjectShortcut,
  selectedSearchPlace,
  vertices,
  validation,
  metrics,
  editingParcel,
  savedParcels,
  onRemoveVertex,
  onSaveParcel,
  onCancelEditing,
  onLoadParcelForEdit,
  onDeleteParcel,
}) => {
  const [parcelName, setParcelName] = useState('');
  const [parcelNotes, setParcelNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [parcelToDelete, setParcelToDelete] = useState<LandParcel | null>(null);
  const [inspectedParcelId, setInspectedParcelId] = useState<string | null>(null);

  useEffect(() => {
    if (editingParcel) {
      setParcelName(editingParcel.name);
      setParcelNotes(editingParcel.notes);
    } else {
      setParcelName('');
      setParcelNotes('');
    }
    setFormError(null);
  }, [editingParcel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaveFeedback(null);

    if (!selectedProjectId) {
      setFormError('Sélectionnez ou créez d’abord un projet pour y rattacher cette parcelle.');
      return;
    }

    if (!parcelName.trim()) {
      setFormError('Veuillez nommer la parcelle (ex. : Lot A / Parcelle principale).');
      return;
    }

    if (!validation.valid || !metrics) {
      setFormError(
        validation.reason ||
          'La géométrie actuelle n’est pas valide pour être enregistrée.'
      );
      return;
    }

    setIsSaving(true);
    try {
      await onSaveParcel(parcelName.trim(), parcelNotes.trim());
      setSaveFeedback(
        editingParcel
          ? 'Parcelle mise à jour dans le projet.'
          : 'Parcelle enregistrée dans le projet.'
      );
      if (!editingParcel) {
        setParcelName('');
        setParcelNotes('');
      }
      setTimeout(() => setSaveFeedback(null), 4000);
    } catch {
      setFormError('Erreur lors de l’enregistrement local de la parcelle.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!parcelToDelete) return;
    await onDeleteParcel(parcelToDelete.id);
    if (inspectedParcelId === parcelToDelete.id) {
      setInspectedParcelId(null);
    }
    setParcelToDelete(null);
  };

  const postGisHelper = new FastApiClient('');

  return (
    <div className="space-y-4">
      {/* 1. Rattachement Projet */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="geo-project-select"
            className="text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Projet associé
          </label>
          <button
            type="button"
            onClick={onCreateProjectShortcut}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nouveau projet</span>
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600 space-y-2">
            <p>
              Aucun projet n’existe encore. Vous pouvez tracer et mesurer sur la carte, puis créer un projet pour enregistrer la parcelle.
            </p>
            <button
              type="button"
              onClick={onCreateProjectShortcut}
              className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-medium cursor-pointer"
            >
              Créer un projet
            </button>
          </div>
        ) : (
          <select
            id="geo-project-select"
            value={selectedProjectId}
            onChange={(e) => onSelectProjectId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-700"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.location})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* 2. Lieu recherché (si sélectionné) */}
      {selectedSearchPlace && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-blue-700">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>Point géographique sélectionné</span>
          </div>
          <p className="text-xs text-slate-800 leading-snug">
            {selectedSearchPlace.displayName}
          </p>
          <p className="text-xs font-mono-tabular text-slate-500">
            WGS 84 : {selectedSearchPlace.lat.toFixed(6)}, {selectedSearchPlace.lon.toFixed(6)}
          </p>
        </div>
      )}

      {/* 3. Mesures en temps réel & Fiabilité */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Informations du terrain
          </h2>
          <span className="text-[11px] font-mono-tabular text-slate-500">
            EPSG:4326
          </span>
        </div>

        {/* Honesty & Precision Notice */}
        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600 leading-relaxed">
          <span className="font-medium text-slate-800">Estimation cartographique :</span>{' '}
          les surfaces et périmètres sont calculés géodésiquement (Turf.js / WGS 84) à partir des points saisis et ne remplacent pas un relevé topographique certifié par un géomètre.
        </div>

        {/* Validity status */}
        <div
          className={`p-3 rounded-lg border text-xs ${
            validation.valid
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
              : 'border-amber-200 bg-amber-50/70 text-amber-900'
          }`}
        >
          <p className="font-semibold">
            {validation.valid
              ? 'Polygone valide (prêt pour enregistrement)'
              : vertices.length === 0
              ? 'Aucun point placé'
              : 'Tracé incomplet ou invalide'}
          </p>
          {!validation.valid && validation.reason && (
            <p className="mt-1 leading-relaxed">{validation.reason}</p>
          )}
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-lg border border-slate-200">
            <p className="text-[11px] text-slate-500">Surface estimée (m²)</p>
            <p className="font-semibold text-slate-900 mt-1 font-mono-tabular">
              {metrics ? formatAreaSqm(metrics.areaSqm) : '—'}
            </p>
          </div>
          <div className="p-3 rounded-lg border border-slate-200">
            <p className="text-[11px] text-slate-500">Surface (hectares)</p>
            <p className="font-semibold text-slate-900 mt-1 font-mono-tabular">
              {metrics ? formatHectares(metrics.areaHectares) : '—'}
            </p>
          </div>
          <div className="p-3 rounded-lg border border-slate-200">
            <p className="text-[11px] text-slate-500">Périmètre estimé</p>
            <p className="font-semibold text-slate-900 mt-1 font-mono-tabular">
              {metrics ? formatPerimeter(metrics.perimeterMeters) : '—'}
            </p>
          </div>
          <div className="p-3 rounded-lg border border-slate-200">
            <p className="text-[11px] text-slate-500">Sommets placés</p>
            <p className="font-semibold text-slate-900 mt-1 font-mono-tabular">
              {vertices.length}
            </p>
          </div>
        </div>

        {metrics && (
          <div className="text-xs text-slate-600 font-mono-tabular">
            Centroïde : {formatCoordinatePair(metrics.centroid)}
          </div>
        )}

        {/* Vertices Coordinates List */}
        {vertices.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-700">
              Coordonnées des sommets (glissables sur carte)
            </p>
            <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {vertices.map((coord, idx) => (
                <div
                  key={`${idx}-${coord[0]}-${coord[1]}`}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono-tabular text-slate-700">
                    <span className="font-semibold text-slate-900 mr-2">P{idx + 1}</span>
                    {formatCoordinatePair(coord)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveVertex(idx)}
                    className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label={`Supprimer le sommet ${idx + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Save / Update Parcel Form */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-3 border-t border-slate-200">
          {formError && (
            <div
              role="alert"
              className="p-2.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-800"
            >
              {formError}
            </div>
          )}

          {saveFeedback && (
            <div
              role="status"
              className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-xs text-emerald-800"
            >
              {saveFeedback}
            </div>
          )}

          <div>
            <label htmlFor="parcel-name" className="block text-xs font-medium text-slate-700 mb-1">
              Nom de la parcelle
            </label>
            <input
              id="parcel-name"
              type="text"
              value={parcelName}
              onChange={(e) => setParcelName(e.target.value)}
              placeholder="Ex. : Parcelle Nord · Titre foncier"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="parcel-notes" className="block text-xs font-medium text-slate-700 mb-1">
              Observations foncières (optionnel)
            </label>
            <textarea
              id="parcel-notes"
              rows={2}
              value={parcelNotes}
              onChange={(e) => setParcelNotes(e.target.value)}
              placeholder="Accès voirie, mitoyenneté, référence cadastrale..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={isSaving || !validation.valid || projects.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 disabled:pointer-events-none text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>
                {editingParcel ? 'Mettre à jour la parcelle' : 'Enregistrer la parcelle'}
              </span>
            </button>

            {editingParcel && (
              <button
                type="button"
                onClick={onCancelEditing}
                className="px-3 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 4. Saved Parcels List */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Parcelles enregistrées
          </h2>
          <span className="text-xs font-mono-tabular text-slate-500">
            {savedParcels.length}
          </span>
        </div>

        {savedParcels.length === 0 ? (
          <p className="text-xs text-slate-500 leading-relaxed">
            Aucune parcelle enregistrée pour ce projet. Activez « Tracer parcelle », placez au moins 3 sommets sur la carte puis enregistrez.
          </p>
        ) : (
          <div className="space-y-2.5">
            {savedParcels.map((parcel) => {
              const isInspected = inspectedParcelId === parcel.id;
              return (
                <div
                  key={parcel.id}
                  className="p-3 rounded-lg border border-slate-200 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {parcel.name}
                      </p>
                      <p className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                        {formatAreaSqm(parcel.areaSqm)} · {formatHectares(parcel.areaHectares)}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono-tabular">
                        Périmètre : {formatPerimeter(parcel.perimeterMeters)} ·{' '}
                        {formatShortDate(parcel.updatedAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLoadParcelForEdit(parcel)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                        title="Charger et modifier sur la carte"
                        aria-label={`Modifier ${parcel.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setInspectedParcelId(isInspected ? null : parcel.id)
                        }
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                        title="Inspecter structure GeoJSON / PostGIS"
                        aria-label={`Inspecter GeoJSON de ${parcel.name}`}
                      >
                        <Code2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setParcelToDelete(parcel)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Supprimer cette parcelle"
                        aria-label={`Supprimer ${parcel.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isInspected && (
                    <pre className="p-2.5 rounded bg-slate-900 text-slate-100 text-[10px] font-mono-tabular overflow-x-auto max-h-40">
                      {JSON.stringify(postGisHelper.toPostGisParcelDto(parcel), null, 2)}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(parcelToDelete)}
        title="Supprimer cette parcelle ?"
        message={
          parcelToDelete
            ? `La parcelle « ${parcelToDelete.name} » sera supprimée définitivement de ce projet.`
            : ''
        }
        confirmLabel="Supprimer"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setParcelToDelete(null)}
      />
    </div>
  );
};
