#!/bin/bash

# Enhanced script to fix PrimeNG 16 LazyLoadEvent compatibility issues
# This script fixes the duplicate "Table" prefix issue and cleans up imports

echo "Fixing PrimeNG 16 compatibility issues - Phase 2..."

# Find all TypeScript files that might have the duplicate prefix issue
FILES=$(find src -name "*.ts" -print0 | xargs -0 grep -l "TableTableLazyLoadEvent\|TableLazyLoadEvent.*primeng/api\|LazyLoadEvent.*primeng/api")

count=0
total=$(echo "$FILES" | wc -l)

for file in $FILES; do
    if [ -f "$file" ]; then
        count=$((count + 1))
        echo "Processing file $count/$total: $file"
        
        # Create backup if not exists
        if [ ! -f "$file.bak" ]; then
            cp "$file" "$file.bak"
        fi
        
        # Fix duplicate Table prefix
        sed -i 's/TableTableLazyLoadEvent/TableLazyLoadEvent/g' "$file"
        
        # Remove old LazyLoadEvent import from primeng/api if TableLazyLoadEvent import exists
        if grep -q "import.*TableLazyLoadEvent.*primeng/table" "$file"; then
            # Remove lines with LazyLoadEvent from primeng/api
            sed -i '/import.*LazyLoadEvent.*primeng\/api/d' "$file"
            
            # Remove LazyLoadEvent from mixed imports from primeng/api
            sed -i 's/import { \([^}]*\), LazyLoadEvent\([^}]*\) } from '\''primeng\/api'\'';/import { \1\2 } from '\''primeng\/api'\'';/g' "$file"
            sed -i 's/import { LazyLoadEvent, \([^}]*\) } from '\''primeng\/api'\'';/import { \1 } from '\''primeng\/api'\'';/g' "$file"
            
            # Clean up empty imports
            sed -i '/import { } from '\''primeng\/api'\'';/d' "$file"
            sed -i '/import {  } from '\''primeng\/api'\'';/d' "$file"
        fi
        
        # If no TableLazyLoadEvent import exists but LazyLoadEvent is used, add it
        if ! grep -q "import.*TableLazyLoadEvent.*primeng/table" "$file" && grep -q "LazyLoadEvent" "$file"; then
            # Add TableLazyLoadEvent import
            if grep -q "import.*primeng" "$file"; then
                # Add after the last primeng import
                sed -i '/import.*primeng/a import { TableLazyLoadEvent } from '\''primeng/table'\'';' "$file" | head -n 1
            else
                # Add after Angular imports
                sed -i '/import.*@angular/a import { TableLazyLoadEvent } from '\''primeng/table'\'';' "$file" | head -n 1
            fi
            
            # Replace LazyLoadEvent with TableLazyLoadEvent in the file
            sed -i 's/LazyLoadEvent/TableLazyLoadEvent/g' "$file"
        fi
        
        # Remove duplicate imports
        awk '!seen[$0]++' "$file" > "$file.tmp" && mv "$file.tmp" "$file"
    fi
done

echo "Fixed $count files"