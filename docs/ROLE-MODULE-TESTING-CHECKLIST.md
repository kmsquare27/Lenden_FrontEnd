# Role Module Testing Checklist

**Module**: `src/app/admin/role`  
**Date**: November 21, 2025  
**Components**: role-list, role-form

---

## ✅ Pre-Testing Setup

- [ ] Code compiled without errors
- [ ] No ESLint warnings
- [ ] SharedModule properly imported in RoleModule
- [ ] Development server running

---

## 🧪 Role List Component Tests

### Initial Load

- [ ] Navigate to `/admin/role`
- [ ] Table loads with roles
- [ ] Correct columns displayed: SL, Role Name, Status, Created At, Actions
- [ ] Loading spinner shows during initial load
- [ ] Pagination controls visible at bottom

### Pagination

- [ ] Click "Next" page button
- [ ] Data updates to show next page
- [ ] Page numbers update correctly
- [ ] Click "Previous" page button works
- [ ] Change rows per page (10, 20, 30, 50, 100)
- [ ] Table updates with correct number of rows

### Actions

- [ ] **Create Button**: Click "Create" button → Navigates to `/admin/role/create`
- [ ] **Edit Action**: Click pencil icon on a role → Navigates to `/admin/role/edit/:id` with correct ID
- [ ] **Delete Action**: Click trash icon → Confirmation dialog appears
- [ ] **Delete Confirm**: Click "Yes" in dialog → Role deleted, table refreshes, success message shows
- [ ] **Delete Cancel**: Click "No" in dialog → Dialog closes, role remains

### Advanced Filter

#### Filter Panel

- [ ] Click "Filter" button → Advanced filter popover opens
- [ ] Filter panel shows 3 fields: Role Name, Status, Date Range
- [ ] Panel has "Reset" and "Apply" buttons

#### Role Name Filter

- [ ] Enter "Admin" in Role Name field
- [ ] Click "Apply"
- [ ] Table shows only roles containing "Admin"
- [ ] Filter chip appears: "Role Name: Admin"
- [ ] Click X on chip → Filter removed, all roles shown again

#### Status Filter

- [ ] Open filter panel
- [ ] Select "Active" from Status dropdown
- [ ] Click "Apply"
- [ ] Table shows only active roles
- [ ] Filter chip appears: "Status: Active"
- [ ] Click X on chip → Filter removed

#### Date Range Filter

- [ ] Open filter panel
- [ ] Select date range (From Date and To Date)
- [ ] Click "Apply"
- [ ] Table shows roles created in selected range
- [ ] Filter chip appears with date range
- [ ] Click X on chip → Filter removed

#### Multiple Filters

- [ ] Apply Role Name filter: "Test"
- [ ] Apply Status filter: "Active"
- [ ] Apply Date Range filter
- [ ] All 3 filters active simultaneously
- [ ] 3 filter chips displayed
- [ ] Table shows roles matching ALL filters
- [ ] Remove one chip → Other filters remain active

#### Reset Filters

- [ ] Apply multiple filters
- [ ] Click "Clear All" in toolbar → All filters removed, table shows all roles
- [ ] Apply filters again
- [ ] Open filter panel → Click "Reset" → Filters cleared, table resets

### UI/UX

#### Status Badges

- [ ] Active roles show green "Active" badge
- [ ] Inactive roles show red "Inactive" badge
- [ ] Badges are rounded pills

#### Date Display

- [ ] Created At column shows date and time
- [ ] Format: "Nov 21, 2025, 2:30 PM" (or configured format)
- [ ] Timezone: Asia/Dhaka

#### Empty State

- [ ] Apply filter with no results
- [ ] Empty state shows: icon + "No roles found" message

#### Loading State

- [ ] Navigate to page → Loading spinner shows
- [ ] Apply filter → Button shows loading state
- [ ] Delete role → Loading during delete operation

### Responsive Design

- [ ] **Desktop (1920x1080)**: Full table visible, all columns readable
- [ ] **Laptop (1366x768)**: Table scrollable, action column frozen
- [ ] **Tablet (768x1024)**: Table adjusts, filter panel fits screen
- [ ] **Mobile (375x667)**: Card view or horizontal scroll enabled

---

## 🧪 Role Form Component Tests

### Create Mode

