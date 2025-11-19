# Status Badge Component (app-status-badge)

Centralized renderer for all status-like fields across the app. Designed for use inside the reusable data table and anywhere else you display statuses.

- Consistent colors and icons for positive/negative/pending/neutral states
- Robust value handling (boolean, numeric, string + synonyms)
- Lightweight, no CSS overrides; uses PrimeNG `p-tag`
- Configurable per-column overrides when needed

---

## Install & Availability

- Component path: `src/app/shared/components/status-badge/`
- Exported by: `SharedModule`
- PrimeNG dependency: `TagModule` (already available via `UIComponentModule`)

---

## Usage in Reusable Data Table

```ts
// In column config
{
  field: 'transactionStatus',
  header: 'Status',
  dataType: 'status',
}
```

With custom mapping override:

```ts
{
  field: 'kycStatus',
  header: 'KYC Status',
  dataType: 'status',
  statusConfig: {
    map: {
      // Keys are normalized to lowercased, no spaces/underscores by default
      kycapproved: { label: 'Approved', severity: 'success', icon: 'pi pi-check-circle' },
      kycsubmitted: { label: 'Submitted', severity: 'warn', icon: 'pi pi-clock' },
      kycrejected: { label: 'Rejected', severity: 'danger', icon: 'pi pi-times-circle' },
      kycreverted:  { label: 'Reverted', severity: 'warn', icon: 'pi pi-exclamation-circle' },
      kycnotsubmitted: { label: 'Not Submitted', severity: 'secondary', icon: 'pi pi-info-circle' },
    },
  },
}
```

Boolean status with custom labels:

```ts
{
  field: 'isActive',
  header: 'Active',
  dataType: 'status',
  statusConfig: {
    trueLabel: 'Active',
    falseLabel: 'Inactive',
  },
}
```

---

## Direct Usage (outside table)

```html
<app-status-badge [value]="user.isActive" [rounded]="true"></app-status-badge>
```

---

## Default Mapping (No Config Needed)

The component intelligently maps common values to severities and icons:

- Success (severity `success`, icon `pi pi-check-circle`):
  - `active`, `approved`, `success`, `completed`, `verified`, `enabled`, `ok`, `settled`
- Warning/Pending (severity `warn`, icon `pi pi-clock` or `pi pi-exclamation-circle`):
  - `pending`, `processing`, `in_progress`, `submitted`, `review`, `reverted`, `awaiting`, `queued`, `initiated`, `hold`, `partial`, `retry`
- Danger/Negative (severity `danger`, icon `pi pi-times-circle` or `pi pi-ban`):
  - `inactive`, `rejected`, `failed`, `declined`, `blocked`, `suspended`, `cancelled/canceled`, `void`, `expired`, `error`, `bounced`
- Neutral/Info (severity `secondary`, icon `pi pi-info-circle`):
  - `draft`, `unknown`, `na/n-a/n\a`, `not_available`, `not_submitted`

Boolean and numeric are also handled:

- `true` / `1` → Active (success)
- `false` / `0` → Inactive (danger)

Normalization rules:

- Case-insensitive
- Removes spaces, hyphens and underscores before matching

---

## Column Config API (statusConfig)

```ts
statusConfig?: {
  trueLabel?: string;        // For boolean true
  falseLabel?: string;       // For boolean false
  caseSensitive?: boolean;   // Default false; when false, keys are normalized
  defaultSeverity?: 'success'|'info'|'warn'|'danger'|'secondary'|'contrast'|'primary'|'help';
  defaultIcon?: string;      // E.g. 'pi pi-info-circle'
  defaultLabel?: string;     // Fallback label when unknown
  map?: Record<string|number|boolean, {
    label?: string;
    severity?: 'success'|'info'|'warn'|'danger'|'secondary'|'contrast'|'primary'|'help';
    icon?: string;
  }>;
}
```

---

## Project-wide Status Fields (Examples)

From repository scan, common status fields include:

- Booleans: `isActive`, `status`
- Transactions: `transactionStatus` (Success, Failed, Pending, Processing, Completed, Cancelled)
- KYC: `KYC_APPROVED`, `KYC_SUBMITTED`, `KYC_REJECTED`, `KYC_REVERTED`, `KYC_NOT_SUBMITTED`
- Maker/Checker flows: `PENDING`, `APPROVED`, `REJECTED`, `REVERTED`

These are all covered by the default mapping; use `statusConfig.map` for any exceptions.

---

## Best UX Practices

- Use concise labels (Approved, Rejected, Pending, Active, Inactive)
- Prefer rounded badges for compact rows
- Keep icons consistent with severity color
- Use `warn` for pending/processing states (visible but not alarming)
- Use `secondary` for truly neutral states (Draft/Unknown)

---

## Migration Tips

- Replace ad-hoc text like `{{ isActive ? 'Active' : 'Inactive' }}` with `dataType: 'status'`
- For legacy custom CSS badges, migrate to `p-tag` via this component
- Add `statusConfig` only when default mapping doesn't fit your domain terms

---

## Example: Reusable Data Table Column

```ts
columns: [
  { field: 'name', header: 'Name' },
  { field: 'isActive', header: 'Active', dataType: 'status' },
  {
    field: 'transactionStatus',
    header: 'Status',
    dataType: 'status',
    statusConfig: {
      map: {
        processing: { label: 'Processing', severity: 'warn', icon: 'pi pi-history' },
      },
    },
  },
];
```
