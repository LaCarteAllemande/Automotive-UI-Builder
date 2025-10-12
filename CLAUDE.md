# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an **AI-Driven Automotive UI Builder** - a research prototype for conversational assembly of instrument-cluster UI components. The application creates a 7×3 grid on a 1920×720px canvas where users can add/resize tiles via drag-and-drop, with plans for voice and text AI integration.

## Core Development Commands

- **Development**: `npm run dev` (uses Turbopack for faster builds)
- **Build**: `npm run build` (production build with Turbopack)
- **Start**: `npm run start` (run production build)
- **Lint**: `npm run lint` (ESLint with Next.js configuration)

## Architecture Overview

### Grid System
- **Fixed canvas**: 1920×720px with 45px margins, 30px gaps
- **Grid layout**: 7 columns × 3 rows using CSS Grid
- **Cell states**: Enable (empty), Disable (occupied by multi-cell component), Occupied (primary cell)
- **Snap-to-grid**: All components align to grid cells

### Component Structure
```
src/app/
├── components/
│   ├── GridComponents/     # Components that render on the grid
│   │   ├── Grid.tsx       # Main grid container and cell rendering logic
│   │   ├── GridCell.tsx   # Individual empty cell component
│   │   ├── Spotify.tsx    # Music player component (2x2)
│   │   └── Meteo.tsx      # Weather component (1x2)
│   ├── PaletteItems/      # Draggable items in the palette
│   │   ├── Palette.tsx    # Component palette with carousel
│   │   ├── SpotifyItem.tsx
│   │   └── MeteorologicalItem.tsx
│   └── models/
│       ├── Cell.ts        # Cell type definition
│       └── CellState.ts   # Cell state enum
├── page.tsx               # Main application component
└── layout.tsx             # Root layout
```

### State Management
- Grid state is managed in `page.tsx` using React useState
- Each cell has: `id`, `width`, `height`, `state`
- Multi-cell components mark additional cells as `Disable` state
- Component mapping uses `Record<string, React.FC<any>>` pattern

### Drag & Drop Implementation
- Uses **@dnd-kit/core** for drag-and-drop functionality
- Two main drag sources: Palette items and existing grid components
- Hover validation shows green highlights for valid placements, red for invalid
- Components can span multiple cells (width/height properties)

### Styling
- **Tailwind CSS** v4 with dark theme for automotive context
- Custom component dimensions calculated relative to base 80px unit
- Responsive design with fixed aspect ratio for automotive display
- High contrast colors for visibility in automotive environments

## Key Development Patterns

### Adding New Components
1. Create component in `GridComponents/` (accepts `row`, `col`, `cell`, `span`, `onRemove`, `onRelocate` props)
2. Create palette item in `PaletteItems/` (accepts `id`, `label`, `x`, `y` props)
3. Add to `cellComponents` mapping in `Grid.tsx`
4. Add to `componentMap` in `Palette.tsx`
5. Add component definition to `paletteItems` array in `page.tsx`

### Component Spanning
- Components specify `width` and `height` in grid cells
- Primary cell gets `Occupied` state, additional cells get `Disable` state
- Grid rendering uses `gridColumnEnd` and `gridRowEnd` CSS properties

### DnD Integration
- Use `useDraggable` hook for draggable elements
- Apply `CSS.Translate.toString()` for transforms
- Set `touchAction: "none"` for drag elements
- Use unique IDs with patterns like `cell-${row}-${col}` or `existing-${componentId}-${row}-${col}`

## Development Notes

### TypeScript Configuration
- Strict mode enabled
- Path alias `@/*` maps to `./src/*`
- Use interfaces for component props
- Export types with `export type`

### Canvas Constraints
- Fixed 1920×720px viewport for automotive display
- Grid math must maintain 7×3 structure with specified margins/gaps
- Components should be designed for this aspect ratio

### Future AI Integration
- Architecture prepared for AI-SDK integration
- Component placement logic will connect to natural language processing
- Voice interaction planned via Web Speech API or external STT
- Live API integrations planned for Music (Spotify), Maps (Mapbox/Google), Weather (OpenWeatherMap)