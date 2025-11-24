// Command types that GPT-4 will generate

import { Point, Dimensions, PlantType } from './garden';

// Base command interface
export interface BaseCommand {
  id: string;
  type: string;
}

// Create a wall
export interface CreateWallCommand extends BaseCommand {
  type: 'create_wall';
  points: number[]; // [x1, y1, x2, y2, x3, y3, ...]
  properties: {
    name?: string;
    color?: string;
    width?: number;
  };
}

// Create a plot/bed
export interface CreatePlotCommand extends BaseCommand {
  type: 'create_plot';
  shape: 'rectangle' | 'circle' | 'polygon';
  position: Point;
  dimensions?: Dimensions; // For rectangle
  radius?: number; // For circle
  points?: number[]; // For polygon
  properties: {
    name: string;
    borderColor?: string;
    fillColor?: string;
    soilType?: 'loam' | 'clay' | 'sandy' | 'peat';
  };
}

// Place a single plant
export interface PlacePlantCommand extends BaseCommand {
  type: 'place_plant';
  plantType: PlantType;
  position: Point;
  properties?: {
    name?: string;
  };
}

// Place multiple plants (grid, row, circle pattern, etc.)
export interface PlacePlantsCommand extends BaseCommand {
  type: 'place_plants';
  plantType: PlantType;
  arrangement: 'grid' | 'row' | 'circle' | 'custom';
  positions: Point[];
  properties?: {
    spacing?: number; // in meters
    name?: string;
  };
}

// Create a structure
export interface CreateStructureCommand extends BaseCommand {
  type: 'create_structure';
  structureType: 'shed' | 'greenhouse' | 'path' | 'fence' | 'bench' | 'pergola' | 'raised_bed';
  shape: 'rectangle' | 'circle' | 'line';
  position: Point;
  dimensions?: Dimensions;
  radius?: number;
  points?: number[];
  properties: {
    name: string;
    color?: string;
    material?: string;
  };
}

// Add water feature
export interface AddWaterFeatureCommand extends BaseCommand {
  type: 'add_water_feature';
  waterType: 'pond' | 'fountain' | 'irrigation_line' | 'rain_barrel' | 'stream';
  shape: 'rectangle' | 'circle' | 'polygon' | 'line';
  position: Point;
  dimensions?: Dimensions;
  radius?: number;
  points?: number[];
  properties: {
    name: string;
    depth?: number;
  };
}

// Mark terrain zone
export interface MarkTerrainCommand extends BaseCommand {
  type: 'mark_terrain';
  terrainType: 'full_sun' | 'partial_shade' | 'full_shade' | 'slope' | 'wetland' | 'dry_area';
  shape: 'rectangle' | 'circle' | 'polygon';
  position: Point;
  dimensions?: Dimensions;
  radius?: number;
  points?: number[];
  properties: {
    name: string;
  };
}

// Delete an object
export interface DeleteObjectCommand extends BaseCommand {
  type: 'delete_object';
  objectId: string;
}

// Move an object
export interface MoveObjectCommand extends BaseCommand {
  type: 'move_object';
  objectId: string;
  newPosition: Point;
}

// Update an object's properties
export interface UpdateObjectCommand extends BaseCommand {
  type: 'update_object';
  objectId: string;
  updates: Record<string, any>;
}

// Union type for all commands
export type GardenCommand =
  | CreateWallCommand
  | CreatePlotCommand
  | PlacePlantCommand
  | PlacePlantsCommand
  | CreateStructureCommand
  | AddWaterFeatureCommand
  | MarkTerrainCommand
  | DeleteObjectCommand
  | MoveObjectCommand
  | UpdateObjectCommand;

// Response from GPT-4
export interface LLMResponse {
  actions: GardenCommand[];
  explanation: string;
  warnings?: string[];
}
