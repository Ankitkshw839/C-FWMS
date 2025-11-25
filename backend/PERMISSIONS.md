# Role-Based Access Control (RBAC)

## User Roles

### ADMIN
Full system access with all permissions

### STAFF
Limited access - can view and add data, but cannot delete or modify critical settings

---

## Permission Matrix

| Feature | Route | ADMIN | STAFF |
|---------|-------|-------|-------|
| **Authentication** |
| Login | POST /api/auth/login | ✅ | ✅ |
| Register User | POST /api/auth/register | ✅ | ❌ |
| **Menu Management** |
| View Menu | GET /api/menu/all | ✅ | ✅ |
| Create Menu Item | POST /api/menu/create | ✅ | ❌ |
| Update Menu Item | PUT /api/menu/update/:id | ✅ | ❌ |
| Delete Menu Item | DELETE /api/menu/delete/:id | ✅ | ❌ |
| **Inventory Management** |
| View Inventory | GET /api/inventory/all | ✅ | ✅ |
| View Low Stock | GET /api/inventory/low-stock | ✅ | ✅ |
| Add Inventory | POST /api/inventory/add | ✅ | ❌ |
| Update Inventory | PUT /api/inventory/update/:id | ✅ | ❌ |
| Delete Inventory | DELETE /api/inventory/delete/:id | ✅ | ❌ |
| **Preparation** |
| Add Preparation | POST /api/preparation/add | ✅ | ✅ |
| View Preparations | GET /api/preparation/by-date | ✅ | ✅ |
| View Single Prep | GET /api/preparation/:id | ✅ | ✅ |
| Delete Preparation | DELETE /api/preparation/delete/:id | ✅ | ❌ |
| **Consumption** |
| Add Consumption | POST /api/consumption/add | ✅ | ✅ |
| View Consumption | GET /api/consumption/by-date | ✅ | ✅ |
| Delete Consumption | DELETE /api/consumption/delete/:id | ✅ | ❌ |
| **Waste Tracking** |
| Add Waste Log | POST /api/waste/add | ✅ | ✅ |
| View Waste Logs | GET /api/waste/by-date | ✅ | ✅ |
| View Waste Summary | GET /api/waste/summary | ✅ | ✅ |
| Delete Waste Log | DELETE /api/waste/delete/:id | ✅ | ❌ |
| **Reports & Analytics** |
| View Dashboard | GET /api/reports/daily-dashboard | ✅ | ✅ |
| View Top Wasted Items | GET /api/reports/top-wasted-items | ✅ | ✅ |
| View Monthly Waste | GET /api/reports/monthly-waste | ✅ | ✅ |
| Predict Demand | GET /api/reports/predict-demand | ✅ | ✅ |
| View History | GET /api/reports/history-7-days | ✅ | ✅ |
| Delete Day Data | DELETE /api/reports/delete-day-data | ✅ | ❌ |
| View ML Predictions | GET /api/reports/ml-predictions | ✅ | ✅ |
| **File Upload** |
| Upload Files | POST /api/upload/* | ✅ | ✅ |

---

## Summary

### Admin Can Do:
- ✅ Everything that Staff can do
- ✅ Create/Update/Delete Menu Items
- ✅ Add/Update/Delete Inventory
- ✅ Delete any records (Preparation, Consumption, Waste)
- ✅ Delete entire day data
- ✅ Register new users
- ✅ Full system configuration

### Staff Can Do:
- ✅ View all reports and analytics
- ✅ Add daily preparations
- ✅ Record consumption data
- ✅ Log waste entries
- ✅ View menu and inventory
- ✅ Upload files
- ❌ Cannot delete any records
- ❌ Cannot modify menu or inventory
- ❌ Cannot register new users

---

## Security Implementation

### Backend (Already Implemented)
```javascript
// Admin-only route example
router.delete('/delete/:id', authenticate, isAdmin, deleteItem);

// Staff and Admin route example  
router.post('/add', authenticate, addItem);
```

### Frontend (To Be Implemented)
```typescript
// Hide admin-only buttons from staff
const userRole = getUserRole(); // from auth context

{userRole === 'ADMIN' && (
  <button onClick={handleDelete}>Delete</button>
)}
```

---

## Default Credentials

**Admin Account:**
- Email: admin@canteen.com
- Password: admin123
- Role: ADMIN

**Staff Account:**
- Email: staff@canteen.com
- Password: staff123
- Role: STAFF

---

## Best Practices

1. **Always check role on backend** - Never trust frontend-only restrictions
2. **Use middleware consistently** - Apply `isAdmin` to all admin-only routes
3. **Log admin actions** - Keep audit trail of sensitive operations
4. **Limit admin accounts** - Only create admin accounts when necessary
5. **Regular permission reviews** - Periodically review and update permissions

---

## Future Enhancements

Potential additional roles:
- **MANAGER** - Between admin and staff (approve/reject actions)
- **VIEWER** - Read-only access for monitoring
- **KITCHEN_STAFF** - Limited to preparation and consumption only
- **INVENTORY_MANAGER** - Full inventory access, limited elsewhere
