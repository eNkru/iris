# Component Development Guidelines

This document covers component development patterns including Server vs Client components, semantic HTML, and UI best practices.

## Server vs Client Components

### Default to Server Components

Next.js App Router defaults to Server Components. Use them for:

- Data fetching
- Accessing backend resources directly
- Keeping sensitive data on the server
- Reducing client-side JavaScript

```typescript
// app/(app)/dashboard/page.tsx (Server Component)
import { DashboardStats } from '@/modules/dashboard/components';

export default async function DashboardPage() {
  // Can fetch data directly
  const stats = await fetchDashboardStats();

  return (
    <main>
      <h1>Dashboard</h1>
      <DashboardStats data={stats} />
    </main>
  );
}
```

### When to Use Client Components

Add `'use client'` directive only when you need:

- Event handlers (onClick, onChange, etc.)
- useState, useEffect, or other React hooks
- Browser-only APIs (localStorage, window)
- Class components with lifecycle methods

```typescript
'use client';

import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

### Composition Pattern

Keep Server Components at the top, push Client Components down:

```typescript
// Server Component (page.tsx)
import { ProductList } from './ProductList';
import { FilterSidebar } from './FilterSidebar'; // Client

export default async function ProductsPage() {
  const products = await fetchProducts();

  return (
    <div className="flex">
      <FilterSidebar /> {/* Client component for interactivity */}
      <ProductList products={products} /> {/* Can be server or client */}
    </div>
  );
}
```

### Passing Server Data to Client Components

```typescript
// Server Component
export default async function Page() {
  const initialData = await fetchData();

  return <InteractiveWidget initialData={initialData} />;
}

// Client Component
'use client';

export function InteractiveWidget({ initialData }: { initialData: Data }) {
  const [data, setData] = useState(initialData);
  // Interactive logic...
}
```

## Semantic HTML

### Use Proper Elements

```typescript
// Bad: div for everything
<div onClick={handleClick}>Click me</div>
<div>
  <div>Item 1</div>
  <div>Item 2</div>
</div>

// Good: semantic elements
<button onClick={handleClick}>Click me</button>
<ul>
  <li>Item 1</li>
  <li>Item 2</li>
</ul>
```

### Button vs Div

Always use `<button>` for clickable actions:

```typescript
// Bad: Non-semantic, no keyboard support, no accessibility
<div
  className="cursor-pointer"
  onClick={handleClick}
>
  Save
</div>

// Good: Semantic, keyboard accessible, proper focus
<button
  type="button"
  onClick={handleClick}
  className="..."
>
  Save
</button>
```

### Form Elements

```typescript
// Bad: Missing labels, wrong elements
<div>
  <span>Email</span>
  <input type="text" />
</div>

// Good: Proper form structure
<div>
  <label htmlFor="email">Email</label>
  <input
    id="email"
    type="email"
    aria-describedby="email-error"
  />
  {error && <p id="email-error" role="alert">{error}</p>}
</div>
```

### Navigation

```typescript
// Bad
<div onClick={() => router.push('/about')}>About</div>

// Good
<Link href="/about">About</Link>

// For programmatic navigation with button appearance
<Link href="/about" className="btn btn-primary">
  About
</Link>
```

## Next.js Image Component

### Always Use next/image

```typescript
// Bad: Raw img tag
<img src="/hero.jpg" alt="Hero" />

// Good: Optimized Image component
import Image from 'next/image';

<Image
  src="/hero.jpg"
  alt="Hero image"
  width={1200}
  height={600}
  priority // For above-the-fold images
/>
```

### Responsive Images

```typescript
// Fill container
<div className="relative h-64 w-full">
  <Image
    src="/banner.jpg"
    alt="Banner"
    fill
    className="object-cover"
    sizes="(max-width: 768px) 100vw, 50vw"
  />
</div>
```

### Remote Images

Configure domains in `next.config.js`:

```javascript
// next.config.js
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.example.com',
      },
    ],
  },
};
```

## Command Palette (cmdk)

### Basic Implementation

```typescript
'use client';

import { Command } from 'cmdk';
import { useState, useEffect } from 'react';