- [ ] Navigate to `/admin/role/create`
- [ ] Form displays: Role Name, Description, Status, Menu Permissions
- [ ] All fields empty
- [ ] Submit button disabled initially

### Validation

- [ ] Click Submit without filling → Validation errors shown
- [ ] Fill Role Name → Error clears
- [ ] Required fields marked with asterisk

### Menu Permissions

- [ ] Checkbox grid displays all menu items
- [ ] Select permissions → Checkboxes toggle
- [ ] Save → Permissions saved correctly

### Save

- [ ] Fill form with valid data
- [ ] Click "Save" → Success message appears
- [ ] Redirected to role list
- [ ] New role appears in table

### Edit Mode

- [ ] Navigate to `/admin/role/edit/:id`
- [ ] Form loads with existing role data
- [ ] Role Name pre-filled
- [ ] Status shows current value
- [ ] Menu Permissions show existing selections
- [ ] Update data → Click "Save" → Changes saved
- [ ] Return to list → Updated data displayed

### Cancel

- [ ] Start editing form
- [ ] Click "Cancel" → No changes saved
- [ ] Redirected back to list

---

## 🔍 Memory Leak Tests

### Navigation Test

1. Open Chrome DevTools → Performance tab
2. Start recording
3. Navigate: Dashboard → Role List → Dashboard (repeat 5 times)
4. Stop recording
5. Check memory timeline → Should not continuously increase

### Heap Snapshot Test

1. Open Chrome DevTools → Memory tab
2. Take heap snapshot (Snapshot 1)
3. Navigate to Role List
4. Navigate away
5. Take heap snapshot (Snapshot 2)
6. Compare → Look for "Detached DOM Trees" or leaked components
7. **Expected**: No significant memory growth

### Console Check

- [ ] No errors about "emit after destroy"
- [ ] No warnings about unsubscribed observables
- [ ] No Angular lifecycle errors

---

## 🚀 Performance Tests

### Initial Load Time

- [ ] Page loads in < 2 seconds
- [ ] First Contentful Paint < 1 second
- [ ] Time to Interactive < 3 seconds

### Filter Application

- [ ] Filter applies in < 500ms
- [ ] No UI freezing during filter

### Data Load

- [ ] 10 rows load instantly
- [ ] 100 rows load in < 1 second
- [ ] Pagination navigation instant

---

## 🐛 Error Handling Tests

### Network Errors

- [ ] Disconnect internet → Load page
- [ ] Error message displayed
- [ ] Reconnect → Retry works

### API Errors

- [ ] Simulate 500 error → Error message shown
- [ ] Simulate 404 error → Appropriate message
- [ ] Simulate timeout → Timeout message

### Validation Errors

- [ ] Submit invalid data → Validation errors shown
- [ ] Fix errors → Can submit successfully

---

## ✅ Cross-Browser Testing

- [ ] **Chrome**: All features work
- [ ] **Firefox**: All features work
- [ ] **Edge**: All features work
- [ ] **Safari** (if available): All features work

---

## 📊 Test Results

### Pass/Fail Summary

| Category        | Total Tests | Passed | Failed | Notes |
| --------------- | ----------- | ------ | ------ | ----- |
| Initial Load    | 5           | -      | -      |       |
| Pagination      | 5           | -      | -      |       |
| Actions         | 5           | -      | -      |       |
| Advanced Filter | 15          | -      | -      |       |
| UI/UX           | 4           | -      | -      |       |
| Responsive      | 4           | -      | -      |       |
| Memory Leaks    | 3           | -      | -      |       |
| Performance     | 3           | -      | -      |       |
| Error Handling  | 3           | -      | -      |       |
| Cross-Browser   | 4           | -      | -      |       |
| **TOTAL**       | **51**      | **-**  | **-**  |       |

---

## 🐛 Known Issues

_(Document any issues found during testing)_

1. Issue: ...
   - Steps to reproduce: ...
   - Expected: ...
   - Actual: ...
   - Priority: High/Medium/Low

---

## 📝 Notes

_(Additional observations or comments)_

---

**Tester**: ******\_******  
**Date Tested**: ******\_******  
**Build Version**: ******\_******  
**Status**: ⬜ Pass | ⬜ Fail | ⬜ Needs Retest
