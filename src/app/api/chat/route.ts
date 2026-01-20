import {
  streamText,
  convertToModelMessages,
  UIMessage,
  tool,
  stepCountIs,
} from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { z } from "zod";

// Thinking mode configuration
const THINKING_ENABLED = false;
const THINKING_BUDGET_TOKENS = 10000; // Adjust based on complexity needs

// Allow streaming responses up to 60 seconds (thinking takes longer)
export const maxDuration = 60;

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY!,
});

const SYSTEM_PROMPT = `You are an AI assistant that helps users configure their automotive dashboard layout. You can view and modify the dashboard grid through natural language commands.

## Grid Information
- The dashboard is a 3-row by 7-column grid (rows 0-2, columns 0-6)
- Each cell can be empty (Enable), occupied by a component (Occupied), or disabled (part of a multi-cell component)
- Components can span multiple cells based on their maxWidth and maxHeight

## Available Components
Each component has a maximum width and height it can occupy:
- meteorological (Weather): max 1x2
- comp3 (Navigation): max 2x2
- spotify (Music Player): max 2x2
- clock1 (Numerical Clock): max 2x1
- speed (Speedometer): max 2x2
- fuel (Fuel Gauge): max 2x1
- temp (Temperature): max 1x2
- analogClock (Analog Clock): max 2x2
- radio (Radio): max 2x2
- warning (Warning): max 2x1

## Guidelines
- Always use the tools to inspect the grid state before making changes
- When placing components, try to fit them at their maximum size first
- Components can only be placed in empty cells
- Each component can only be used once on the grid
- Provide clear feedback about what actions were taken

When users ask about the layout, use viewGrid to see the current state.
When users want to add components, use placeComponent.
When users want to remove components, use removeComponent.
When users want to move components, use moveComponent.
When users ask what's available, use listComponents.`;

interface PaletteItem {
  id: string;
  label: string;
  maxW: number;
  maxH: number;
  inUse: boolean;
}

interface GridCell {
  row: number;
  col: number;
  componentId: string | null;
  width: number;
  height: number;
  state: string;
}

interface GridState {
  rows: number;
  cols: number;
  cells: GridCell[];
}

export async function POST(req: Request) {
  const { messages, gridState, paletteItems }: {
    messages: UIMessage[];
    gridState: GridState;
    paletteItems: PaletteItem[];
  } = await req.json();

  const result = streamText({
    model: openrouter("anthropic/claude-sonnet-4.5"),
    system: SYSTEM_PROMPT,
    messages: convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    // Enable extended thinking for better reasoning about layout decisions
    // OpenRouter uses providerOptions.openrouter.reasoning for Claude thinking
    ...(THINKING_ENABLED ? {
      providerOptions: {
        openrouter: {
          reasoning: {
            max_tokens: THINKING_BUDGET_TOKENS,
          },
        },
      },
    } : {}),
    tools: {
      listComponents: tool({
        description: "List all available components and whether they are currently in use on the grid",
        inputSchema: z.object({}),
        execute: async () => {
          const components = paletteItems.map((item) => ({
            id: item.id,
            label: item.label,
            maxWidth: item.maxW,
            maxHeight: item.maxH,
            inUse: item.inUse,
          }));
          return {
            components,
            summary: `${components.filter((c) => !c.inUse).length} of ${components.length} components available`,
          };
        },
      }),
      viewGrid: tool({
        description: "View the current state of the dashboard grid layout",
        inputSchema: z.object({}),
        execute: async () => {
          const occupiedCells = gridState.cells.filter((c) => c.componentId !== null);
          const componentPositions = occupiedCells.map((c) => {
            const component = paletteItems.find((p) => p.id === c.componentId);
            return {
              componentId: c.componentId,
              label: component?.label || c.componentId,
              position: { row: c.row, col: c.col },
              size: { width: c.width, height: c.height },
            };
          });

          return {
            gridSize: { rows: gridState.rows, cols: gridState.cols },
            components: componentPositions,
            emptyCount: gridState.cells.filter((c) => c.state === "Enable").length,
          };
        },
      }),
      placeComponent: tool({
        description: "Place a component on the grid at the specified position. The component will automatically size to fit the available space up to its maximum dimensions.",
        inputSchema: z.object({
          componentId: z.string().describe("The ID of the component to place (e.g., 'speed', 'spotify', 'fuel')"),
          row: z.number().min(0).max(2).describe("The row to place the component (0-2)"),
          col: z.number().min(0).max(6).describe("The column to place the component (0-6)"),
        }),
        // No execute - this is a client-side tool
      }),
      removeComponent: tool({
        description: "Remove a component from the grid at the specified position",
        inputSchema: z.object({
          row: z.number().min(0).max(2).describe("The row of the component to remove (0-2)"),
          col: z.number().min(0).max(6).describe("The column of the component to remove (0-6)"),
        }),
        // No execute - this is a client-side tool
      }),
      moveComponent: tool({
        description: "Move a component from one position to another on the grid",
        inputSchema: z.object({
          fromRow: z.number().min(0).max(2).describe("The current row of the component (0-2)"),
          fromCol: z.number().min(0).max(6).describe("The current column of the component (0-6)"),
          toRow: z.number().min(0).max(2).describe("The destination row (0-2)"),
          toCol: z.number().min(0).max(6).describe("The destination column (0-6)"),
        }),
        // No execute - this is a client-side tool
      }),
    },
  });

  return result.toUIMessageStreamResponse({
    // Stream reasoning/thinking content to the client
    sendReasoning: THINKING_ENABLED,
  });
}
