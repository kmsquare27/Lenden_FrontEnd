#!/bin/bash

# Files that need TableLazyLoadEvent import added manually
files=(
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

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "Checking and adding import to: $file"
    
    # Check if the import already exists
    if ! grep -q "import.*TableLazyLoadEvent.*from.*primeng/table" "$file"; then
      # Find the first line and add import after the last import
      awk '
      BEGIN { added = 0 }
      /^import.*from/ { 
        last_import = NR 
      }
      {
        if (NR == last_import + 1 && added == 0 && !/^import/) {
          print "import { TableLazyLoadEvent } from '\''primeng/table'\'';"
          added = 1
        }
        print
      }
      END {
        if (added == 0) {
          print "import { TableLazyLoadEvent } from '\''primeng/table'\'';" >> "'$file'"
        }
      }
      ' "$file" > "$file.tmp" && mv "$file.tmp" "$file"
    else
      echo "  Import already exists in $file"
    fi
  else
    echo "  File not found: $file"
  fi
done

echo "Finished adding imports"