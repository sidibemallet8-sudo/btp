import {
  LayoutDashboard,
  MapPin,
  PenTool,
  Box,
  Sparkles,
  Wrench,
  Layers,
  Calculator,
  FileText,
  Settings,
  LucideIcon,
} from 'lucide-react';
import { ModuleId } from '../types/niya';

export const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  home: LayoutDashboard,
  geo: MapPin,
  architect: PenTool,
  '3d': Box,
  ai: Sparkles,
  engineering: Wrench,
  geoengineering: Layers,
  cost: Calculator,
  documents: FileText,
  settings: Settings,
};
