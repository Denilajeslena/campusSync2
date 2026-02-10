# Club Data Isolation Fix - Implementation Guide

## Overview
This fix addresses club-wise data isolation issues, removes incorrect dummy data, and standardizes event CRUD features across all clubs.

## Changes Made

### 1. Database Cleanup Script
**File:** `backend/src/scripts/cleanupClubData.ts`

- Removes all events for Photography, Kala, and NSS clubs
- Removes all registrations for these clubs
- Preserves Music Club and Nature Club data

**To Run:**
```bash
cd backend
npm run cleanup
```

### 2. Auth Middleware Standardization
**File:** `backend/src/middleware/auth.ts`

**Changes:**
- Standardized `req.user` to only include: `id`, `role`, `clubId`
- Removed `email` from auth payload (not needed for authorization)
- Ensures consistent auth structure across all endpoints

**Before:**
```typescript
req.user = {
  id: user._id.toString(),
  email: user.email,
  role: user.role,
  clubId: user.club ? user.club.toString() : undefined
};
```

**After:**
```typescript
req.user = {
  id: user._id.toString(),
  role: user.role,
  clubId: user.club ? user.club.toString() : undefined
};
```

### 3. Club Admin Controller Updates
**File:** `backend/src/controllers/clubAdmin.controller.ts`

#### Event Update (PATCH /api/club-admin/events/:id)
- Added club ownership check: `event.club.toString() !== req.user?.clubId`
- Resets status to "pending" when editing approved events
- Emits socket event when status changes to pending

#### Event Delete (DELETE /api/club-admin/events/:id)
- Added club ownership check
- Deletes associated registrations when event is deleted
- Prevents cross-club deletion

#### Registration Queries
All registration queries now filter by `club` field instead of `event` IDs:

**Before:**
```typescript
const events = await Event.find({ club: req.user.clubId });
const eventIds = events.map(e => e._id);
const registrations = await Registration.find({ event: { $in: eventIds } });
```

**After:**
```typescript
const registrations = await Registration.find({ club: req.user.clubId });
```

**Affected Functions:**
- `getPendingRegistrations()` - Now filters by club directly
- `getClubDashboardStats()` - Uses club filter for registrations
- `getClubDashboardStatsBySlug()` - Uses club filter
- `getAttendanceAnalytics()` - Uses club filter

### 4. Frontend Dashboard Rewrite
**File:** `frontend/src/pages/club-admin/DashboardNew.tsx`

**Key Features:**
- Fully data-driven (no hardcoded values)
- Fetches real data from API:
  - Dashboard stats
  - Recent events
  - Club information
- Works for ALL clubs (Music, Nature, Photography, Kala, NSS)
- Shows empty state with "Create Event" button when no events exist
- Uses club metadata (name, description) from API

**Removed:**
- Hardcoded Nature Club labels
- Hardcoded Music Club labels
- Leaf icons and nature-specific UI
- Mock data arrays

**API Calls:**
```typescript
GET /api/club-admin/dashboard/stats
GET /api/club-admin/events?limit=5
GET /api/club-admin/my-club
```

### 5. Seed File Update
**File:** `backend/src/seed.ts`

**Changes:**
- Removed dummy events for Photography, Kala, NSS, and Rotaract clubs
- Kept only Nature Club and Music Club events
- Added required fields: `venue`, `clubId`, `eventCode`

**Events Preserved:**
- Nature Club: Tree Plantation Drive
- Music Club: Music Concert

**Events Removed:**
- Rotaract: Community Service Drive
- NSS: Blood Donation Camp
- Kala: Cultural Festival
- Photography: Photography Workshop

### 6. Package.json Update
**File:** `backend/package.json`

Added cleanup script:
```json
"scripts": {
  "cleanup": "ts-node src/scripts/cleanupClubData.ts"
}
```

## Verification Checklist

After running the cleanup and restarting the server:

### ✅ Music Club
- [ ] Dashboard shows correct club name and description
- [ ] Events are visible and belong to Music Club only
- [ ] Create/Edit/Delete works
- [ ] No data from other clubs appears

### ✅ Nature Club
- [ ] Dashboard shows correct club name and description
- [ ] Events are visible and belong to Nature Club only
- [ ] Create/Edit/Delete works
- [ ] No data from other clubs appears

### ✅ Photography Club
- [ ] Dashboard shows "Photography Club" (not Nature Club)
- [ ] No dummy events present
- [ ] Shows empty state with "Create Event" button
- [ ] Can create new events successfully
- [ ] Created events appear only in Photography Club dashboard

### ✅ Kala Club
- [ ] Dashboard shows "Kala Club"
- [ ] No dummy events present
- [ ] Shows empty state
- [ ] Can create new events successfully

