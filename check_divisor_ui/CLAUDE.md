# CLAUDE.md

> For full product context — functional requirements, architecture details, open questions, and styling conventions — see [SPEC.md](./SPEC.md).

## Commands

```bash
npm start     # dev server → http://localhost:4200
npm run build # production build → dist/
npm test      # run tests with Vitest
```

Generate Angular artifacts:
```bash
ng generate component components/my-component
ng generate service services/my-service
```

## Architecture

Angular 21 standalone components, signal-based state. No NgModule anywhere.

**State** lives in `BillService` (`src/app/services/bill-service.ts`), `providedIn: 'root'`:
- `items: WritableSignal<BillItem[]>` — each item has `id, name, category, price, quantity, emoji, payers: (number|null)[]`
- `people: WritableSignal<Person[]>` — auto-created with sequential `id` + `name`
- `tipPercentage: signal(0)`
- `isAddingItem: signal(false)`
- `personTotals` / `grandTotal` — `computed` signals (subtotal + tip per person)

**Core mechanic:** `payers` has one slot per unit of `quantity`. Each slot is a `personId` or `null`. `togglePayer(itemIndex, unitIndex, personId)` assigns/unassigns a person to a specific unit.

**Key service methods:** `addItem`, `removeItem`, `togglePayer`, `updatePeopleCount`, `updatePersonName`, `setTip`, `resetCalculator`.

**Component tree:**
```
App                    — dark mode toggle (localStorage + system preference)
└── HomeComponent      — 12-col grid layout
    ├── BillDetails    — left col: item list + AddItemForm
    │   ├── AddItemForm  (reactive form → billService.addItem)
    │   └── BillItem     (one per item, renders payer slots)
    └── right col:
        ├── PeoplePanel   — manage people count + names
        ├── TipPanel      — set tip percentage
        ├── SummaryPanel  — per-person totals + grand total
        └── Reset button  → billService.resetCalculator()
```

**Interfaces:** `src/app/interfaces/bill.ts` (`BillItem`), `src/app/interfaces/user.ts` (`Person`, `PersonTotal`).

**Routing:** single route `''` → `HomeComponent`.

## Styling

Tailwind CSS v4. Dark mode via `.dark` class on `<html>` (class strategy). Custom variant:
```css
@custom-variant dark (&:where(.dark, .dark *));
```
Primary brand color: `--color-primary: #ec6d13` (orange). Custom theme tokens in `src/styles.css`.

UI language: Spanish (`Persona`, `Reiniciar Calculadora`, etc.).

## Prettier

`package.json`: `printWidth: 100`, `singleQuote: true`, Angular HTML parser for `.html` files.
