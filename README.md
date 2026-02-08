# React Dev Overlay

A visual debugging tool for React that highlights UI changes with animated borders and provides navigation to quickly locate modified components.

![Demo](https://via.placeholder.com/800x400?text=React+Dev+Overlay+Demo)

## Features

- **Animated Glow Borders** - Color-coded borders around changed components
- **Change Badges** - `NEW`, `MODIFIED`, `FIXED` labels
- **Navigation Panel** - Floating panel listing all changes
- **Scroll-to-Change** - Click a change to scroll directly to it
- **Beacon Arrow** - Bouncing arrow points to highlighted component
- **Before/After Diff** - Optional state comparison tooltip
- **Dev-Only** - Automatically disabled in production builds

## Installation

```bash
npm install @novalabs/react-dev-overlay
# or
yarn add @novalabs/react-dev-overlay
# or
pnpm add @novalabs/react-dev-overlay
```

## Quick Start

### 1. Wrap your app with the provider

```tsx
// main.tsx or App.tsx
import { DevProvider, DevPanel } from '@novalabs/react-dev-overlay'
import '@novalabs/react-dev-overlay/styles.css'

function App() {
  return (
    <DevProvider>
      <YourApp />
      <DevPanel />
    </DevProvider>
  )
}
```

### 2. Highlight components

```tsx
import { DevHighlight } from '@novalabs/react-dev-overlay'

function MyPage() {
  return (
    <DevHighlight
      componentName="UserProfile"
      filePath="src/components/UserProfile"
      changeType="added"
      description="New user profile card with avatar"
    >
      <UserProfile user={user} />
    </DevHighlight>
  )
}
```

### 3. Use it

1. Click the **eye icon** (bottom-right corner)
2. Enable **"Show highlights"** checkbox
3. Use **◀ ▶** arrows or click items to navigate

## API Reference

### `<DevProvider>`

Wrap your app with this provider to enable the dev overlay.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `storageKey` | `string` | `'react-dev-overlay'` | localStorage key for persisting enabled state |
| `defaultEnabled` | `boolean` | `false` | Whether to start with overlay enabled |

### `<DevHighlight>`

Wrap components to highlight them as changed.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `componentName` | `string` | *required* | Display name for the component |
| `filePath` | `string` | - | Path to source file |
| `changeType` | `'added' \| 'modified' \| 'fixed'` | `'modified'` | Type of change (affects color) |
| `description` | `string` | - | Description shown in tooltip |
| `previousState` | `object` | - | Previous state for diff view |
| `currentState` | `object` | - | Current state for diff view |
| `className` | `string` | - | Additional CSS classes |

### `<DevPanel>`

Floating control panel with change list and navigation.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `position` | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left'` | `'bottom-right'` | Position of the FAB button |
| `fabClassName` | `string` | - | Additional classes for FAB |
| `panelClassName` | `string` | - | Additional classes for panel |

### `useDevOverlay()`

Hook to access the dev overlay context.

```tsx
const {
  isEnabled,        // boolean
  setEnabled,       // (enabled: boolean) => void
  changes,          // ChangeRecord[]
  highlightedId,    // string | null
  goToNext,         // () => void
  goToPrevious,     // () => void
  goToChange,       // (id: string) => void
  clearChanges,     // () => void
  // ... more
} = useDevOverlay()
```

## Change Types

| Type | Color | Label | Use Case |
|------|-------|-------|----------|
| `added` | 🟢 Green | NEW | New components or features |
| `modified` | 🔵 Blue | MODIFIED | Updated existing components |
| `fixed` | 🟡 Yellow | FIXED | Bug fixes |

## Customization

Override CSS custom properties to customize colors:

```css
:root {
  /* Change type colors */
  --dev-overlay-added: #23a55a;
  --dev-overlay-modified: #5865F2;
  --dev-overlay-fixed: #FEE75C;

  /* UI colors */
  --dev-overlay-accent: #00e5ff;
  --dev-overlay-bg: #1a1a1a;
  --dev-overlay-text: #ffffff;
  --dev-overlay-text-muted: #888888;
}
```

## Examples

### Basic Usage

```tsx
<DevHighlight
  componentName="SearchBar"
  changeType="modified"
>
  <SearchBar />
</DevHighlight>
```

### With File Path and Description

```tsx
<DevHighlight
  componentName="PaymentForm"
  filePath="src/components/checkout/PaymentForm"
  changeType="fixed"
  description="Fixed credit card validation"
>
  <PaymentForm />
</DevHighlight>
```

### With Before/After State

```tsx
<DevHighlight
  componentName="PricingCard"
  changeType="modified"
  previousState={{ price: 99, discount: 0 }}
  currentState={{ price: 99, discount: 0.15 }}
>
  <PricingCard />
</DevHighlight>
```

## Production Safety

The overlay is automatically disabled in production:

- `DevProvider` renders only children (no context overhead)
- `DevHighlight` renders only children (no wrapper div)
- `DevPanel` renders nothing
- All dev code is tree-shaken

## Requirements

- React 18+
- framer-motion 10+

## License

MIT

---

Created by [NovaLabs](https://github.com/NovaLabsHQ)
