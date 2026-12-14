// Iconos de Lucide disponibles: la variante «Nombre» del Icono de Figma.
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  CircleExclamationPoint,
  CircleX,
  ExternalLink,
  Heart,
  Hourglass,
  Info,
  Moon,
  PawPrint,
  Search,
  TriangleExclamationPoint,
  type LucideIcon,
} from 'lucide-react';

/** Los iconos de la variante «Nombre» de Figma, con el mismo nombre que en Lucide (lucide.dev). */
export const ICONOS = {
  heart: Heart,
  'circle-check': CircleCheck,
  'circle-x': CircleX,
  'circle-exclamation-point': CircleExclamationPoint,
  'triangle-exclamation-point': TriangleExclamationPoint,
  info: Info,
  check: Check,
  'external-link': ExternalLink,
  search: Search,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  moon: Moon,
  'paw-print': PawPrint,
  hourglass: Hourglass,
} satisfies Record<string, LucideIcon>;

export type NombreIcono = keyof typeof ICONOS;

/** Los nombres disponibles, en el orden de la variante «Nombre» de Figma. */
export const NOMBRES_ICONO = Object.keys(ICONOS) as NombreIcono[];
