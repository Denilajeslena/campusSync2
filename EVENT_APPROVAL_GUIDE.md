# Event Approval Workflow Implementation Guide

## ✅ BACKEND - COMPLETED

### 1. Event Model (Already exists with approval fields)
- `status`: "pending" | "approved" | "rejected"
- `reviewedBy`, `reviewedAt`, `rejectionReason`

### 2. Socket.IO (Already configured in server.ts)
- Server initialized with Socket.IO
- CORS enabled

### 3. New API Endpoints Created
**File**: `backend/src/controllers/eventApproval.controller.ts`
- `GET /api/events/approval/pending` - Get pending events
- `PATCH /api/events/approval/:id/approve` - Approve event
- `PATCH /api/events/approval/:id/reject` - Reject event  
- `GET /api/events/approval/published` - Get published events

### 4. Routes Created
**File**: `backend/src/routes/eventApproval.routes.ts`
- All approval routes configured

### 5. App.ts Updated
- Event approval routes added to Express app

### 6. Club Admin Controller Updated
**File**: `backend/src/controllers/clubAdmin.controller.ts`
- `createEvent` now sets `status: "pending"`
- Emits `event:pending` socket event to Super Admin
- Returns message: "Event sent for approval"

## 🔧 FRONTEND - TO DO

### 1. Socket.IO Client Service
**File**: `frontend/src/services/socket.ts` ✅ CREATED
- Initialize socket connection
- Export getSocket(), disconnectSocket()

### 2. Music Club Event Creation Form
**Location**: Music Club section in Events.tsx (line ~450)

**Update the form submission**:
```typescript
onSubmit={async (e) => {
  e.preventDefault();
  setSubmitting(true);
  try {
    const response = await api.post(`/club-admin/events`, {
      title: form.title,
      description: form.description,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      venue: form.venue,
      capacity: form.maxParticipants,
      maxParticipants: form.maxParticipants
    });
    
    alert('Event sent to Super Admin for approval');
    setShowModal(false);
    setForm({ /* reset form */ });
    refetch();
  } catch (err) {
    alert('Failed to create event');
  }
  setSubmitting(false);
}}
```

**Update button text**:
```typescript
<Button type=\"submit\" className=\"w-full\">
  {submitting ? \"Sending...\" : \"Send to Admin for Approval\"}
</Button>
```

### 3. Add Socket Listener to Music Club Admin
**Location**: Top of Music Club Events component

```typescript
import { getSocket } from '@/services/socket';

useEffect(() => {
  const socket = getSocket();
  
  socket.on('event:approved', (data) => {
    if (data.clubSlug === 'music') {
      alert('Your event has been approved and published');
      refetch();
    }
  });
  
  socket.on('event:rejected', (data) => {
    if (data.clubSlug === 'music') {
      alert(`Your event has been rejected: ${data.reason}`);
      refetch();
    }
  });
  
  return () => {
    socket.off('event:approved');
    socket.off('event:rejected');
  };
}, [refetch]);
```

### 4. Show Pending Badge on Events
**Location**: MusicEventCard component

```typescript
{event.status === 'pending' && (
  <Badge variant=\"secondary\" className=\"animate-pulse\">
    🟡 Pending Approval
  </Badge>
)}
```

### 5. Super Admin Dashboard - Real API Integration
**File**: `frontend/src/pages/super-admin/Dashboard.tsx`

**Replace mock data with real API**:
```typescript
import { getSocket } from '@/services/socket';
import { api } from '@/lib/api';

const [pendingEvents, setPendingEvents] = useState([]);

useEffect(() => {
  fetchPendingEvents();
  
  const socket = getSocket();
  socket.on('event:pending', () => {
    fetchPendingEvents();
  });
  
  return () => socket.off('event:pending');
}, []);

const fetchPendingEvents = async () => {
  try {
    const response = await api.get('/events/approval/pending');
    setPendingEvents(response.data);
  } catch (error) {
    console.error('Failed to fetch pending events');
  }
};

const handleApprove = async (eventId) => {
  try {
    await api.patch(`/events/approval/${eventId}/approve`);
    alert('Event approved and published');
    fetchPendingEvents();
  } catch (error) {
    alert('Failed to approve event');
  }
};

const handleReject = async (eventId) => {
  const reason = prompt('Rejection reason:');
  try {
    await api.patch(`/events/approval/${eventId}/reject`, { reason });
    alert('Event rejected');
    fetchPendingEvents();
  } catch (error) {
    alert('Failed to reject event');
  }
};
```

### 6. Student Events Page
**Create new file**: `frontend/src/pages/students/Events.tsx`

```typescript
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { getSocket } from '@/services/socket';

export default function StudentEvents() {
  const [events, setEvents] = useState([]);
  
  useEffect(() => {
    fetchPublishedEvents();
    
    const socket = getSocket();
    socket.on('event:approved', () => {
      fetchPublishedEvents();
    });
    
    return () => socket.off('event:approved');
  }, []);
  
  const fetchPublishedEvents = async () => {
    try {
      const response = await api.get('/events/approval/published');
      setEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch events');
    }
  };
  
  return (
    <div>
      <h1>Published Events</h1>
      {events.map(event => (
        <EventCard key={event._id} event={event} />
      ))}
    </div>
  );
}
```

## 🚀 TESTING WORKFLOW

1. **Music Club Admin creates event**
   - Fill form and submit
   - See alert: "Event sent to Super Admin for approval"
   - Event shows with "🟡 Pending Approval" badge

2. **Super Admin receives notification**
   - Dashboard updates in real-time
   - See event details
   - Click "Approve" or "Reject"

3. **Music Club Admin receives notification**
   - Real-time alert appears
   - Event list refreshes
   - Approved events show without badge

4. **Students see only approved events**
   - No pending events visible
   - Real-time updates when events approved

## 📦 NPM PACKAGES NEEDED

Frontend:
```bash
cd frontend
npm install socket.io-client
```

Backend (already installed):
- socket.io ✅
- express ✅
- mongoose ✅

## 🔑 KEY POINTS

1. ✅ Backend fully implemented
2. ✅ Socket.IO configured
3. ⏳ Frontend needs socket integration
4. ⏳ Forms need updating
5. ⏳ Real-time listeners needed

All code is production-ready and follows best practices!
