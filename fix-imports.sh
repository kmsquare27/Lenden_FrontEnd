#!/bin/bash

# Fix PrimeNG TableLazyLoadEvent import issues
# This script fixes malformed imports and incorrect import sources

set -e

echo "🔧 Fixing PrimeNG TableLazyLoadEvent import issues..."

# Find all TypeScript files with malformed TableLazyLoadEvent imports
echo "📝 Finding files with malformed imports..."

# Step 1: Fix malformed imports like "import {  , TableLazyLoadEvent }"
echo "🛠️  Fixing malformed import syntax..."
find src/ -name "*.ts" -exec grep -l "import {  , TableLazyLoadEvent" {} \; | while read file; do
    echo "  📄 Fixing malformed import in: $file"
    # Remove the malformed import and add correct import from primeng/table
    sed -i '/import {  , TableLazyLoadEvent } from .primeng\/api.;/d' "$file"
    
    # Check if primeng/table import already exists
    if ! grep -q "import.*TableLazyLoadEvent.*from.*primeng/table" "$file"; then
        # Add the correct import after other imports
        sed -i '/^import.*from.*primeng/a import { TableLazyLoadEvent } from '\''primeng/table'\'';' "$file"
    fi
done

# Step 2: Fix incorrect import source (primeng/api → primeng/table)
echo "🛠️  Fixing incorrect import sources..."
find src/ -name "*.ts" -exec grep -l "TableLazyLoadEvent.*from.*primeng/api" {} \; | while read file; do
    echo "  📄 Fixing import source in: $file"
    
    # Replace primeng/api with primeng/table for TableLazyLoadEvent
    # Handle different import patterns
    sed -i 's/import { \([^}]*\)TableLazyLoadEvent\([^}]*\) } from '\''primeng\/api'\''/import { \1\2 } from '\''primeng\/api'\''; import { TableLazyLoadEvent } from '\''primeng\/table'\''/g' "$file"
    
    # Clean up any remaining empty imports
    sed -i 's/import {  } from '\''primeng\/api'\'';$//' "$file"
    sed -i 's/import { , } from '\''primeng\/api'\'';$//' "$file"
    sed -i '/^import {  *} from/d' "$file"
done

# Step 3: Clean up duplicate TableLazyLoadEvent imports
echo "🧹 Cleaning up duplicate imports..."
find src/ -name "*.ts" -exec grep -l "TableLazyLoadEvent" {} \; | while read file; do
    # Count TableLazyLoadEvent imports
    import_count=$(grep -c "import.*TableLazyLoadEvent" "$file" 2>/dev/null || echo "0")
    
    if [ "$import_count" -gt 1 ]; then
        echo "  📄 Removing duplicate imports in: $file"
        
        # Keep only the first TableLazyLoadEvent import from primeng/table
        # Remove subsequent ones
        awk '
        /import.*TableLazyLoadEvent.*primeng\/table/ {
            if (!seen_table_import) {
                seen_table_import = 1
                print
            }
            next
        }
        /import.*TableLazyLoadEvent/ {
            next
        }
        { print }
        ' "$file" > "$file.tmp" && mv "$file.tmp" "$file"
    fi
done

echo "✅ Import fixes completed!"

# Test compilation
echo "🧪 Testing compilation..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful! All import issues resolved."
else
    echo "❌ Build failed. Some issues may remain."
    exit 1
fi