### ✅ NSS Club
- [ ] Dashboard shows "NSS Club"
- [ ] No dummy events present
- [ ] Shows empty state
- [ ] Can create new events successfully

### ✅ Data Isolation
- [ ] Club Admin can only see their own club's events
- [ ] Club Admin can only edit their own club's events
- [ ] Club Admin can only delete their own club's events
- [ ] Registrations are scoped by club
- [ ] Dashboard stats are scoped by club

### ✅ Event CRUD
- [ ] Create event works for all clubs
- [ ] Edit event works for all clubs
- [ ] Editing approved event resets to pending
- [ ] Delete event removes event and registrations
- [ ] Socket events fire correctly

## Implementation Steps

### Step 1: Run Database Cleanup
```bash
cd backend
npm run cleanup
```

**Expected Output:**
```
✅ Connected to MongoDB
🎯 Found 3 clubs to clean:
   - Photography Club (photography)
   - Kala Club (kala)
   - NSS Club (nss)
🗑️  Deleted X events
🗑️  Deleted X registrations
✅ Cleanup completed!
```

### Step 2: Restart Backend Server
```bash
cd backend
npm run dev
```

### Step 3: Restart Frontend Server
```bash
cd frontend
npm run dev
```

### Step 4: Test Each Club

#### Test Photography Club:
1. Login as `photography@karunya.edu.in` / `password`
2. Verify dashboard shows "Photography Club"
3. Verify no events are shown
4. Create a new event
5. Verify event appears in dashboard
6. Edit the event
7. Delete the event

#### Test Kala Club:
1. Login as `kala@karunya.edu.in` / `password`
2. Verify dashboard shows "Kala Club"
3. Verify no events are shown
4. Create a new event
5. Verify event appears in dashboard

#### Test NSS Club:
1. Login as `nss@karunya.edu.in` / `password`
2. Verify dashboard shows "NSS Club"
3. Verify no events are shown
4. Create a new event
5. Verify event appears in dashboard

#### Test Music Club:
1. Login as `music@karunya.edu.in` / `password`
2. Verify existing events are still present
3. Verify all features work

#### Test Nature Club:
1. Login as `nature@demo.com` / `password`
2. Verify existing events are still present
3. Verify all features work

## Key Rules Enforced

### Backend Rules:
1. **EVERY query MUST filter by clubId**
   - Events: `Event.find({ club: req.user.clubId })`
   - Registrations: `Registration.find({ club: req.user.clubId })`

2. **Auth payload is minimal**
   - Only: `id`, `role`, `clubId`
   - No full club objects or UI metadata

3. **Event ownership checks**
   - Club ownership: `event.club.toString() === req.user.clubId`
   - Creator ownership: `event.createdBy.toString() === req.user.id`

4. **Editing approved events**
   - Status resets to "pending"
   - Socket event emitted for super admin

### Frontend Rules:
1. **No hardcoded club data**
   - Fetch club info from API
   - Use club metadata for labels and descriptions

2. **Data-driven UI**
   - Show empty states when no data
   - Render based on API responses

3. **Consistent behavior**
   - All clubs use same dashboard component
   - Same features available to all clubs

## Troubleshooting

### Issue: Dashboard still shows wrong club name
**Solution:** Clear browser cache and localStorage, then refresh

### Issue: Events from other clubs still visible
**Solution:** Run cleanup script again, check backend logs for errors

### Issue: Cannot create events
**Solution:** Check that clubId is properly set in auth token

### Issue: Registrations not showing
**Solution:** Verify Registration model has `club` field populated

## Files Modified

### Backend:
- `src/middleware/auth.ts` - Auth payload standardization
- `src/controllers/clubAdmin.controller.ts` - Club isolation and CRUD fixes
- `src/seed.ts` - Removed dummy data
- `package.json` - Added cleanup script

### Frontend:
- `src/pages/club-admin/DashboardNew.tsx` - New data-driven dashboard
- `src/pages/club-admin/ClubAdminDashboard.tsx` - Import updated

### New Files:
- `backend/src/scripts/cleanupClubData.ts` - Database cleanup script

## Summary

This implementation ensures:
- ✅ Strict club data isolation at database level
- ✅ Clean data for Photography, Kala, and NSS clubs
- ✅ Preserved functionality for Music and Nature clubs
- ✅ Consistent event CRUD across all clubs
- ✅ Data-driven UI without hardcoded values
- ✅ Proper ownership checks and authorization
- ✅ Socket events working correctly
- ✅ All clubs can create, edit, and delete events

All clubs now behave as isolated modules with shared logic and clean data boundaries.
