#!/bin/bash

# Script to fix PrimeNG 16 LazyLoadEvent compatibility issues
# This script updates imports and type definitions for TableLazyLoadEvent

echo "Fixing PrimeNG 16 LazyLoadEvent compatibility issues..."

# Find all TypeScript files that import LazyLoadEvent from primeng/api
FILES=$(find src -name "*.ts" -print0 | xargs -0 grep -l "LazyLoadEvent.*primeng/api")

# Counter for tracking progress
count=0
total=$(echo "$FILES" | wc -l)

for file in $FILES; do
    count=$((count + 1))
    echo "Processing file $count/$total: $file"
    
    # Create backup
    cp "$file" "$file.bak"
    
    # Replace imports:
    # 1. Simple case: import { LazyLoadEvent } from 'primeng/api';
    sed -i "s/import { LazyLoadEvent } from 'primeng\/api';/import { TableLazyLoadEvent } from 'primeng\/table';/g" "$file"
    
    # 2. Multiple imports with LazyLoadEvent: import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
    sed -i "s/import { \([^}]*\)LazyLoadEvent\([^}]*\) } from 'primeng\/api';/import { \1\2 } from 'primeng\/api';\nimport { TableLazyLoadEvent } from 'primeng\/table';/g" "$file"
    
    # 3. LazyLoadEvent with other imports: import { LazyLoadEvent, ConfirmationService } from 'primeng/api';
    sed -i "s/import { LazyLoadEvent, \([^}]*\) } from 'primeng\/api';/import { \1 } from 'primeng\/api';\nimport { TableLazyLoadEvent } from 'primeng\/table';/g" "$file"
    
    # Replace type references
    sed -i "s/LazyLoadEvent/TableLazyLoadEvent/g" "$file"
    
    # Clean up any duplicate imports
    awk '!seen[$0]++' "$file" > "$file.tmp" && mv "$file.tmp" "$file"
done

echo "Fixed $total files"
echo "Testing build..."