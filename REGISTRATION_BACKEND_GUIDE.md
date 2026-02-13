# Registration Backend Setup Guide

## ✅ Backend is Ready!

The backend for registration system is already implemented. Here's what's available:

### 📋 API Endpoints

#### Student Registration
```
POST /api/student/events/:eventId/register
Body: { registerNumber: "22CS001" }
```

**Features:**
- ✅ Register with only register number
- ✅ Auto-creates student profile
- ✅ Prevents duplicate registrations
- ✅ Auto-approves registration
- ✅ Returns registration confirmation

#### Get Event Registrations (Club Admin)
```
GET /api/club-admin/events/:eventId/registrations
Headers: { Authorization: "Bearer <token>" }
```

**Returns:**
- List of all registrations for the event
- Student details (name, email, register number)
- Registration status and timestamps

### 🗄️ Database Schema

**Registration Model:**
```typescript
{
  event: ObjectId,
  club: ObjectId,
  formData: {
    name: string,
    department: string,
    year: string,
    email: string,
    phone: string,
    registerNumber: string  // ← Main identifier
  },
  registrationStatus: "pending" | "approved" | "rejected",
  attendance: "pending" | "present" | "absent",
  submittedAt: Date,
  approvedAt: Date
}
```

**Unique Index:**
- One registration per event per register number
- Prevents duplicate registrations automatically

### 🚀 How to Start Backend

1. **Navigate to backend folder:**
```bash
cd backend
```

2. **Install dependencies (if not done):**
```bash
npm install
```

3. **Start the server:**
```bash
npm run dev
```

Backend will run on: `http://localhost:5000`

### 🔗 Frontend Integration

The frontend store is already configured to use the backend:

**File:** `frontend/src/lib/store.ts`

```typescript
registerForEvent: async (eventId, registerNumber) => {
  const response = await api.post(
    `/student/events/${eventId}/register`, 
    { registerNumber }
  );
  // Updates local state after successful registration
}
```

### ✨ Features Implemented

1. **Student Side:**
   - Register with only register number
   - No email/name/phone required
   - Duplicate prevention
   - Instant approval

2. **Club Admin Side:**
   - View all registrations
   - See register numbers
   - Export registration data
   - Real-time updates

3. **Data Flow:**
   ```
   Student enters register number
   → POST /api/student/events/:eventId/register
   → Backend creates registration
   → Frontend updates local state
   → Club admin sees registration in dashboard
   ```

### 🧪 Testing

1. **Start backend:**
```bash
cd backend
npm run dev
```

2. **Start frontend:**
```bash
cd frontend
npm run dev
```

3. **Test registration:**
   - Go to `/events`
   - Click "Register" on any event
   - Enter register number: `22CS001`
   - Click "Confirm Register"
   - Check Club Admin → Registrations page

### 📊 Club Admin Registrations Page

The registrations page shows:
- **Dummy data:** 15 pre-populated registrations
- **Real data:** New registrations from students
- **Combined view:** Both dummy + real registrations

**File:** `frontend/src/hooks/useClubAdminData.ts`
- Fetches dummy registrations
- Fetches real registrations from backend
- Merges both datasets
- Displays in Registrations page

### 🔧 Troubleshooting

**Issue:** Registration fails
**Solution:** 
- Check backend is running on port 5000
- Check MongoDB is connected
- Check browser console for errors

**Issue:** Duplicate registration error
**Solution:** 
- This is expected behavior
- Each register number can only register once per event
- Clear database or use different register number

**Issue:** Registrations not showing in Club Admin
**Solution:**
- Refresh the page
- Check the event ID matches
- Verify backend API is responding

### 📝 Summary

✅ Backend API is ready
✅ Frontend is integrated
✅ Database schema is configured
✅ Duplicate prevention works
✅ Club admin can view registrations

**Just start the backend and it works!**