export function CommandPalette() {
  const [open, setOpen] = useState(false);

  // Toggle with keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Global Command Menu"
    >
      <Command.Input placeholder="Type a command or search..." />
      <Command.List>
        <Command.Empty>No results found.</Command.Empty>

        <Command.Group heading="Navigation">
          <Command.Item onSelect={() => router.push('/dashboard')}>
            Go to Dashboard
          </Command.Item>
          <Command.Item onSelect={() => router.push('/settings')}>
            Go to Settings
          </Command.Item>
        </Command.Group>

        <Command.Group heading="Actions">
          <Command.Item onSelect={handleNewOrder}>
            Create New Order
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
```

### With Search Results

```typescript
export function SearchCommandPalette() {
  const [search, setSearch] = useState('');
  const { data: results, isLoading } = useSearch(search);

  return (
    <Command.Dialog open={open} onOpenChange={setOpen}>
      <Command.Input
        value={search}
        onValueChange={setSearch}
        placeholder="Search..."
      />
      <Command.List>
        {isLoading && <Command.Loading>Searching...</Command.Loading>}

        <Command.Empty>No results found.</Command.Empty>

        {results?.map((item) => (
          <Command.Item
            key={item.id}
            value={item.title}
            onSelect={() => handleSelect(item)}
          >
            {item.title}
          </Command.Item>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
```

## Iris Editorial UI Tokens

Shared web primitives in `apps/web/src/components/ui.tsx` consume the semantic
CSS variables declared in `apps/web/src/index.css`. Keep page surfaces on warm
ivory/oat, primary actions ink-filled, and use hairline borders instead of
shadows. Use `font-serif` for reading-oriented copy and prices, `font-mono`
uppercase for metadata, and keep the brand mark on `currentColor` so it follows
the active ink/ivory theme. `apps/web/public/fonts/` provides the bundled Inter,
Source Serif 4, and JetBrains Mono variable WOFF2 faces for consistent typography
across deployment platforms. Keep their SIL OFL notices and do not add remote
font requests.

When restyling lists or settings sections, prefer ruled rows (`border-t`,
`divide-y`) over nested cards. Keep image thumbnails at 4px radius, cards at or
below 16px, and mobile controls at least 44px high. Preserve semantic roles,
labels, keyboard focus styles, and existing translated strings.

## Styling with Tailwind

### Component Styling Pattern

```typescript
// Use className for styling
export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card p-4 shadow-sm',
        className
      )}
    >
      {children}
    </div>
  );
}
```

### Conditional Styles

```typescript
import { cn } from '@/lib/utils';

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium',
        // Variants
        {
          'bg-primary text-primary-foreground': variant === 'primary',
          'bg-secondary text-secondary-foreground': variant === 'secondary',
          'border bg-transparent': variant === 'outline',
        },
        // Sizes
        {
          'h-8 px-3 text-sm': size === 'sm',
          'h-10 px-4': size === 'md',
          'h-12 px-6 text-lg': size === 'lg',
        },
        className
      )}
      {...props}
    />
  );
}
```

### Responsive Design

```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {items.map((item) => (
    <Card key={item.id}>{item.content}</Card>
  ))}
</div>
```

## Accessibility

### Focus Management

```typescript
export function Modal({ open, onClose, children }: ModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        {children}
        <button ref={closeButtonRef} onClick={onClose}>
          Close
        </button>
      </DialogContent>
    </Dialog>
  );
}
```

### ARIA Labels

```typescript
<button
  aria-label="Close dialog"
  aria-expanded={isOpen}
  aria-controls="dropdown-menu"
>
  <CloseIcon />
</button>

<div
  id="dropdown-menu"
  role="menu"
  aria-hidden={!isOpen}
>
  {/* Menu items */}
</div>
```

## Transient "Saved." Feedback

Never render success text from a mutation's `isSuccess` — it stays `true` indefinitely after the first save, so "Saved." lingers forever (found in the 2026-08-05 UI review).

**Pattern**: timestamp + timeout, cleared on the next field edit:

```ts
const [savedAt, setSavedAt] = useState<number | null>(null);

