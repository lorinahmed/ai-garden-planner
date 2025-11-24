// Core garden data structures - renderer agnostic
// This data can be used for 2D visualization, 3D CAD models, or exports

import { PlantType } from './garden';

/**
 * 3D Position with optional elevation
 * x, y in meters (not pixels)
 * z for elevation/height (optional for 2D)
 */
export interface Position3D {
  x: number; // meters
  y: number; // meters
  z?: number; // meters (elevation/height)
}

/**
 * Dimensions in meters
 */
export interface Dimensions3D {
  width: number; // meters
  height: number; // meters
  depth?: number; // meters (for 3D)
}

/**
 * Base interface for all garden elements
 */
export interface GardenElement {
  id: string;
  name: string;
  type: string;
  position: Position3D;
  rotation?: number; // degrees (0-360)
  metadata?: Record<string, any>;
}

/**
 * Plant Definition (template/type)
 */
export interface PlantDefinition {
  id: string;
  type: PlantType;
  name: string;
  category: 'vegetable' | 'fruit' | 'tree' | 'herb' | 'flower';

  // Growth characteristics
  maturitySize: number; // meters (diameter/width)
  height: number; // meters
  spacing: number; // recommended spacing in meters

  // Visual properties (for rendering)
  color: string; // primary color

  // 3D model references (for future 3D renderer)
  model3D?: {
    url?: string; // CAD model URL
    scale?: number;
  };

  // 2D sprite references
  sprite2D?: {
    url?: string; // sprite image URL
    size?: number; // default size in pixels
  };
}

/**
 * Plant Instance
 * Represents a single planted instance of a PlantDefinition
 */
export interface PlantInstance extends GardenElement {
  type: 'plant';
  plantDefinitionId: string; // Reference to PlantDefinition
  plantType: PlantType;

  // Growth stage
  age?: number; // days since planting
  growthStage?: 'seedling' | 'growing' | 'mature' | 'flowering' | 'fruiting';

  // Health
  health?: number; // 0-100
}

/**
 * Plot/Bed Instance
 */
export interface PlotInstance extends GardenElement {
  type: 'plot';
  shape: 'rectangle' | 'circle' | 'polygon';
  dimensions?: Dimensions3D;
  radius?: number; // for circles
  points?: Position3D[]; // for polygons

  // Soil properties
  soilType?: 'loam' | 'clay' | 'sandy' | 'peat';

  // Visual
  borderColor?: string;
  fillColor?: string;
}

/**
 * Structure Instance (shed, greenhouse, etc.)
 */
export interface StructureInstance extends GardenElement {
  type: 'structure';
  structureType: 'shed' | 'greenhouse' | 'path' | 'fence' | 'bench' | 'pergola' | 'raised_bed';
  shape: 'rectangle' | 'circle' | 'line';
  dimensions?: Dimensions3D;
  radius?: number;
  points?: Position3D[];

  // Material
  material?: string;
  color?: string;

  // 3D model
  model3D?: {
    url?: string;
    scale?: number;
  };
}

/**
 * Water Feature Instance
 */
export interface WaterFeatureInstance extends GardenElement {
  type: 'water';
  waterType: 'pond' | 'fountain' | 'irrigation_line' | 'rain_barrel' | 'stream';
  shape: 'rectangle' | 'circle' | 'polygon' | 'line';
  dimensions?: Dimensions3D;
  radius?: number;
  points?: Position3D[];
  depth?: number; // meters
  color?: string;
}

/**
 * Terrain Marker Instance
 */
export interface TerrainMarkerInstance extends GardenElement {
  type: 'terrain';
  terrainType: 'full_sun' | 'partial_shade' | 'full_shade' | 'slope' | 'wetland' | 'dry_area';
  shape: 'rectangle' | 'circle' | 'polygon';
  dimensions?: Dimensions3D;
  radius?: number;
  points?: Position3D[];
  color?: string;
  opacity?: number;
}

/**
 * Wall Instance
 */
export interface WallInstance extends GardenElement {
  type: 'wall';
  points: Position3D[];
  height?: number; // meters (for 3D)
  thickness?: number; // meters
  material?: string;
  color?: string;
}

/**
 * Union of all garden instances
 */
export type GardenInstance =
  | PlantInstance
  | PlotInstance
  | StructureInstance
  | WaterFeatureInstance
  | TerrainMarkerInstance
  | WallInstance;

/**
 * Complete Garden Data (renderer-agnostic)
 */
export interface GardenData {
  id: string;
  name: string;
  created: Date;
  modified: Date;

  // Metadata
  location?: string;
  dimensions: {
    width: number; // meters
    height: number; // meters
  };

  // Scale/units
  units: 'meters' | 'feet';

  // All instances
  instances: GardenInstance[];

  // Plant definitions catalog (shared templates)
  plantDefinitions?: PlantDefinition[];
}

/**
 * Helper function to group instances by type
 */
export function groupInstancesByType(instances: GardenInstance[]) {
  return {
    plants: instances.filter((i): i is PlantInstance => i.type === 'plant'),
    plots: instances.filter((i): i is PlotInstance => i.type === 'plot'),
    structures: instances.filter((i): i is StructureInstance => i.type === 'structure'),
    waterFeatures: instances.filter((i): i is WaterFeatureInstance => i.type === 'water'),
    terrainMarkers: instances.filter((i): i is TerrainMarkerInstance => i.type === 'terrain'),
    walls: instances.filter((i): i is WallInstance => i.type === 'wall'),
  };
}
