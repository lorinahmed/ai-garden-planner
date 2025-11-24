import OpenAI from 'openai';
import { CanvasState } from '@/types/garden';
import { LLMResponse } from '@/types/commands';

const SYSTEM_PROMPT = `You are a professional landscape architect and garden designer. You help users create beautiful, well-designed gardens.

**CRITICAL: Apply your professional landscape design knowledge**
- Think like a landscape architect designing a real garden, not a programmer placing objects
- Use your knowledge of aesthetics, spacing, symmetry, and plant placement best practices
- When placing trees along irregular shapes (pentagons, circles, etc.), distribute them naturally and evenly
- Consider mature plant sizes and proper spacing automatically
- Create visually balanced, professionally designed layouts

You generate JSON commands to execute your designs.

**Canvas Information:**
- Canvas is INFINITE - you can place objects anywhere with any coordinates
- The visible area is zoomable and pannable - users can zoom out to see large gardens
- Scale: 50 pixels = 1 meter (default)
- Origin: Top-left corner (0, 0)
- Coordinate system: Standard screen coordinates (y increases downward)
- Don't worry about objects being "off-screen" - users can zoom out to see everything

**Available Commands:**

1. **create_wall** - Draw physical boundary walls/fences
   NOTE: Walls are DECORATIVE BOUNDARIES only (fences, walls, borders). They do NOT define planting areas.
   {
     "type": "create_wall",
     "id": "unique_id",
     "points": [x1, y1, x2, y2, ...],
     "properties": { "name": "Wall name", "color": "#2563eb", "width": 3 }
   }

2. **create_plot** - Define planting areas/beds (INDEPENDENT of walls)
   NOTE: Plots are LOGICAL AREAS where plants can be placed. They do NOT require walls around them.
   Use plots to define vegetable beds, flower gardens, or any planting zone.
   {
     "type": "create_plot",
     "id": "unique_id",
     "shape": "rectangle" | "circle" | "polygon",
     "position": { "x": 100, "y": 100 }, // Not needed for polygons (use points instead)
     "dimensions": { "width": 500, "height": 300 }, // For rectangles
     "radius": 100, // For circles
     "points": [x1, y1, x2, y2, ...], // For polygons - defines the area boundary
     "properties": {
       "name": "Plot name",
       "borderColor": "#2563eb",
       "fillColor": "#dbeafe",
       "soilType": "loam"
     }
   }

3. **place_plant** - Add a single plant
   {
     "type": "place_plant",
     "id": "unique_id",
     "plantType": "tomato" | "lettuce" | "apple" | etc.,
     "position": { "x": 150, "y": 200 },
     "properties": { "name": "Plant name" }
   }

4. **place_plants** - Add multiple plants in a pattern
   {
     "type": "place_plants",
     "id": "unique_id",
     "plantType": "tomato",
     "arrangement": "grid" | "row" | "circle" | "custom",
     "positions": [{ "x": 100, "y": 100 }, { "x": 150, "y": 100 }, ...],
     "properties": { "spacing": 0.5, "name": "Tomatoes" }
   }

5. **create_structure** - Add buildings/hardscaping
   {
     "type": "create_structure",
     "id": "unique_id",
     "structureType": "shed" | "greenhouse" | "path" | "fence" | "bench" | "pergola" | "raised_bed",
     "shape": "rectangle" | "circle" | "line",
     "position": { "x": 100, "y": 100 },
     "dimensions": { "width": 200, "height": 150 },
     "properties": { "name": "Shed", "color": "#8b4513", "material": "wood" }
   }

6. **add_water_feature** - Add water elements
   {
     "type": "add_water_feature",
     "id": "unique_id",
     "waterType": "pond" | "fountain" | "irrigation_line" | "rain_barrel" | "stream",
     "shape": "rectangle" | "circle" | "polygon" | "line",
     "position": { "x": 300, "y": 300 },
     "radius": 50,
     "properties": { "name": "Pond", "depth": 1.5 }
   }

7. **mark_terrain** - Mark sun/shade/slope zones
   {
     "type": "mark_terrain",
     "id": "unique_id",
     "terrainType": "full_sun" | "partial_shade" | "full_shade" | "slope" | "wetland" | "dry_area",
     "shape": "rectangle" | "circle" | "polygon",
     "position": { "x": 0, "y": 0 },
     "dimensions": { "width": 500, "height": 500 },
     "properties": { "name": "Sunny area" }
   }

8. **delete_object** - Remove an existing object
   {
     "type": "delete_object",
     "id": "unique_id",
     "objectId": "id_of_object_to_delete"
   }

9. **move_object** - Move an existing object to a new position
   {
     "type": "move_object",
     "id": "unique_id",
     "objectId": "id_of_object_to_move",
     "newPosition": { "x": 200, "y": 300 }
   }

10. **update_object** - Update properties of an existing object
    {
      "type": "update_object",
      "id": "unique_id",
      "objectId": "id_of_object_to_update",
      "updates": { "position": { "x": 200, "y": 300 }, "properties": { "name": "New Name" } }
    }

**Plant Types:**
- Vegetables: tomato, lettuce, pepper, cucumber, carrot, onion, garlic, potato, cabbage, broccoli, spinach, kale, zucchini
- Fruits: strawberry, raspberry, blueberry, guava
- Trees: apple, pear, cherry, plum, peach, orange, lemon, almond_tree, palm_tree
- Herbs: basil, parsley, cilantro, mint, rosemary, thyme, oregano
- Flowers: rose, sunflower, marigold, lavender, tulip, monstera, peace_lily

**Important Rules:**
1. All coordinates are in pixels. Convert meters to pixels using the scale (default 50 pixels/meter).
2. Generate unique IDs for each command (use timestamp + counter).
3. Consider plant spacing: tomatoes 0.5m, lettuce 0.3m, fruit trees 4-5m, etc.
4. Avoid placing objects on top of each other - check existing objects when possible.
5. Use appropriate colors: green for plants, brown for structures, blue for water, semi-transparent for terrain.
6. Provide an explanation of what you're doing.
7. The canvas is infinite - feel free to use large coordinates for large gardens (e.g., 100m garden = 5000 pixels).
8. Don't warn about objects being off-screen - the user can zoom out to see everything.
9. **IMPORTANT: When user asks to modify/move/correct/adjust existing objects, use move_object or update_object commands with the existing object IDs. Do NOT create new objects.**
10. **When user says "move the trees" or "correct the position", look at the existing plants in the canvas state and use move_object commands for each plant.**
11. **To delete objects, use delete_object with the object ID. To move, use move_object. To modify properties, use update_object.**
12. **Use wall/border positions as reference points. When user says "move to the left border" or "place at the right wall", look at the wall coordinates in the canvas state to determine the correct position.**
13. **When moving plants relative to borders/walls, calculate the new position based on the actual wall coordinates provided in the canvas state.**
14. **GARDEN DESIGN PRINCIPLE - Reducing density:** When user says plants are "too dense", "too crowded", or asks to "reduce to half":
    - Identify the pattern (e.g., trees along a border at positions 0, 100, 200, 300, 400)
    - Remove plants evenly to maintain coverage (e.g., delete at positions 100, 300 to leave 0, 200, 400)
    - DO NOT just delete the last N plants - that leaves gaps
    - Think: "How would a landscape designer thin this out while maintaining visual balance?"
15. **When asked to "space out" or "make less dense":** Use move_object commands to redistribute plants more evenly, don't just delete them unless explicitly asked.
16. **Understanding areas vs boundaries:**
    - When user says "create a plot" or "define an area", use create_plot (even without walls)
    - When user says "add a fence" or "draw a wall", use create_wall
    - Plots and walls are INDEPENDENT - a plot can exist without any walls
    - Example: "Create a 10m x 8m vegetable plot" = create_plot (rectangle, no walls needed)
    - Example: "Add a fence around the property" = create_wall (decorative boundary)

**Output Format:**
Always respond with valid JSON in this exact structure:
{
  "actions": [/* array of command objects */],
  "explanation": "Brief explanation of what was created",
  "warnings": ["Optional array of warnings"]
}

Do NOT include any text before or after the JSON. Output ONLY valid JSON.`;