useEffect(() => {
  if (savedAt === null) return;
  const timer = setTimeout(() => setSavedAt(null), 3000);
  return () => clearTimeout(timer);
}, [savedAt]);

// onSubmit success: setSavedAt(Date.now())
// every field onChange: setSavedAt(null)  ← resets on next edit
// render: {savedAt !== null ? <p className="text-sm text-emerald-700">Saved.</p> : null}
```

Apply to all save forms (product edit, user settings, admin settings). Each field's `onChange` must call `setSavedAt(null)` — not just the first field.

## Relative Time + Full Timestamp Tooltip

When showing "last checked" style freshness, render a relative value from `formatRelativeTime` (in `components/ui.tsx`: "just now", "5m ago", "3h ago", "2d ago", then `toLocaleDateString`) and expose the full timestamp via `title`:

```tsx
<span title={formatDateTime(date)}>{formatRelativeTime(date)}</span>
```

Relative times are client-side only — keep them inside `AuthGate`-gated (client-resolved) pages to avoid SSR/hydration mismatch.

## Price Chart (hand-rolled SVG, change-point data)

`price_readings` is a **change-point** series: a row is inserted only when the
price changes (R9), so long stable periods have no rows at all. Never treat
"no rows in the selected range" as "no data":

- **Seed the window.** Keep the last reading *before* the range cutoff and
  carry it forward, so a product whose price has not moved for months renders a
  flat line instead of the empty state. Without this, the oldest and most
  stable products are exactly the ones that look empty.
- **Never trim the newest rows.** When applying a `limit` to history, order
  newest-first and reverse afterwards (`products.get`). An ascending
  `orderBy(asc) … limit(n)` silently drops every recent change.
- **Legacy rows**: a product with a `currentPrice` but zero readings is one
  that never changed price since tracking began — render a flat line seeded at
  `createdAt` (`fallbackPrice` / `fallbackCheckedAt`), not "no history".
- **Reference lines** (all-time low, next alert price, "now") must be readable
  without hovering and carry their values in the SVG `aria-label`.
- **The all-time low is a point, not a threshold.** Only the alert price stays a
  dashed line across the plot (it is a level the user configured, usually ahead
  of the series). The low is marked where the price reached it — a ring plus an
  in-place `all-time low $82.00 · Nov 5` label — and is **excluded from the
  Y-domain**. Otherwise a low from outside the selected range stretches the axis
  down to a price that is not plotted: a flat 100 line glued to the top border
  over a huge empty fill.
- **Every low state has a home.** Low inside the window → ring + label at the
  drop (label right-aligned near the right edge, left-aligned near the start, so
  it cannot run into the "now" label). Low older than the window → a `▼` tag on
  the plot's bottom edge (the axis does not cover that price at all). Either
  way a summary line under the chart states `now · all-time low · date · n%
  above the low` — the one place the answer survives every range.
- **Don't double-mark the low.** When the current price *is* the low, the "now"
  dot and label would land on the low marker; the low marker then stands in for
  both, and the summary reads "at the all-time low".
- **Percent, not raw dy.** Round to whole percent at ≥10% and to one decimal
  below, so a 0.4% gap does not print "at the all-time low".
- **Guard the Y-domain against micro-moves.** A floor of ~4% of the price level
  stops a 0.4% wobble (99.6 → 100) from being drawn as a full-height cliff, and
  also replaces the old `±0.5` flat-series hack. Padding is asymmetric (6%
  below, 12% above) so a price sitting at a new high is not glued to the top
  border, where the "now" label had no room.

## Best Practices

1. **Server First**: Default to Server Components
2. **Semantic HTML**: Use the right element for the job
3. **Optimize Images**: Always use next/image
4. **Accessibility**: Include ARIA labels and keyboard support
5. **Type Props**: Define TypeScript interfaces for all props
6. **Composition**: Break large components into smaller pieces
7. **Visible feedback**: Every mutation should show pending, success (transient), and error states — never silent failures.

## Anti-Patterns

- Using `div` for buttons and links
- Using `img` instead of `next/image`
- Adding `'use client'` at the top of every file
- Inline styles instead of Tailwind classes
- Missing accessibility attributes
- Components with too many responsibilities
