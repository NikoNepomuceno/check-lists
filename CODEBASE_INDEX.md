# Codebase Index

## Overview
- App name: Draftly
- Stack: React 19 + TypeScript + Vite + Tailwind CSS v4 + Base UI primitives
- Main behavior: local-first note and checklist management persisted to browser localStorage

## Runtime Entry Points
- `index.html`: Hosts `#root` and loads `/src/main.tsx`.
- `src/main.tsx`: React bootstrap (`createRoot`) and app mount.
- `src/App.tsx`: Main application shell, state, filtering, CRUD logic, and UI composition.

## Data Model
- `src/types.ts`
  - `ItemType`: `'note' | 'checklist'`
  - `ChecklistItem`: task row with `id`, `text`, `completed`
  - `Note`: note item with `content`, timestamps, optional `color`
  - `Checklist`: checklist item with `items`, timestamps, optional `color`
  - `AppItem`: union of `Note | Checklist`

## Core App Logic (`src/App.tsx`)
- Local persistence:
  - Reads from `localStorage['draftly_items']` on initial load.
  - Writes `items` back to localStorage in a `useEffect`.
- Primary state:
  - Content: `items`
  - UI control: `searchQuery`, `activeTab`, `viewMode`, `isDialogOpen`
  - Edit/Create form state: `newItemType`, `newItemTitle`, `newItemContent`, `newItemChecklist`, `newItemColor`, `editingItem`
- Derived data:
  - `filteredItems` (`useMemo`) filters by search + tab and sorts by `updatedAt` desc.
- Mutations/handlers:
  - `handleCreateItem`, `handleEditItem`, `handleSaveItem`, `handleDeleteItem`
  - `toggleChecklistItem`, `addChecklistItem`, `updateChecklistItemText`, `removeChecklistItem`

## UI Component Inventory (`components/ui`)
- `badge.tsx`: `Badge`, `badgeVariants`
- `button.tsx`: `Button`, `buttonVariants`
- `card.tsx`: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`
- `checkbox.tsx`: `Checkbox`
- `dialog.tsx`: `Dialog` family (`DialogContent`, `DialogHeader`, `DialogFooter`, etc.)
- `dropdown-menu.tsx`: `DropdownMenu` family (items, submenus, radio/checkbox options, separators)
- `input.tsx`: `Input`
- `scroll-area.tsx`: `ScrollArea`, `ScrollBar`
- `separator.tsx`: `Separator`
- `tabs.tsx`: `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `tabsListVariants`
- `textarea.tsx`: `Textarea`

All UI primitives are wrappers around `@base-ui/react` components, styled with utility classes and class-variance-authority variants.

## Styling and Design Tokens
- `src/index.css`
  - Tailwind import and theme tokens (`--color-*`, `--font-*`, radii)
  - Root semantic color variables used by component classes
  - Base layer defaults for body, typography, and shared border/ring behavior

## Utilities
- `lib/utils.ts`
  - `cn(...inputs)`: merges class strings via `clsx` + `tailwind-merge`

## Tooling and Build Configuration
- `package.json`
  - Scripts: `dev`, `build`, `preview`, `clean`, `lint`
  - Core deps include React, Vite, Tailwind, Base UI, lucide-react, motion
- `vite.config.ts`
  - Plugins: React + Tailwind
  - Alias: `@ -> project root`
  - Injects `process.env.GEMINI_API_KEY` from env
  - HMR toggle via `DISABLE_HMR`
- `tsconfig.json`
  - `moduleResolution: bundler`, `jsx: react-jsx`, path alias `@/* -> ./*`, `noEmit: true`
- `components.json`
  - shadcn/ui config, alias mappings, CSS entry (`src/index.css`)

## Metadata
- `metadata.json`
  - Name: Draftly
  - App purpose: note-taking and checklist tracking

## Architectural Notes
- Single-page app with most domain and presentation logic centralized in `src/App.tsx`.
- No backend data layer in current code; persistence is browser-local only.
- Domain model is intentionally small and can be extended by adding item subtypes to `AppItem`.
