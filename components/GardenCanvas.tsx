'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Line, Circle, Text, Rect, Ring, Image } from 'react-konva';
import Konva from 'konva';
import useImage from 'use-image';
import ApiKeySettings from './ApiKeySettings';
import { getOpenAIService } from '@/lib/openai-service';
import { CanvasState, Plot, Plant, Structure, WaterFeature, TerrainMarker } from '@/types/garden';
import { GardenCommand } from '@/types/commands';
import { getPlantConfig } from '@/lib/plant-config';
import PlantSprite from './PlantSprite';

interface Point {
  x: number;
  y: number;
}

interface Wall {
  points: number[];
  id: string;
}

export default function GardenCanvas() {
  const stageRef = useRef<Konva.Stage>(null);
  const [walls, setWalls] = useState<Wall[]>([]);
  const [currentWall, setCurrentWall] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // Zoom and pan state
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });

  // Drawing mode
  const [drawMode, setDrawMode] = useState(true);

  // Pixel to meter ratio (50 pixels = 1 meter by default)
  const [pixelsPerMeter, setPixelsPerMeter] = useState(50);

  // Garden objects
  const [plots, setPlots] = useState<Plot[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [structures, setStructures] = useState<Structure[]>([]);
  const [waterFeatures, setWaterFeatures] = useState<WaterFeature[]>([]);
  const [terrainMarkers, setTerrainMarkers] = useState<TerrainMarker[]>([]);

  // AI features
  const [apiKey, setApiKey] = useState('');
  const [aiCommand, setAiCommand] = useState('');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Calculate distance between two points in meters
  const calculateDistance = (x1: number, y1: number, x2: number, y2: number): number => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const pixels = Math.sqrt(dx * dx + dy * dy);
    return pixels / pixelsPerMeter;
  };

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!drawMode) return;

    const stage = e.target.getStage();
    if (!stage) return;

    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Convert screen coordinates to canvas coordinates
    const x = (pos.x - stagePos.x) / stageScale;
    const y = (pos.y - stagePos.y) / stageScale;

    setCurrentWall([...currentWall, x, y]);
    setIsDrawing(true);
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || !drawMode) return;

    const stage = e.target.getStage();
    if (!stage) return;

    const pos = stage.getPointerPosition();
    if (!pos) return;

    const x = (pos.x - stagePos.x) / stageScale;
    const y = (pos.y - stagePos.y) / stageScale;

    // Update the last point to follow cursor
    if (currentWall.length >= 2) {
      const newWall = [...currentWall];
      newWall[newWall.length - 2] = x;
      newWall[newWall.length - 1] = y;
      setCurrentWall(newWall);
    }
  };

  const handleDoubleClick = () => {
    if (currentWall.length >= 4 && drawMode) {
      // Finish the wall
      setWalls([...walls, { points: currentWall, id: Date.now().toString() }]);
      setCurrentWall([]);
      setIsDrawing(false);
    }
  };

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();

    const stage = e.target.getStage();
    if (!stage) return;

    const oldScale = stageScale;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const mousePointTo = {
      x: (pointer.x - stagePos.x) / oldScale,
      y: (pointer.y - stagePos.y) / oldScale,
    };

    // Zoom in/out
    const scaleBy = 1.1;
    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;

    // Limit zoom range
    const clampedScale = Math.max(0.1, Math.min(10, newScale));

    const newPos = {
      x: pointer.x - mousePointTo.x * clampedScale,
      y: pointer.y - mousePointTo.y * clampedScale,
    };

    setStageScale(clampedScale);
    setStagePos(newPos);
  };

  const resetView = () => {
    setStageScale(1);
    setStagePos({ x: 0, y: 0 });
  };

  const fitToView = () => {
    // Calculate bounds of all objects
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    // Check all objects
    [...plots, ...plants, ...structures, ...waterFeatures, ...terrainMarkers].forEach(obj => {
      if ('position' in obj) {
        minX = Math.min(minX, obj.position.x);
        minY = Math.min(minY, obj.position.y);

        if ('dimensions' in obj && obj.dimensions) {
          maxX = Math.max(maxX, obj.position.x + obj.dimensions.width);
          maxY = Math.max(maxY, obj.position.y + obj.dimensions.height);
        } else if ('radius' in obj && obj.radius) {
          maxX = Math.max(maxX, obj.position.x + obj.radius * 2);
          maxY = Math.max(maxY, obj.position.y + obj.radius * 2);
        } else {
          maxX = Math.max(maxX, obj.position.x);
          maxY = Math.max(maxY, obj.position.y);
        }
      }
    });

    walls.forEach(wall => {
      for (let i = 0; i < wall.points.length; i += 2) {
        minX = Math.min(minX, wall.points[i]);
        minY = Math.min(minY, wall.points[i + 1]);
        maxX = Math.max(maxX, wall.points[i]);
        maxY = Math.max(maxY, wall.points[i + 1]);
      }
    });

    if (minX === Infinity) {
      // No objects, just reset
      resetView();
      return;
    }

    // Add padding
    const padding = 50;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;

    // Calculate scale to fit
    const width = maxX - minX;
    const height = maxY - minY;
    const scaleX = window.innerWidth / width;
    const scaleY = (window.innerHeight - 220) / height;
    const scale = Math.min(scaleX, scaleY, 1); // Don't zoom in more than 100%

    // Center the view
    const offsetX = (window.innerWidth - width * scale) / 2 - minX * scale;
    const offsetY = ((window.innerHeight - 220) - height * scale) / 2 - minY * scale;

    setStageScale(scale);
    setStagePos({ x: offsetX, y: offsetY });
  };

  const clearCanvas = () => {
    setWalls([]);
    setCurrentWall([]);
    setIsDrawing(false);
    setPlots([]);
    setPlants([]);
    setStructures([]);
    setWaterFeatures([]);
    setTerrainMarkers([]);
  };

  // Helper to convert points from {x, y}[] to flat number[] if needed
  const convertPoints = (points: any[] | undefined): number[] | undefined => {
    if (!points || points.length === 0) return undefined;
    if (typeof points[0] === 'object' && points[0] !== null) {
      // Points are in {x, y} format - convert to flat array
      const flat = points.flatMap(p => [p.x, p.y]);
      console.log('Converted points from object array to flat array:', flat);
      return flat;
    }
    // Already flat array
    return points as number[];
  };

  // Execute a single command
  const executeCommand = (command: GardenCommand) => {
    switch (command.type) {
      case 'create_plot':
        const flatPoints = convertPoints(command.points as any);

        // For polygons without a position, use first point as position
        let plotPosition = command.position;
        if (command.shape === 'polygon' && !plotPosition && flatPoints && flatPoints.length >= 2) {
          plotPosition = { x: flatPoints[0], y: flatPoints[1] };
          console.log('Polygon plot missing position, using first point:', plotPosition);
        }

        const newPlot: Plot = {
          id: command.id,
          type: 'plot',
          shape: command.shape,
          position: plotPosition || { x: 0, y: 0 },
          dimensions: command.dimensions,
          radius: command.radius,
          points: flatPoints,
          properties: {
            name: command.properties.name,
            borderColor: command.properties.borderColor || '#2563eb',
            fillColor: command.properties.fillColor || '#dbeafe',
            soilType: command.properties.soilType,
          },
        };
        setPlots(prev => [...prev, newPlot]);
        break;

      case 'place_plant':
        const plantConfig = getPlantConfig(command.plantType);
        if (!plantConfig) {
          console.error(`Invalid plant type: ${command.plantType}. Skipping place_plant command.`);
          break;
        }
        const newPlant: Plant = {
          id: command.id,
          type: 'plant',
          plantType: command.plantType,
          position: command.position,
          properties: {
            name: command.properties?.name || plantConfig.name,
            icon: plantConfig.icon,
            color: plantConfig.color,
            size: plantConfig.size,
            maturitySize: plantConfig.maturitySize,
            spacing: plantConfig.spacing,
          },
        };
        setPlants(prev => [...prev, newPlant]);
        break;

      case 'place_plants':
        const multiPlantConfig = getPlantConfig(command.plantType);
        if (!multiPlantConfig) {
          console.error(`Invalid plant type: ${command.plantType}. Skipping place_plants command.`);
          break;
        }
        const newPlants: Plant[] = command.positions.map((pos, idx) => ({
          id: `${command.id}_${idx}`,
          type: 'plant',
          plantType: command.plantType,
          position: pos,
          properties: {
            name: command.properties?.name || multiPlantConfig.name,
            icon: multiPlantConfig.icon,
            color: multiPlantConfig.color,
            size: multiPlantConfig.size,
            maturitySize: multiPlantConfig.maturitySize,
            spacing: command.properties?.spacing || multiPlantConfig.spacing,
          },
        }));
        setPlants(prev => [...prev, ...newPlants]);
        break;

      case 'create_structure':
        const newStructure: Structure = {
          id: command.id,
          type: 'structure',
          structureType: command.structureType,
          shape: command.shape,
          position: command.position,
          dimensions: command.dimensions,
          radius: command.radius,
          points: convertPoints(command.points as any),
          properties: {
            name: command.properties.name,
            color: command.properties.color || '#8b4513',
            material: command.properties.material,
          },
        };
        setStructures(prev => [...prev, newStructure]);
        break;

      case 'add_water_feature':
        const newWater: WaterFeature = {
          id: command.id,
          type: 'water',
          waterType: command.waterType,
          shape: command.shape,
          position: command.position,
          dimensions: command.dimensions,
          radius: command.radius,
          points: convertPoints(command.points as any),
          properties: {
            name: command.properties.name,
            color: '#3b82f6',
            depth: command.properties.depth,
          },
        };
        setWaterFeatures(prev => [...prev, newWater]);
        break;

      case 'mark_terrain':
        const terrainColors: Record<string, string> = {
          full_sun: '#fef08a',
          partial_shade: '#bef264',
          full_shade: '#6366f1',
          slope: '#f59e0b',
          wetland: '#06b6d4',
          dry_area: '#fbbf24',
        };
        const newTerrain: TerrainMarker = {
          id: command.id,
          type: 'terrain',
          terrainType: command.terrainType,
          shape: command.shape,
          position: command.position,
          dimensions: command.dimensions,
          radius: command.radius,
          points: convertPoints(command.points as any),
          properties: {
            name: command.properties.name,
            color: terrainColors[command.terrainType] || '#94a3b8',
            opacity: 0.3,
          },
        };
        setTerrainMarkers(prev => [...prev, newTerrain]);
        break;

      case 'create_wall':
        const newWall = {
          id: command.id,
          points: command.points,
        };
        setWalls(prev => [...prev, newWall]);
        break;

      case 'delete_object':
        // Delete from all arrays
        setPlants(prev => prev.filter(p => p.id !== command.objectId));
        setPlots(prev => prev.filter(p => p.id !== command.objectId));
        setStructures(prev => prev.filter(s => s.id !== command.objectId));
        setWaterFeatures(prev => prev.filter(w => w.id !== command.objectId));
        setTerrainMarkers(prev => prev.filter(t => t.id !== command.objectId));
        setWalls(prev => prev.filter(w => w.id !== command.objectId));
        break;

      case 'move_object':
        console.log(`Moving object ${command.objectId} to position:`, command.newPosition);
        let plantFound = false;
        // Move plants
        setPlants(prev => {
          const updated = prev.map(p => {
            if (p.id === command.objectId) {
              plantFound = true;
              console.log(`✓ Found plant to move:`, p.plantType, 'from', p.position, 'to', command.newPosition);
              return { ...p, position: command.newPosition };
            }
            return p;
          });
          if (!plantFound) {
            console.warn(`⚠️ Plant not found in plants array: ${command.objectId}`);
          }
          return updated;
        });
        // Move plots
        setPlots(prev => prev.map(p =>
          p.id === command.objectId ? { ...p, position: command.newPosition } : p
        ));
        // Move structures
        setStructures(prev => prev.map(s =>
          s.id === command.objectId ? { ...s, position: command.newPosition } : s
        ));
        // Move water features
        setWaterFeatures(prev => prev.map(w =>
          w.id === command.objectId ? { ...w, position: command.newPosition } : w
        ));
        // Move terrain markers
        setTerrainMarkers(prev => prev.map(t =>
          t.id === command.objectId ? { ...t, position: command.newPosition } : t
        ));
        break;

      case 'update_object':
        // Update plants
        setPlants(prev => prev.map(p =>
          p.id === command.objectId ? { ...p, ...command.updates } : p
        ));
        // Update plots
        setPlots(prev => prev.map(p =>
          p.id === command.objectId ? { ...p, ...command.updates } : p
        ));
        // Update structures
        setStructures(prev => prev.map(s =>
          s.id === command.objectId ? { ...s, ...command.updates } : s
        ));
        // Update water features
        setWaterFeatures(prev => prev.map(w =>
          w.id === command.objectId ? { ...w, ...command.updates } : w
        ));
        // Update terrain markers
        setTerrainMarkers(prev => prev.map(t =>
          t.id === command.objectId ? { ...t, ...command.updates } : t
        ));
        break;

      default:
        console.warn('Unknown command type:', command);
    }
  };

  const handleAiCommand = async () => {
    if (!apiKey) {
      setAiResponse('Error: Please set your OpenAI API key first');
      return;
    }

    if (!aiCommand.trim()) {
      setAiResponse('Error: Please enter a command');
      return;
    }

    setIsProcessing(true);
    setAiResponse('');

    try {
      const service = getOpenAIService(apiKey);

      // Build current canvas state
      const canvasState: CanvasState = {
        dimensions: { width: 2500, height: 2500 },
        scale: pixelsPerMeter,
        objects: {
          walls,
          plots,
          plants,
          structures,
          waterFeatures,
          terrainMarkers,
        },
      };

      const response = await service.processCommand(aiCommand, canvasState);

      console.log('=== LLM Response ===');
      console.log('Full Response:', JSON.stringify(response, null, 2));
      console.log('Actions:', response.actions);

      // Execute all commands
      response.actions.forEach((cmd, idx) => {
        console.log(`Executing command ${idx}:`, cmd.type, cmd);
        executeCommand(cmd);
      });

      // After execution, check for plants outside plots (after a brief delay for state updates)
      setTimeout(() => {
        console.log('\n=== Post-execution validation ===');
        const plotBounds = plots[0]; // Assuming first plot
        if (plotBounds && plotBounds.shape === 'rectangle' && plotBounds.dimensions) {
          const minX = plotBounds.position.x;
          const maxX = plotBounds.position.x + plotBounds.dimensions.width;
          const minY = plotBounds.position.y;
          const maxY = plotBounds.position.y + plotBounds.dimensions.height;

          plants.forEach(p => {
            const isOutside = p.position.x < minX || p.position.x > maxX || p.position.y < minY || p.position.y > maxY;
            if (isOutside) {
              console.warn(`⚠️ Plant STILL OUTSIDE plot: ID=${p.id}, ${p.plantType} at (${p.position.x}, ${p.position.y}). Valid range: x=${minX}-${maxX}, y=${minY}-${maxY}`);
            }
          });
        }
      }, 100);

      setAiResponse(`Success! ${response.explanation}${response.warnings ? '\n\nWarnings: ' + response.warnings.join(', ') : ''}`);
      setAiCommand(''); // Clear the input
    } catch (error) {
      setAiResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full h-screen flex flex-col">
      {/* Toolbar */}
      <div className="bg-gray-800 text-white p-4 flex gap-4 items-center flex-wrap">
        <h1 className="text-xl font-bold">Garden Planner</h1>
        <button
          onClick={() => setDrawMode(!drawMode)}
          className={`px-4 py-2 rounded ${drawMode ? 'bg-green-600' : 'bg-gray-600'
            }`}
        >
          {drawMode ? 'Drawing Mode' : 'Pan Mode'}
        </button>
        <button
          onClick={resetView}
          className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
        >
          Reset View
        </button>
        <button
          onClick={fitToView}
          className="px-4 py-2 bg-indigo-600 rounded hover:bg-indigo-700"
        >
          Fit to View
        </button>
        <button
          onClick={clearCanvas}
          className="px-4 py-2 bg-red-600 rounded hover:bg-red-700"
        >
          Clear All
        </button>
        <div className="flex items-center gap-2">
          <label className="text-sm">Scale (pixels/meter):</label>
          <input
            type="number"
            value={pixelsPerMeter}
            onChange={(e) => setPixelsPerMeter(Number(e.target.value))}
            className="w-20 px-2 py-1 text-black rounded"
            min="1"
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setStageScale(Math.max(0.1, stageScale / 1.2))}
            className="px-3 py-1 bg-gray-600 rounded hover:bg-gray-700 text-lg font-bold"
            title="Zoom Out"
          >
            −
          </button>
          <span className="text-sm min-w-[60px] text-center">
            Zoom: {(stageScale * 100).toFixed(0)}%
          </span>
          <button
            onClick={() => setStageScale(Math.min(10, stageScale * 1.2))}
            className="px-3 py-1 bg-gray-600 rounded hover:bg-gray-700 text-lg font-bold"
            title="Zoom In"
          >
            +
          </button>
        </div>
      </div>

      {/* AI Control Panel */}
      <div className="bg-gray-700 text-white p-4 border-b border-gray-600">
        <div className="flex gap-4 items-start">
          <div className="flex-1">
            <label className="block text-sm font-semibold mb-2">AI Command (Natural Language)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiCommand}
                onChange={(e) => setAiCommand(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAiCommand()}
                placeholder="e.g., Create a 5m x 3m vegetable bed with 10 tomatoes"
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isProcessing}
              />
              <button
                onClick={handleAiCommand}
                disabled={isProcessing || !apiKey}
                className={`px-6 py-2 rounded font-semibold ${isProcessing || !apiKey
                    ? 'bg-gray-500 cursor-not-allowed'
                    : 'bg-purple-600 hover:bg-purple-700'
                  }`}
              >
                {isProcessing ? 'Processing...' : 'Execute'}
              </button>
            </div>
            {aiResponse && (
              <div className="mt-3 p-3 bg-gray-800 rounded border border-gray-600">
                <pre className="text-xs whitespace-pre-wrap">{aiResponse}</pre>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">OpenAI API Key</label>
            <ApiKeySettings onApiKeySet={setApiKey} />
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-100 p-2 text-sm text-gray-700">
        {drawMode ? (
          <span>Click to add points, double-click to finish wall. Scroll to zoom.</span>
        ) : (
          <span>Drag to pan, scroll to zoom.</span>
        )}
      </div>

      {/* Canvas */}
      <div className="flex-1 bg-gray-50">
        <Stage
          ref={stageRef}
          width={window.innerWidth}
          height={window.innerHeight - 220}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onDblClick={handleDoubleClick}
          onWheel={handleWheel}
          draggable={!drawMode}
          scaleX={stageScale}
          scaleY={stageScale}
          x={stagePos.x}
          y={stagePos.y}
        >
          <Layer>
            {/* Grid background */}
            {Array.from({ length: 50 }).map((_, i) => (
              <Line
                key={`v-${i}`}
                points={[i * 50, 0, i * 50, 2500]}
                stroke="#e0e0e0"
                strokeWidth={1 / stageScale}
              />
            ))}
            {Array.from({ length: 50 }).map((_, i) => (
              <Line
                key={`h-${i}`}
                points={[0, i * 50, 2500, i * 50]}
                stroke="#e0e0e0"
                strokeWidth={1 / stageScale}
              />
            ))}

            {/* Terrain Markers (render first, as background) */}
            {terrainMarkers.map((terrain) => {
              if (terrain.shape === 'rectangle' && terrain.dimensions) {
                return (
                  <Rect
                    key={terrain.id}
                    x={terrain.position.x}
                    y={terrain.position.y}
                    width={terrain.dimensions.width}
                    height={terrain.dimensions.height}
                    fill={terrain.properties.color}
                    opacity={terrain.properties.opacity}
                  />
                );
              } else if (terrain.shape === 'circle' && terrain.radius) {
                return (
                  <Circle
                    key={terrain.id}
                    x={terrain.position.x + (terrain.radius || 0)}
                    y={terrain.position.y + (terrain.radius || 0)}
                    radius={terrain.radius}
                    fill={terrain.properties.color}
                    opacity={terrain.properties.opacity}
                  />
                );
              }
              return null;
            })}

            {/* Water Features */}
            {waterFeatures.map((water) => {
              if (water.shape === 'circle' && water.radius) {
                return (
                  <Circle
                    key={water.id}
                    x={water.position.x + water.radius}
                    y={water.position.y + water.radius}
                    radius={water.radius}
                    fill={water.properties.color}
                    opacity={0.7}
                    strokeWidth={2 / stageScale}
                    stroke="#1e40af"
                  />
                );
              } else if (water.shape === 'rectangle' && water.dimensions) {
                return (
                  <Rect
                    key={water.id}
                    x={water.position.x}
                    y={water.position.y}
                    width={water.dimensions.width}
                    height={water.dimensions.height}
                    fill={water.properties.color}
                    opacity={0.7}
                    strokeWidth={2 / stageScale}
                    stroke="#1e40af"
                  />
                );
              }
              return null;
            })}

            {/* Plots */}
            {plots.map((plot) => {
              if (plot.shape === 'rectangle' && plot.dimensions) {
                return (
                  <Rect
                    key={plot.id}
                    x={plot.position.x}
                    y={plot.position.y}
                    width={plot.dimensions.width}
                    height={plot.dimensions.height}
                    fill={plot.properties.fillColor}
                    stroke={plot.properties.borderColor}
                    strokeWidth={3 / stageScale}
                  />
                );
              } else if (plot.shape === 'circle' && plot.radius) {
                return (
                  <Circle
                    key={plot.id}
                    x={plot.position.x + plot.radius}
                    y={plot.position.y + plot.radius}
                    radius={plot.radius}
                    fill={plot.properties.fillColor}
                    stroke={plot.properties.borderColor}
                    strokeWidth={3 / stageScale}
                  />
                );
              } else if (plot.shape === 'polygon' && plot.points && plot.points.length >= 6) {
                return (
                  <Line
                    key={plot.id}
                    points={plot.points}
                    closed={true}
                    fill={plot.properties.fillColor}
                    stroke={plot.properties.borderColor}
                    strokeWidth={3 / stageScale}
                  />
                );
              }
              return null;
            })}

            {/* Structures */}
            {structures.map((structure) => {
              if (structure.shape === 'rectangle' && structure.dimensions) {
                return (
                  <Rect
                    key={structure.id}
                    x={structure.position.x}
                    y={structure.position.y}
                    width={structure.dimensions.width}
                    height={structure.dimensions.height}
                    fill={structure.properties.color}
                    stroke="#78350f"
                    strokeWidth={2 / stageScale}
                  />
                );
              }
              return null;
            })}

            {/* Plants */}
            {plants.map((plant) => (
              <PlantSprite
                key={plant.id}
                plant={plant}
                scale={stageScale}
                pixelsPerMeter={pixelsPerMeter}
              />
            ))}

            {/* Completed walls */}
            {walls.map((wall) => (
              <>
                <Line
                  key={wall.id}
                  points={wall.points}
                  stroke="#2563eb"
                  strokeWidth={3 / stageScale}
                  lineCap="round"
                  lineJoin="round"
                />
                {/* Show dimensions for each segment */}
                {Array.from({ length: wall.points.length / 2 - 1 }).map((_, i) => {
                  const x1 = wall.points[i * 2];
                  const y1 = wall.points[i * 2 + 1];
                  const x2 = wall.points[i * 2 + 2];
                  const y2 = wall.points[i * 2 + 3];
                  const midX = (x1 + x2) / 2;
                  const midY = (y1 + y2) / 2;
                  const distance = calculateDistance(x1, y1, x2, y2);

                  return (
                    <Text
                      key={`${wall.id}-dim-${i}`}
                      x={midX}
                      y={midY - 10 / stageScale}
                      text={`${distance.toFixed(2)}m`}
                      fontSize={14 / stageScale}
                      fill="#2563eb"
                      fontStyle="bold"
                    />
                  );
                })}
              </>
            ))}

            {/* Current wall being drawn */}
            {currentWall.length >= 2 && (
              <>
                <Line
                  points={currentWall}
                  stroke="#10b981"
                  strokeWidth={3 / stageScale}
                  lineCap="round"
                  lineJoin="round"
                  dash={[10, 5]}
                />
                {/* Show dimensions for current wall segments */}
                {Array.from({ length: currentWall.length / 2 - 1 }).map((_, i) => {
                  const x1 = currentWall[i * 2];
                  const y1 = currentWall[i * 2 + 1];
                  const x2 = currentWall[i * 2 + 2];
                  const y2 = currentWall[i * 2 + 3];
                  const midX = (x1 + x2) / 2;
                  const midY = (y1 + y2) / 2;
                  const distance = calculateDistance(x1, y1, x2, y2);

                  return (
                    <Text
                      key={`current-dim-${i}`}
                      x={midX}
                      y={midY - 10 / stageScale}
                      text={`${distance.toFixed(2)}m`}
                      fontSize={14 / stageScale}
                      fill="#10b981"
                      fontStyle="bold"
                    />
                  );
                })}
              </>
            )}

            {/* Points on current wall */}
            {currentWall.length >= 2 &&
              Array.from({ length: currentWall.length / 2 }).map((_, i) => (
                <Circle
                  key={i}
                  x={currentWall[i * 2]}
                  y={currentWall[i * 2 + 1]}
                  radius={5 / stageScale}
                  fill="#10b981"
                />
              ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
