# SPEC.md — Divisor de Cuentas

## Overview

A single-page web app for splitting restaurant bills among a group of people. Users add items from the bill, assign each unit of each item to a specific person, set a tip percentage, and get an exact per-person total. No backend, no accounts — all state is in-memory per session.

**App name (UI):** "Divisor de Cuentas"
**UI language:** Spanish
**Code language:** English (class names, variables, interfaces)

---

## Tech Stack

| Layer        | Technology                        |
| ------------ | --------------------------------- |
| Framework    | Angular 21, standalone components |
| Language     | TypeScript                        |
| State        | Angular Signals (no NgRx/store)   |
| Styling      | Tailwind CSS v4, custom `@theme`  |
| Forms        | Angular Reactive Forms            |
| Icons        | Material Symbols (Outlined)       |
| Build        | Angular CLI + Vite                |
| Tests        | Vitest via Angular CLI            |
| Package mgr  | npm                               |

No backend. No routing beyond a single `''` → `HomeComponent` route.

---

## Architecture

### State (`BillService`)

Single root-level service at `src/app/services/bill-service.ts`. All state lives here as signals.

```
items: WritableSignal<BillItem[]>
people: WritableSignal<Person[]>
tipPercentage: signal(0)
isAddingItem: signal(false)          // async guard while addItem runs

personTotals: computed<PersonTotal[]> // subtotal + tip + total per person
grandTotal: computed<number>          // sum of all personTotals.total
```

#### Core mechanic: payers array

Each `BillItem.payers` is an array with exactly `quantity` slots. Each slot holds a `personId (number)` or `null` (unassigned). The payer array drives all cost calculations — a person is charged `item.price` for every slot that holds their ID.

**Example:** item `Pizza ($12, qty=2)`, payers `[1, 2]` → Person 1 pays $12, Person 2 pays $12 (total $24).

#### People

- Auto-created with sequential `id` (1-based) and default name `Persona N`.
- `personColors` array (10 colors) maps to people via `(person.id - 1) % personColors.length`.
- Removing people nullifies their payer slots in all items.
- App starts with 2 people on load and after reset.

### Component Tree

```
App                        src/app/app.ts
└── HomeComponent          src/app/pages/home/
    ├── BillDetails        src/app/components/bill-details/
    │   ├── AddItemForm    src/app/components/add-item-form/
    │   └── BillItem       src/app/components/bill-item/       (×N)
    └── (right column)
        ├── PeoplePanel    src/app/components/people-panel/
        ├── TipPanel       src/app/components/tip-panel/
        ├── SummaryPanel   src/app/components/summary-panel/
        └── Reset button
```

### Interfaces

```typescript
// src/app/interfaces/bill.ts
BillItem { id, name, category, price, quantity, emoji, payers: (number|null)[] }

// src/app/interfaces/user.ts
Person      { id, name }
PersonTotal { person, subtotal, tip, total }
```

---

## Functional Requirements

### FR-1: Add Item

- Form fields: name (text, letters only + spaces), quantity (int ≥ 1, default 1), price (number ≥ 0).
- Validation on submit; all fields marked touched if invalid.
- If an item with the same `name` (case-insensitive) and `price` already exists, increase its quantity and extend its `payers` array instead of creating a duplicate.
- Form resets to defaults after successful add (name: `''`, quantity: `1`, price: `null`).
- Emoji is hardcoded to `🍔` (emoji auto-detection was planned via `getEmojiForProduct` — **status: TBD**).

### FR-2: Remove Item

- Each `BillItem` card has an "Eliminar" button → `billService.removeItem(item.id)`.

### FR-3: Assign Payers

- Each item card shows a colored circle per person.
- Clicking a circle assigns that person to the next available `null` slot in `payers`.
- Clicking an already-assigned person removes them (sets their slot back to `null`).
- When all payer slots are filled, unassigned people's circles go `opacity-40 cursor-not-allowed` — clicks are disabled.
- Per-unit cost `($X.XX c/u)` shows when `quantity > 1` and multiple payers are assigned.

### FR-4: Manage People

- Slider: 1–10 people (hard cap). Adjusting adds or removes people.
- Each person has an inline editable name input.
- Removing people nullifies their payer slots across all items.

### FR-5: Tip

- Three preset buttons: 10%, 15%, 20%.
- Pencil icon toggles a custom number input (0–100).
- Selecting a preset closes the custom input.
- Tip is applied proportionally: each person's tip = their subtotal × tip rate.

### FR-6: Summary

- Per-person row: colored circle, name, total (bold), tip breakdown if tip > 0.
- Grand total at the bottom.

### FR-7: Reset

- "Reiniciar Calculadora" button → `billService.resetCalculator()`.
- Clears all items, resets tip to 0%, resets people to 2 defaults.

### FR-8: Dark Mode

- Toggled by `App` component, stored in `localStorage`, with system preference as fallback.
- `.dark` class on `<html>`; all components support both modes.

---

## Non-Functional Requirements

- **No backend** — fully client-side.
- **No persistence** across page refreshes (in-memory only). _(TBD — see open questions)_
- **Responsive** — single-column on mobile, 12-col grid on `lg` (7/5 split).
- **Currency** — displayed as `$` with two decimal places. Currency type is **TBD**.
- **People limit** — max 10 via slider. _(TBD — whether this is a hard product decision)_

---

## Styling Conventions

- Tailwind CSS v4 with `@theme` block in `src/styles.css`.
- Dark mode: class strategy (`.dark` on `<html>`).
- Custom variant: `@custom-variant dark (&:where(.dark, .dark *))`.
- Brand color: `--color-primary: #ec6d13` (orange), used for active states, totals, icons.
- Custom tokens: `--color-surface-light/dark`, `--color-border-light/dark`.
- Card pattern: `bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-light dark:border-border-dark p-5`.

---

## Open Questions

| # | Question                                                                                 | Impact                                |
| - | ---------------------------------------------------------------------------------------- | ------------------------------------- |
| 1 | What currency? Fixed symbol or configurable?                                             | Display format, possibly locale       |
| 2 | Is the emoji auto-detection feature (`getEmojiForProduct`) still planned? Via which API? | `AddItemForm` + `BillService.addItem` |
| 3 | Should bill state persist across page refreshes (localStorage)?                          | `BillService` initialization          |
| 4 | Is 10 people the hard product max, or a placeholder?                                     | Slider + `personColors` array size    |
| 5 | Deployment target? (local dev tool vs. hosted public app)                                | Build config, environment setup       |
