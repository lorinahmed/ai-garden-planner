import { PlantType } from '@/types/garden';

export interface PlantConfig {
  name: string;
  color: string;
  size: number; // radius in pixels when displayed
  maturitySize: number; // full grown size in meters
  spacing: number; // recommended spacing in meters
  icon: string; // emoji or symbol
  category: 'vegetable' | 'fruit' | 'tree' | 'herb' | 'flower';
}

export const PLANT_CONFIGS: Record<PlantType, PlantConfig> = {
  // Vegetables
  tomato: { name: 'Tomato', color: '#dc2626', size: 8, maturitySize: 0.6, spacing: 0.5, icon: '🍅', category: 'vegetable' },
  lettuce: { name: 'Lettuce', color: '#22c55e', size: 6, maturitySize: 0.3, spacing: 0.3, icon: '🥬', category: 'vegetable' },
  pepper: { name: 'Pepper', color: '#eab308', size: 7, maturitySize: 0.5, spacing: 0.45, icon: '🌶️', category: 'vegetable' },
  cucumber: { name: 'Cucumber', color: '#16a34a', size: 8, maturitySize: 0.5, spacing: 0.45, icon: '🥒', category: 'vegetable' },
  carrot: { name: 'Carrot', color: '#f97316', size: 5, maturitySize: 0.2, spacing: 0.08, icon: '🥕', category: 'vegetable' },
  onion: { name: 'Onion', color: '#a855f7', size: 5, maturitySize: 0.15, spacing: 0.1, icon: '🧅', category: 'vegetable' },
  garlic: { name: 'Garlic', color: '#f3f4f6', size: 4, maturitySize: 0.15, spacing: 0.1, icon: '🧄', category: 'vegetable' },
  potato: { name: 'Potato', color: '#d97706', size: 7, maturitySize: 0.4, spacing: 0.3, icon: '🥔', category: 'vegetable' },
  cabbage: { name: 'Cabbage', color: '#4ade80', size: 8, maturitySize: 0.5, spacing: 0.45, icon: '🥬', category: 'vegetable' },
  broccoli: { name: 'Broccoli', color: '#059669', size: 8, maturitySize: 0.5, spacing: 0.45, icon: '🥦', category: 'vegetable' },
  spinach: { name: 'Spinach', color: '#14532d', size: 6, maturitySize: 0.25, spacing: 0.15, icon: '🥬', category: 'vegetable' },
  kale: { name: 'Kale', color: '#15803d', size: 7, maturitySize: 0.4, spacing: 0.35, icon: '🥬', category: 'vegetable' },
  zucchini: { name: 'Zucchini', color: '#65a30d', size: 9, maturitySize: 0.9, spacing: 0.75, icon: '🥒', category: 'vegetable' },

  // Fruits
  strawberry: { name: 'Strawberry', color: '#f43f5e', size: 6, maturitySize: 0.3, spacing: 0.3, icon: '🍓', category: 'fruit' },
  raspberry: { name: 'Raspberry', color: '#be123c', size: 7, maturitySize: 1.5, spacing: 0.6, icon: '🫐', category: 'fruit' },
  blueberry: { name: 'Blueberry', color: '#3730a3', size: 7, maturitySize: 1.5, spacing: 1.2, icon: '🫐', category: 'fruit' },

  // Fruits (new)
  guava: { name: 'Guava', color: '#22c55e', size: 10, maturitySize: 3.0, spacing: 3.0, icon: '🍈', category: 'fruit' },

  // Trees (all have green foliage canopy from top view)
  apple: { name: 'Apple Tree', color: '#22c55e', size: 15, maturitySize: 4.0, spacing: 4.0, icon: '🍎', category: 'tree' },
  pear: { name: 'Pear Tree', color: '#16a34a', size: 15, maturitySize: 4.0, spacing: 4.0, icon: '🍐', category: 'tree' },
  cherry: { name: 'Cherry Tree', color: '#15803d', size: 15, maturitySize: 5.0, spacing: 5.0, icon: '🍒', category: 'tree' },
  plum: { name: 'Plum Tree', color: '#166534', size: 15, maturitySize: 4.0, spacing: 4.0, icon: '🍑', category: 'tree' },
  peach: { name: 'Peach Tree', color: '#84cc16', size: 15, maturitySize: 4.0, spacing: 4.0, icon: '🍑', category: 'tree' },
  orange: { name: 'Orange Tree', color: '#65a30d', size: 15, maturitySize: 5.0, spacing: 5.0, icon: '🍊', category: 'tree' },
  lemon: { name: 'Lemon Tree', color: '#4d7c0f', size: 15, maturitySize: 4.0, spacing: 4.0, icon: '🍋', category: 'tree' },
  almond_tree: { name: 'Almond Tree', color: '#15803d', size: 15, maturitySize: 5.0, spacing: 5.0, icon: '🌰', category: 'tree' },
  palm_tree: { name: 'Palm Tree', color: '#16a34a', size: 15, maturitySize: 10.0, spacing: 6.0, icon: '🌴', category: 'tree' },

  // Herbs
  basil: { name: 'Basil', color: '#16a34a', size: 5, maturitySize: 0.3, spacing: 0.25, icon: '🌿', category: 'herb' },
  parsley: { name: 'Parsley', color: '#15803d', size: 5, maturitySize: 0.3, spacing: 0.2, icon: '🌿', category: 'herb' },
  cilantro: { name: 'Cilantro', color: '#84cc16', size: 5, maturitySize: 0.3, spacing: 0.15, icon: '🌿', category: 'herb' },
  mint: { name: 'Mint', color: '#10b981', size: 6, maturitySize: 0.4, spacing: 0.3, icon: '🌿', category: 'herb' },
  rosemary: { name: 'Rosemary', color: '#059669', size: 6, maturitySize: 1.0, spacing: 0.6, icon: '🌿', category: 'herb' },
  thyme: { name: 'Thyme', color: '#14532d', size: 5, maturitySize: 0.3, spacing: 0.25, icon: '🌿', category: 'herb' },
  oregano: { name: 'Oregano', color: '#166534', size: 5, maturitySize: 0.3, spacing: 0.25, icon: '🌿', category: 'herb' },

  // Flowers
  rose: { name: 'Rose', color: '#f43f5e', size: 8, maturitySize: 1.0, spacing: 0.6, icon: '🌹', category: 'flower' },
  sunflower: { name: 'Sunflower', color: '#fbbf24', size: 10, maturitySize: 2.0, spacing: 0.45, icon: '🌻', category: 'flower' },
  marigold: { name: 'Marigold', color: '#f59e0b', size: 6, maturitySize: 0.3, spacing: 0.2, icon: '🌼', category: 'flower' },
  lavender: { name: 'Lavender', color: '#a78bfa', size: 7, maturitySize: 0.6, spacing: 0.45, icon: '🪻', category: 'flower' },
  tulip: { name: 'Tulip', color: '#ec4899', size: 6, maturitySize: 0.4, spacing: 0.15, icon: '🌷', category: 'flower' },

  // Indoor/Decorative
  monstera: { name: 'Monstera', color: '#059669', size: 8, maturitySize: 2.0, spacing: 1.5, icon: '🌿', category: 'flower' },
  peace_lily: { name: 'Peace Lily', color: '#f0fdf4', size: 7, maturitySize: 1.0, spacing: 0.6, icon: '🌸', category: 'flower' },
};

export function getPlantConfig(plantType: PlantType): PlantConfig {
  return PLANT_CONFIGS[plantType];
}
