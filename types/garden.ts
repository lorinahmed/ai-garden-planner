// Core garden object types

export interface Point {
  x: number;
  y: number;
}

export interface Dimensions {
  width: number;
  height: number;
}

// Wall (existing type, keeping it)
export interface Wall {
  id: string;
  points: number[];
  type: 'wall';
}

// Plot - A planting bed or area
export interface Plot {
  id: string;
  type: 'plot';
  shape: 'rectangle' | 'circle' | 'polygon';
  position: Point;
  dimensions?: Dimensions; // For rectangles
  radius?: number; // For circles
  points?: number[]; // For polygons
  properties: {
    name: string;
    borderColor: string;
    fillColor: string;
    soilType?: 'loam' | 'clay' | 'sandy' | 'peat';
  };
}

// Plant - Individual plant instance
export interface Plant {
  id: string;
  type: 'plant';
  plantType: PlantType;
  position: Point;
  properties: {
    name: string;
    icon: string;
    color: string;
    size: number; // radius in pixels
    maturitySize?: number; // full grown size in meters
    spacing?: number; // recommended spacing in meters
  };
}

export type PlantType =
  // Vegetables
  | 'tomato' | 'lettuce' | 'pepper' | 'cucumber' | 'carrot' | 'onion' | 'garlic'
  | 'potato' | 'cabbage' | 'broccoli' | 'spinach' | 'kale' | 'zucchini'
  // Fruits
  | 'strawberry' | 'raspberry' | 'blueberry' | 'guava'
  // Trees
  | 'apple' | 'pear' | 'cherry' | 'plum' | 'peach' | 'orange' | 'lemon'
  | 'almond_tree' | 'palm_tree'
  // Herbs
  | 'basil' | 'parsley' | 'cilantro' | 'mint' | 'rosemary' | 'thyme' | 'oregano'
  // Flowers
  | 'rose' | 'sunflower' | 'marigold' | 'lavender' | 'tulip'
  // Indoor/Decorative
  | 'monstera' | 'peace_lily';

// Structure - Buildings and hardscaping
export interface Structure {
  id: string;
  type: 'structure';
  structureType: 'shed' | 'greenhouse' | 'path' | 'fence' | 'bench' | 'pergola' | 'raised_bed';
  shape: 'rectangle' | 'circle' | 'line';
  position: Point;
  dimensions?: Dimensions;
  radius?: number;
  points?: number[]; // For paths
  properties: {
    name: string;
    color: string;
    material?: string;
  };
}

// Water Feature - Ponds, irrigation, etc.
export interface WaterFeature {
  id: string;
  type: 'water';
  waterType: 'pond' | 'fountain' | 'irrigation_line' | 'rain_barrel' | 'stream';
  shape: 'rectangle' | 'circle' | 'polygon' | 'line';
  position: Point;
  dimensions?: Dimensions;
  radius?: number;
  points?: number[];
  properties: {
    name: string;
    color: string;
    depth?: number; // in meters
  };
}

// Terrain Marker - Sun/shade zones, slopes, etc.
export interface TerrainMarker {
  id: string;
  type: 'terrain';
  terrainType: 'full_sun' | 'partial_shade' | 'full_shade' | 'slope' | 'wetland' | 'dry_area';
  shape: 'rectangle' | 'circle' | 'polygon';
  position: Point;
  dimensions?: Dimensions;
  radius?: number;
  points?: number[];
  properties: {
    name: string;
    color: string;
    opacity: number;
  };
}

// Union type for all garden objects
export type GardenObject = Wall | Plot | Plant | Structure | WaterFeature | TerrainMarker;

// Canvas state
export interface CanvasState {
  dimensions: {
    width: number;
    height: number;
  };
  scale: number; // pixels per meter
  objects: {
    walls: Wall[];
    plots: Plot[];
    plants: Plant[];
    structures: Structure[];
    waterFeatures: WaterFeature[];
    terrainMarkers: TerrainMarker[];
  };
}
