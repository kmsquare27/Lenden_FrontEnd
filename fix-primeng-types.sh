#!/bin/bash

# Fix PrimeNG TableLazyLoadEvent compatibility for Angular 16/PrimeNG 16
# This script fixes the LazyLoadEvent → TableLazyLoadEvent changes

set -e

echo "🔧 Starting PrimeNG TableLazyLoadEvent compatibility fixes..."

# Step 1: Find all TypeScript files with LazyLoadEvent import from primeng/api
files_with_lazy_load=$(grep -r "import.*LazyLoadEvent.*from.*primeng/api" src/ --include="*.ts" | cut -d: -f1 | sort -u)

if [ -z "$files_with_lazy_load" ]; then
    echo "❌ No files found with LazyLoadEvent imports from primeng/api"
    exit 1
fi

echo "📝 Found $(echo "$files_with_lazy_load" | wc -l) files with LazyLoadEvent imports"

# Step 2: Process each file carefully
for file in $files_with_lazy_load; do
    echo "🔧 Processing: $file"
    
    # Create backup
    cp "$file" "${file}.bak"
    
    # Use Node.js to safely process TypeScript files
    node -e "
const fs = require('fs');
const file = '$file';
let content = fs.readFileSync(file, 'utf8');

// Step 1: Update imports - replace LazyLoadEvent with TableLazyLoadEvent
content = content.replace(
    /import\s*\{\s*([^}]*)\bLazyLoadEvent\b([^}]*)\}\s*from\s*['\"]primeng\/api['\"]/g,
    (match, before, after) => {
        // Remove LazyLoadEvent and add TableLazyLoadEvent, handling commas properly
        let imports = before + 'LazyLoadEvent' + after;
        imports = imports.replace(/\bLazyLoadEvent\b/g, '').replace(/,\s*,/g, ',').replace(/^\s*,\s*/, '').replace(/\s*,\s*$/, '');
        return \`import { \${imports}, TableLazyLoadEvent } from 'primeng/api'\`;
    }
);

// Step 2: Update method parameter types from LazyLoadEvent to TableLazyLoadEvent
content = content.replace(
    /(\w+)\s*\(\s*([^)]*)\bLazyLoadEvent\b([^)]*)\)/g,
    (match, methodName, before, after) => {
        return \`\${methodName}(\${before}TableLazyLoadEvent\${after})\`;
    }
);

// Step 3: Update variable declarations
content = content.replace(
    /:\s*LazyLoadEvent\b/g,
    ': TableLazyLoadEvent'
);

fs.writeFileSync(file, content);
console.log('✅ Fixed: ' + file);
"
    
    if [ $? -ne 0 ]; then
        echo "❌ Error processing $file, restoring backup"
        mv "${file}.bak" "$file"
    fi
done

echo "🧹 Cleaning up backup files..."
find src/ -name "*.bak" -delete

echo "✅ PrimeNG TableLazyLoadEvent fixes completed!"

# Test compilation
echo "🧪 Testing compilation..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful! All PrimeNG fixes applied correctly."
else
    echo "❌ Build failed. Some issues may remain."
    exit 1
fi