import React, { useEffect, useMemo, useState } from 'react';
import { searchGeographicPlaces } from '../../services/geo/geocoding';
import {
  computeParcelMetrics,
  validateParcelVertices,
} from '../../services/geo/geometry';
import {
  BasemapProviderId,
  CreateParcelInput,
  GeoSearchResult,
  LandParcel,
  LngLatTuple,
  NiyaProject,
} from '../../types/niya';
import { GeoMapCanvas } from './GeoMapCanvas';
import { GeoToolbar, GeoToolMode } from './GeoToolbar';
import { ParcelSidePanel } from './ParcelSidePanel';

interface NiyaGeoViewProps {
  projects: NiyaProject[];
  parcels: LandParcel[];
  initialProjectId?: string | null;
  onCreateParcel: (input: CreateParcelInput) => Promise<LandParcel>;
  onUpdateParcel: (
    id: string,
    patch: Partial<CreateParcelInput>
  ) => Promise<LandParcel | null>;
  onDeleteParcel: (id: string) => Promise<boolean>;
  onNavigateToCreateProject: () => void;
}

export const NiyaGeoView: React.FC<NiyaGeoViewProps> = ({
  projects,
  parcels,
  initialProjectId,
  onCreateParcel,
  onUpdateParcel,
  onDeleteParcel,
  onNavigateToCreateProject,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(() => {
    if (initialProjectId && projects.some((p) => p.id === initialProjectId)) {
      return initialProjectId;
    }
    return projects[0]?.id ?? '';
  });

  useEffect(() => {
    if (initialProjectId && projects.some((p) => p.id === initialProjectId)) {
      setSelectedProjectId(initialProjectId);
      return;
    }
    if (!projects.some((p) => p.id === selectedProjectId)) {
      setSelectedProjectId(projects[0]?.id ?? '');
    }
  }, [initialProjectId, projects, selectedProjectId]);

  const [basemapId, setBasemapId] = useState<BasemapProviderId>('osm-standard');
  const [toolMode, setToolMode] = useState<GeoToolMode>('draw');
  const [vertices, setVertices] = useState<LngLatTuple[]>([]);
  const [selectedSearchPlace, setSelectedSearchPlace] =
    useState<GeoSearchResult | null>(null);
  const [editingParcel, setEditingParcel] = useState<LandParcel | null>(null);
  const [focusCounter, setFocusCounter] = useState(0);

  const projectParcels = useMemo(() => {
    if (!selectedProjectId) return parcels;
    return parcels.filter((p) => p.projectId === selectedProjectId);
  }, [parcels, selectedProjectId]);

  const validation = useMemo(() => validateParcelVertices(vertices), [vertices]);
  const metrics = useMemo(() => computeParcelMetrics(vertices), [vertices]);

  const handleAddVertex = (coord: LngLatTuple) => {
    setVertices((prev) => [...prev, coord]);
  };

  const handleMoveVertex = (index: number, coord: LngLatTuple) => {
    setVertices((prev) => prev.map((pt, i) => (i === index ? coord : pt)));
  };

  const handleRemoveVertex = (index: number) => {
    setVertices((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUndoVertex = () => {
    setVertices((prev) => prev.slice(0, -1));
  };

  const handleClearVertices = () => {
    setVertices([]);
    setEditingParcel(null);
  };

  const handleSaveParcel = async (name: string, notes: string) => {
    if (!validation.valid || !validation.polygon || !metrics || !selectedProjectId) {
      return;
    }

    const payload: CreateParcelInput = {
      projectId: selectedProjectId,
      name,
      vertices,
      geometry: validation.polygon,
      areaSqm: Number(metrics.areaSqm.toFixed(2)),
      areaHectares: Number(metrics.areaHectares.toFixed(6)),
      perimeterMeters: Number(metrics.perimeterMeters.toFixed(2)),
      centroid: metrics.centroid,
      notes,
    };

    if (editingParcel) {
      await onUpdateParcel(editingParcel.id, payload);
      setEditingParcel(null);
    } else {
      await onCreateParcel(payload);
    }
    setVertices([]);
    setToolMode('navigate');
  };

  const handleLoadParcelForEdit = (parcel: LandParcel) => {
    setSelectedProjectId(parcel.projectId);
    setEditingParcel(parcel);
    setVertices(parcel.vertices);
    setToolMode('navigate');
    setFocusCounter((c) => c + 1);
  };

  const handleCancelEditing = () => {
    setEditingParcel(null);
    setVertices([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            NIYA GEO — Cartographie &amp; Parcelles
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Localisez un terrain, tracez son contour polygonal et calculez sa surface et son périmètre en coordonnées WGS 84.
          </p>
        </div>
      </div>

      <GeoToolbar
        toolMode={toolMode}
        onChangeToolMode={setToolMode}
        verticesCount={vertices.length}
        onUndoVertex={handleUndoVertex}
        onClearVertices={handleClearVertices}
        onFitView={() => setFocusCounter((c) => c + 1)}
        basemapId={basemapId}
        onSelectBasemap={setBasemapId}
        onSelectSearchResult={(res) => setSelectedSearchPlace(res)}
        searchPlaces={(q, focusWestAfrica) =>
          searchGeographicPlaces(q, { focusMaliAndWestAfrica: focusWestAfrica })
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 xl:col-span-8">
          <GeoMapCanvas
            basemapId={basemapId}
            toolMode={toolMode}
            vertices={vertices}
            isPolygonValid={validation.valid}
            savedParcels={projectParcels}
            editingParcelId={editingParcel?.id ?? null}
            selectedSearchPlace={selectedSearchPlace}
            focusRequestCounter={focusCounter}
            onAddVertex={handleAddVertex}
            onMoveVertex={handleMoveVertex}
          />
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <ParcelSidePanel
            projects={projects}
            selectedProjectId={selectedProjectId}
            onSelectProjectId={setSelectedProjectId}
            onCreateProjectShortcut={onNavigateToCreateProject}
            selectedSearchPlace={selectedSearchPlace}
            vertices={vertices}
            validation={validation}
            metrics={metrics}
            editingParcel={editingParcel}
            savedParcels={projectParcels}
            onRemoveVertex={handleRemoveVertex}
            onSaveParcel={handleSaveParcel}
            onCancelEditing={handleCancelEditing}
            onLoadParcelForEdit={handleLoadParcelForEdit}
            onDeleteParcel={onDeleteParcel}
          />
        </div>
      </div>
    </div>
  );
};