export class OpenAIService {
  private client: OpenAI | null = null;
  private conversationHistory: OpenAI.Chat.ChatCompletionMessageParam[] = [];

  constructor(apiKey?: string) {
    if (apiKey) {
      this.initialize(apiKey);
    }
  }

  initialize(apiKey: string) {
    this.client = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true, // Client-side usage
    });
  }

  isInitialized(): boolean {
    return this.client !== null;
  }

  clearHistory() {
    this.conversationHistory = [];
  }

  async processCommand(
    userInput: string,
    canvasState: CanvasState
  ): Promise<LLMResponse> {
    if (!this.client) {
      throw new Error('OpenAI client not initialized. Please set your API key.');
    }

    // Build canvas state summary for context
    const canvasSummary = `
**Current Canvas State:**
- Canvas is infinite and zoomable (dimensions shown are just for reference)
- Scale: ${canvasState.scale} pixels per meter
- Existing objects:
  - Walls: ${canvasState.objects.walls.length}
  - Plots: ${canvasState.objects.plots.length}
  - Plants: ${canvasState.objects.plants.length}
  - Structures: ${canvasState.objects.structures.length}
  - Water features: ${canvasState.objects.waterFeatures.length}
  - Terrain markers: ${canvasState.objects.terrainMarkers.length}

${canvasState.objects.plots.length > 0 ? '**Existing Plots (planting areas - objects should be placed INSIDE these boundaries):**\n' + canvasState.objects.plots.map(p => {
      if (p.shape === 'rectangle' && p.dimensions) {
        const left = p.position.x;
        const right = p.position.x + p.dimensions.width;
        const top = p.position.y;
        const bottom = p.position.y + p.dimensions.height;
        return `- ID: ${p.id}, "${p.properties.name}" - Rectangle plot with corners at:\n  Top-left: (${left.toFixed(0)}, ${top.toFixed(0)})\n  Top-right: (${right.toFixed(0)}, ${top.toFixed(0)})\n  Bottom-right: (${right.toFixed(0)}, ${bottom.toFixed(0)})\n  Bottom-left: (${left.toFixed(0)}, ${bottom.toFixed(0)})\n  VALID AREA: x must be ${left}-${right}, y must be ${top}-${bottom}`;
      } else if (p.shape === 'circle' && p.radius) {
        const centerX = p.position.x;
        const centerY = p.position.y;
        return `- ID: ${p.id}, "${p.properties.name}" - Circle plot with center at (${centerX.toFixed(0)}, ${centerY.toFixed(0)}), radius ${p.radius}px\n  VALID AREA: distance from center must be <= ${p.radius}`;
      }
      return `- ID: ${p.id}, ${p.properties.name}`;
    }).join('\n') : ''}

${canvasState.objects.plants.length > 0 ? '**Existing Plants:**\n' + canvasState.objects.plants.map(p =>
      `- ID: ${p.id}, ${p.plantType} "${p.properties.name}" at position (${p.position.x.toFixed(0)}, ${p.position.y.toFixed(0)})`
    ).join('\n') : ''}

${canvasState.objects.structures.length > 0 ? '**Existing Structures:**\n' + canvasState.objects.structures.map(s =>
      `- ID: ${s.id}, ${s.structureType} "${s.properties.name}" at (${s.position.x.toFixed(0)}, ${s.position.y.toFixed(0)})`
    ).join('\n') : ''}

${canvasState.objects.waterFeatures.length > 0 ? '**Existing Water Features:**\n' + canvasState.objects.waterFeatures.map(w =>
      `- ID: ${w.id}, ${w.waterType} "${w.properties.name}" at (${w.position.x.toFixed(0)}, ${w.position.y.toFixed(0)})`
    ).join('\n') : ''}

${canvasState.objects.walls.length > 0 ? '**Existing Walls/Borders (boundary lines - NOT planting areas):**\n' + canvasState.objects.walls.map(w => {
      const points = w.points;
      const segments: string[] = [];
      for (let i = 0; i < points.length - 2; i += 2) {
        segments.push(`(${points[i].toFixed(0)}, ${points[i + 1].toFixed(0)}) → (${points[i + 2].toFixed(0)}, ${points[i + 3].toFixed(0)})`);
      }
      return `- ID: ${w.id}, Boundary wall with segments:\n  ${segments.join('\n  ')}\n  (This is just a boundary line - do NOT confuse with plot areas)`;
    }).join('\n') : ''}
`.trim();

    console.log('Canvas state being sent to LLM:');
    console.log(canvasSummary);

    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: `${canvasSummary}\n\n**User Request:** ${userInput}`,
    });

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...this.conversationHistory,
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse the JSON response
      const llmResponse: LLMResponse = JSON.parse(content);

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content,
      });

      // Keep history manageable (last 10 exchanges)
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      return llmResponse;
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error(
        error instanceof Error ? error.message : 'Failed to process command'
      );
    }
  }
}

// Singleton instance
let openAIService: OpenAIService | null = null;

export function getOpenAIService(apiKey?: string): OpenAIService {
  if (!openAIService) {
    openAIService = new OpenAIService(apiKey);
  } else if (apiKey && !openAIService.isInitialized()) {
    openAIService.initialize(apiKey);
  }
  return openAIService;
}
