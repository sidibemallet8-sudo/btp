import { ConstructionType, ModuleDescriptor, UserRole } from '../types/niya';

export const CONSTRUCTION_TYPES: ConstructionType[] = [
  'Résidentiel individuel',
  'Immeuble collectif',
  'Commercial & Bureaux',
  'Équipement public',
  'Industriel & Logistique',
  'Génie civil & Infrastructure',
];

export const USER_ROLES: UserRole[] = [
  'Particulier / Maître d’ouvrage',
  'Architecte',
  'Ingénieur BTP / Structure',
  'Promoteur immobilier',
  'Entrepreneur / Conducteur de travaux',
];

export const WEST_AFRICA_LOCATIONS: string[] = [
  'Bamako, Mali',
  'Sikasso, Mali',
  'Ségou, Mali',
  'Mopti, Mali',
  'Kayes, Mali',
  'Dakar, Sénégal',
  'Abidjan, Côte d’Ivoire',
  'Ouagadougou, Burkina Faso',
];

/**
 * Registre modulaire central de NIYA.
 * Chaque module futur s'enregistre ici de manière découplée.
 */
export const NIYA_MODULES: ModuleDescriptor[] = [
  {
    id: 'home',
    name: 'Accueil',
    shortLabel: 'Accueil',
    domain: 'Pilotage & Projets',
    status: 'active',
    summary: 'Tableau de bord central et accès direct à vos projets de construction.',
    description:
      'Point d’entrée unifié pour initier vos dossiers de construction, consulter vos projets enregistrés et accéder à l’écosystème modulaire NIYA.',
    plannedCapabilities: [
      'Création et gestion structurée des fiches projets',
      'Suivi du portefeuille et des budgets prévisionnels en FCFA',
      'Accès modulaire vers les futurs ateliers spécialisés',
    ],
    technicalFoundation: ['React 19', 'TypeScript', 'Adaptateur de stockage local / API'],
  },
  {
    id: 'geo',
    name: 'NIYA GEO',
    shortLabel: 'NIYA GEO',
    domain: 'Foncier & Cartographie',
    status: 'active',
    summary: 'Cartographie interactive, recherche de lieux et délimitation polygonale des terrains.',
    description:
      'Atelier cartographique interactif basé sur MapLibre GL JS, OpenStreetMap et Turf.js pour rechercher des lieux, tracer des parcelles en WGS 84 (EPSG:4326), calculer surfaces et périmètres estimés et les rattacher aux projets.',
    plannedCapabilities: [
      'Carte interactive OpenStreetMap avec zoom, déplacement et recherche Nominatim',
      'Tracé polygonal des parcelles, déplacement et suppression des sommets',
      'Calcul géodésique des surfaces (m² / ha), périmètre et validation topologique (PostGIS ready)',
    ],
    technicalFoundation: ['MapLibre GL JS', 'OpenStreetMap & Nominatim', 'Turf.js / GeoJSON EPSG:4326'],
  },
  {
    id: 'architect',
    name: 'NIYA ARCHITECT',
    shortLabel: 'NIYA ARCHITECT',
    domain: 'Conception 2D',
    status: 'planned',
    summary: 'Conception et dessin technique des plans architecturaux 2D.',
    description:
      'Espace de travail CAO pour l’élaboration de plans de masse, plans de niveaux, coupes et façades normalisées avec gestion stricte des cotes métriques.',
    plannedCapabilities: [
      'Éditeur vectoriel 2D de murs, ouvertures et trames structurelles',
      'Cotation métrique automatique et calcul des surfaces utiles',
      'Bibliothèque d’éléments constructifs adaptés au climat ouest-africain',
    ],
    technicalFoundation: ['Moteur vectoriel 2D', 'Schémas géométriques normalisés', 'Export DXF / SVG'],
  },
  {
    id: '3d',
    name: 'NIYA 3D',
    shortLabel: 'NIYA 3D',
    domain: 'Maquette Numérique',
    status: 'planned',
    summary: 'Visualisation tridimensionnelle interactive des bâtiments.',
    description:
      'Environnement de rendu temps réel conçu pour inspecter les volumes architecturaux, la structure porteuse et l’insertion du bâtiment sur son terrain.',
    plannedCapabilities: [
      'Navigation orbitale et visite immersive à hauteur d’homme',
      'Simulation de l’ensoleillement selon la latitude (Bamako, Afrique de l’Ouest)',
      'Inspection couche par couche (gros œuvre, toiture, façades)',
    ],
    technicalFoundation: ['Three.js', 'React Three Fiber', 'Contrat de scène typé (ThreeSceneContract)'],
  },
  {
    id: 'ai',
    name: 'NIYA AI',
    shortLabel: 'NIYA AI',
    domain: 'Aide à la Conception',
    status: 'planned',
    summary: 'Assistant intelligent pour l’optimisation spatiale et réglementaire.',
    description:
      'Module d’assistance analytique destiné à vérifier la cohérence du programme architectural, suggérer des variantes d’implantation et détecter les incohérences techniques.',
    plannedCapabilities: [
      'Analyse de programme selon la surface du terrain et le budget cible',
      'Contrôle de conformité thermique et ventilation naturelle',
      'Aide à la rédaction des cahiers des charges techniques',
    ],
    technicalFoundation: ['Services Python FastAPI', 'Moteurs d’inférence spécialisés BTP'],
  },
  {
    id: 'engineering',
    name: 'NIYA ENGINEERING',
    shortLabel: 'NIYA ENGINEERING',
    domain: 'Structure & Réseaux',
    status: 'planned',
    summary: 'Études techniques des structures, électricité et plomberie.',
    description:
      'Atelier de préparation des lots techniques : dimensionnement préliminaire des ossatures béton/acier, schémas électriques, alimentation en eau et assainissement.',
    plannedCapabilities: [
      'Pré-dimensionnement des poteaux, poutres et dalles',
      'Schémas des réseaux d’eau potable, évacuation et énergie solaire',
      'Vérification des descentes de charges selon les normes en vigueur',
    ],
    technicalFoundation: ['Backend de calcul Python FastAPI', 'PostgreSQL', 'Normes Eurocodes / DTU'],
  },
  {
    id: 'geoengineering',
    name: 'NIYA GEOENGINEERING',
    shortLabel: 'NIYA GEOENGINEERING',
    domain: 'Géotechnique & Sols',
    status: 'planned',
    summary: 'Centralisation des données géotechniques et études de sol.',
    description:
      'Espace dédié au suivi des campagnes de sondages, à l’interprétation des essais de portance des sols et au choix rationnel des systèmes de fondation.',
    plannedCapabilities: [
      'Archivage des sondages pénétrométriques et carottages (G1/G2)',
      'Cartographie des capacités portantes et nappes phréatiques',
      'Aide au choix des fondations superficielles ou profondes',
    ],
    technicalFoundation: ['PostGIS', 'Modèles de stratigraphie Python', 'Stockage structuré'],
  },
  {
    id: 'cost',
    name: 'NIYA COST',
    shortLabel: 'NIYA COST',
    domain: 'Économie de la Construction',
    status: 'planned',
    summary: 'Quantitatifs, métrés de matériaux et estimations financières en FCFA.',
    description:
      'Outil de chiffrage rigoureux basé sur des bordereaux de prix réels actualisés pour le marché du BTP au Mali et en Afrique de l’Ouest.',
    plannedCapabilities: [
      'Génération structurée de devis quantitatifs et estimatifs (DQE)',
      'Suivi des prix unitaires locaux (ciment, acier, granulats, main-d’œuvre)',
      'Comparaison budgétaire entre variantes constructives en FCFA',
    ],
    technicalFoundation: ['Base de prix PostgreSQL', 'Moteur de métrés FastAPI'],
  },
  {
    id: 'documents',
    name: 'NIYA DOCUMENTS',
    shortLabel: 'NIYA DOCUMENTS',
    domain: 'Dossiers & Livrables',
    status: 'planned',
    summary: 'Génération, classement et export des plans et rapports techniques.',
    description:
      'Gestionnaire documentaire centralisant les pièces écrites, plans, notes de calcul et dossiers de demande d’autorisation de construire.',
    plannedCapabilities: [
      'Assemblage de dossiers d’avant-projet sommaire et définitif (APS / APD)',
      'Export structuré PDF, CSV et archives de plans techniques',
      'Gestion des versions et partage sécurisé entre intervenants',
    ],
    technicalFoundation: ['Services de rendu documentaire Python', 'Stockage objet sécurisé'],
  },
  {
    id: 'settings',
    name: 'Paramètres',
    shortLabel: 'Paramètres',
    domain: 'Configuration',
    status: 'active',
    summary: 'Profil professionnel, préférences régionales et configuration technique.',
    description:
      'Configurez votre identité professionnelle, vos préférences par défaut pour l’Afrique de l’Ouest et l’international, ainsi que la préparation de connexion à un futur serveur API.',
    plannedCapabilities: [
      'Gestion du profil maître d’ouvrage / architecte / ingénieur',
      'Paramétrage des unités métriques et de la devise FCFA',
      'Configuration préparatoire du point d’accès FastAPI',
    ],
    technicalFoundation: ['Adaptateur de persistance localStorage'],
  },
];

export const getModuleById = (id: string): ModuleDescriptor => {
  return NIYA_MODULES.find((m) => m.id === id) || NIYA_MODULES[0];
};
