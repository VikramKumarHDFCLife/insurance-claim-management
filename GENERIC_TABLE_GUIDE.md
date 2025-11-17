# Generic Table Component

## 🎯 **Problem Statement**
Currently, we have **3 different table implementations** across the project:
1. **PolicyTable.tsx** - Complex table with pagination, sorting, filtering
2. **ApprovalTable.tsx** - Simple table without pagination
3. **PolicyHistoryTable.tsx** - Another table implementation

Each table reimplements the **same basic table logic**, leading to:
- ❌ **Code duplication**
- ❌ **Maintenance overhead**
- ❌ **Inconsistent behavior**
- ❌ **Repeated table configuration**

## ✅ **Solution: GenericTable Component**

A **single, reusable table component** that handles all use cases with dynamic configuration.

### **Key Benefits:**
- 🔄 **Reusable**: One component for all tables
- ⚙️ **Configurable**: Enable/disable features as needed
- 🎨 **Consistent**: Same look and behavior across app
- 🛠️ **Maintainable**: Update once, affects all tables
- 📝 **Type-Safe**: Full TypeScript support

---

## 📋 **Feature Matrix**

| Feature | PolicyTable | ApprovalTable | GenericTable |
|---------|-------------|---------------|--------------|
| **Pagination** | ✅ (10 per page) | ❌ | ⚙️ Configurable |
| **Sorting** | ✅ | ❌ | ⚙️ Configurable |
| **Filtering** | ✅ | ❌ | ⚙️ Configurable |
| **Row Selection** | ✅ | ❌ | ⚙️ Configurable |
| **Column Pinning** | ✅ | ❌ | ⚙️ Configurable |
| **Custom Styling** | ❌ | ❌ | ✅ |

---

## 🚀 **Usage Examples**

### **1. Simple Table (like ApprovalTable)**
```tsx
<GenericTable
  data={claims}
  columns={columns}
  enablePagination={false}
  enableSorting={false}
  enableFiltering={false}
/>
```

### **2. Advanced Table (like PolicyTable)**
```tsx
<GenericTable
  data={policies}
  columns={columns}
  enablePagination={true}
  enableSorting={true}
  enableFiltering={true}
  pageSize={10}
  enableRowSelection={true}
  pinnedColumns={{
    right: ["actions"]
  }}
/>
```

### **3. Admin Table with Pagination**
```tsx
<GenericTable
  data={approvals}
  columns={columns}
  enablePagination={true}
  pageSize={5}
  enableSorting={false}
  enableFiltering={false}
/>
```

---

## 🏗️ **Implementation Steps**

### **Step 1: Replace ApprovalTable**
```tsx
// OLD: ApprovalTable.tsx (120+ lines)
const ApprovalTable = () => {
  // 120+ lines of table logic
};

// NEW: Using GenericTable (20 lines)
const ApprovalTable = () => {
  const columns = [...]; // Only define columns
  return (
    <GenericTable
      data={claims}
      columns={columns}
      enablePagination={true}
      pageSize={5}
    />
  );
};
```

### **Step 2: Replace PolicyTable**
```tsx
// OLD: PolicyTable.tsx (400+ lines)
const PolicyTable = () => {
  // 400+ lines of complex table logic
};

// NEW: Using GenericTable (50 lines)
const PolicyTable = () => {
  const columns = [...]; // Only define columns and business logic
  return (
    <GenericTable
      data={policies}
      columns={columns}
      enablePagination={true}
      enableSorting={true}
      enableFiltering={true}
      pageSize={10}
      pinnedColumns={{ right: ["actions"] }}
    />
  );
};
```

---

## 📊 **Code Reduction**

| Component | Before | After | Reduction |
|-----------|--------|-------|-----------|
| **PolicyTable** | 400+ lines | ~50 lines | **87% less** |
| **ApprovalTable** | 120+ lines | ~20 lines | **83% less** |
| **PolicyHistoryTable** | 200+ lines | ~30 lines | **85% less** |
| **Total** | 720+ lines | ~100 lines | **86% less** |

---

## 🎛️ **Configuration Options**

```tsx
interface GenericTableProps<T> {
  data: T[];                    // Your data array
  columns: ColumnDef<T, any>[]; // Column definitions
  
  // Feature toggles
  enablePagination?: boolean;   // Default: false
  enableSorting?: boolean;      // Default: false  
  enableFiltering?: boolean;    // Default: false
  enableRowSelection?: boolean; // Default: false
  
  // Pagination settings
  pageSize?: number;            // Default: 10
  
  // Column pinning
  pinnedColumns?: {
    left?: string[];            // Pin columns to left
    right?: string[];           // Pin columns to right
  };
  
  // Styling
  tableClassName?: string;      // Custom table styles
  headerClassName?: string;     // Custom header styles
  rowClassName?: string;        // Custom row styles
  cellClassName?: string;       // Custom cell styles
}
```

---

## 🔧 **Migration Guide**

### **Phase 1: Create GenericTable** ✅
- [x] Create `GenericTable.tsx` component
- [x] Add TypeScript support
- [x] Add feature toggles

### **Phase 2: Replace ApprovalTable**
1. Create column definitions
2. Replace table implementation
3. Test functionality
4. Remove old code

### **Phase 3: Replace PolicyTable**
1. Extract column definitions
2. Migrate business logic
3. Replace table implementation
4. Test all features

### **Phase 4: Replace PolicyHistoryTable**
1. Create column definitions
2. Replace implementation
3. Clean up unused code

---

## 🎯 **Next Steps**

1. **Test GenericTable** with ApprovalTable data
2. **Create column definitions** for each table
3. **Replace implementations** one by one
4. **Add custom features** as needed
5. **Remove old table components**

This approach will give you a **single, maintainable table component** that can handle all your table needs while reducing code by **86%**! 🚀
