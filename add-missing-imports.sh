#!/bin/bash

# Add missing TableLazyLoadEvent imports to files that use it but don't import it

files_missing_import=(
  "src/app/admin/cbs-report/trail-balance/trail-balance-form/trail-balance-form.component.ts"
  "src/app/admin/customer-care-managment/customer-care-reset-pin-change-history/customer-care-reset-pin-change-history.component.ts"
  "src/app/admin/merchant-bulk-registration/bulk-registration-pending-action/bulk-registration-pending-action.component.ts"
  "src/app/admin/merchant-bulk-registration/bulk-registration/bulk-registration.component.ts"
  "src/app/admin/merchant-registration/merchant-registration-list/merchant-registration-list.component.ts"
  "src/app/admin/merchant-transaction/merchant-transaction-monitor/merchant-transaction-monitor-list/merchant-transaction-monitor-list.component.ts"
  "src/app/admin/notification-template/sms-history/sms-history.component.ts"
  "src/app/admin/password/password-policy-list/password-policy-list.component.ts"
  "src/app/admin/password/restricted-password-list/restricted-password-list.component.ts"
  "src/app/admin/report/mobile-recharge-transaction-history-list/mobile-recharge-transaction-history-list.component.ts"
  "src/app/admin/transaction-feature-mapping/transaction-feature-mapping-list/transaction-feature-mapping-list.component.ts"
  "src/app/admin/transaction/commision-config/commission-config-list/commission-config-list.component.ts"
  "src/app/admin/transaction/transaction-monitor/transaction-list/transaction-list.component.ts"
)

for file in "${files_missing_import[@]}"; do
  if [ -f "$file" ]; then
    echo "Adding TableLazyLoadEvent import to: $file"
    
    # Check if import already exists
    if ! grep -q "TableLazyLoadEvent" "$file"; then
      # Add the import after other imports (after the last import line)
      sed -i '/^import.*from.*['\''"].*;$/a import { TableLazyLoadEvent } from '\''primeng/table'\'';' "$file"
    fi
  fi
done

echo "Finished adding missing imports"