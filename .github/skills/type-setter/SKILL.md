---
name: type-setter
api_url: http://localhost:3001/api/expenses
description: >
  Automatically syncs TypeScript types with the live backend data model from
  {{ api_url }}. Use this skill whenever the backend
  expense API changes its response shape and the frontend TypeScript types need
  to be updated to match. Keywords: TypeScript types, API sync, expense model,
  type update, interface mismatch, backend schema change.
---

## Purpose

When the backend at `{{ api_url }}` returns a new or updated
data model, this skill updates all affected TypeScript types in the frontend
codebase so they stay in sync with the API response.

---

## Step-by-step Instructions

### 1. Fetch the live API response

Make a GET request to `{{ api_url }}` and inspect the shape
of a single item in the returned array. For example:

```json
{
  "id": "1",
  "title": "Lunch at Restaurant",
  "amount": 25.5,
  "date": "Dec 3, 2024",
  "category": "food"
}
```

Derive the TypeScript type from every field present in the response:

- Identify each field name and its JSON value type (`string`, `number`, `boolean`, object, array).
- If a field appears on some items but not others, mark it optional (`?`).
- If a string field has a fixed set of values across all items, use a union type (e.g., `"food" | "gas"`). Otherwise use `string`.

### 2. Locate all TypeScript types that model the API response

Search the codebase for every interface, type alias, or inline type annotation
that represents a single expense object or references its fields. The key
locations in this project are:

| File                        | Symbol                      | What it models                                                                        |
| --------------------------- | --------------------------- | ------------------------------------------------------------------------------------- |
| `app/page.tsx`              | `Expense` interface         | The full expense object stored in state and fetched from the API                      |
| `components/ExpenseRow.tsx` | `ExpenseRowProps` interface | Props derived from an expense; mirrors the expense fields passed to the row component |

Also check for any other files that import or reference these types.

### 3. Update the TypeScript types

For each located type:

1. **Add** any new fields returned by the API that are missing from the type.
2. **Remove** any fields that are no longer present in the API response (after confirming they are not used elsewhere).
3. **Change** the type of any field whose runtime type now differs from the declared TypeScript type.
4. **Update union types** if the set of allowed string values for a field like `category` has changed, update the union to match what the API actually returns.
5. Preserve fields that exist only on the frontend (e.g., UI-only optional flags) unless the API explicitly conflicts with them.

Apply the same change to **every** type that mirrors the expense model to keep
all types consistent.

### 4. Propagate changes to usages

After updating the interfaces, scan all files that use the changed types:

- If a new required field was added, update every place where an expense object
  is constructed (e.g., mock data in `app/page.tsx`, POST body in
  `components/AddExpenseForm.tsx`) and add the missing field.
- If a field was removed, remove it from all object literals and destructuring
  patterns that reference it.
- If a field's type changed, update all expressions that read or write that
  field so they remain type-correct.

### 5. Validate

After making changes, run:

```bash
npx tsc --noEmit
```

from the workspace root to confirm there are no remaining type errors. Fix any
errors reported before finishing.

---

## Example

**Scenario**: the API adds a new `note?: string` field and a new category value
`"utilities"`.

**Before**:

```ts
// app/page.tsx
interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: "food" | "gas" | "shopping" | "entertainment";
}
```

**After**:

```ts
// app/page.tsx
interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: "food" | "gas" | "shopping" | "entertainment" | "utilities";
  note?: string;
}
```

Apply the same `category` union update to `ExpenseRowProps` in
`components/ExpenseRow.tsx`, and add a config entry for `"utilities"` in the
`categoryConfig` map in that same file.
