import { Router, Request, Response } from "express";
import { auth, requireAuth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import {
  createEvent,
  getEventRegistrations,
  approveRegistration,
  rejectRegistration,
  generateAttendanceQR,
  getAttendanceReport,
  getPendingRegistrations,
  getEventById,
  endAttendanceQR,
  getAttendanceAnalytics,
  getEventAnalytics,
  getMyClub,
  getClubDashboardStats,
  getClubAdminEvents,
  getClubDashboardStatsBySlug,
  getClubEventsBySlug,
  updateEvent,
  deleteEvent,
  getPendingStudentRegistrations,
  approveStudentRegistration,
  rejectStudentRegistration,
  getAdminAnalytics
} from "../controllers/clubAdmin.controller";
import Event from "../models/Event";
import multer from "multer";
import path from "path";

interface AuthRequest extends Request {
  user?: {
    id: string;
    clubId: string;
    clubSlug: string;
  };
}

const router = Router();
const clubAdminAuth = [auth, requireRole("club_admin")];

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, 'uploads/');
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req: Request, file: Express.Multer.File, cb: (error: Error | null, acceptFile?: boolean) => void) => {
    if (file.fieldname === 'permissionDoc') {
      if (file.mimetype.includes('pdf') || file.mimetype.includes('document')) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF and document files allowed for permission document'));
      }
    } else if (file.fieldname === 'poster') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files allowed for poster'));
      }
    } else {
      cb(null, true);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Club info
router.get("/my-club", ...clubAdminAuth, getMyClub);
router.get("/dashboard/stats", ...clubAdminAuth, getClubDashboardStats);
router.get("/events", ...clubAdminAuth, getClubAdminEvents);
router.get("/analytics", ...clubAdminAuth, getAttendanceAnalytics);

// Slug-based routes (with ownership checks in controllers)
router.get("/:clubSlug/dashboard/stats", ...clubAdminAuth, getClubDashboardStatsBySlug);
router.get("/:clubSlug/events", ...clubAdminAuth, getClubEventsBySlug);

// Enhanced event creation with file upload (optional)
router.post("/events", ...clubAdminAuth, (req, res, next) => {
  // Check if request is multipart/form-data
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    // Use multer for file uploads
    upload.fields([
      { name: 'permissionDoc', maxCount: 1 },
      { name: 'poster', maxCount: 1 }
    ])(req, res, next);
  } else {
    // Skip multer for JSON requests
    next();
  }
}, createEvent);

router.get("/events/:eventId", ...clubAdminAuth, getEventById);
router.patch("/events/:id", ...clubAdminAuth, updateEvent);
router.delete("/events/:id", ...clubAdminAuth, deleteEvent);
router.get("/events/:eventId/registrations", ...clubAdminAuth, getEventRegistrations);
router.get("/events/:eventId/attendance", ...clubAdminAuth, getAttendanceReport);
router.get("/events/:eventId/analytics", ...clubAdminAuth, getEventAnalytics);

// Registrations
router.get("/pending-registrations", ...clubAdminAuth, getPendingRegistrations);
router.patch("/registrations/:registrationId/approve", ...clubAdminAuth, approveRegistration);
router.patch("/registrations/:registrationId/reject", ...clubAdminAuth, rejectRegistration);

// QR & Analytics
router.post("/events/:eventCode/attendance-qr", ...clubAdminAuth, generateAttendanceQR);
router.post("/events/:eventCode/end-attendance", ...clubAdminAuth, endAttendanceQR);

// Super admin student approval
router.get("/registrations", requireAuth, requireRole(["super_admin", "club_admin"]), getPendingStudentRegistrations);
router.patch("/approve/:id", requireAuth, requireRole(["super_admin", "club_admin"]), approveStudentRegistration);
router.patch("/reject/:id", requireAuth, requireRole(["super_admin", "club_admin"]), rejectStudentRegistration);

export const adminApprovalRouter = Router();
adminApprovalRouter.get("/registrations", auth, requireRole("super_admin"), getPendingStudentRegistrations);
adminApprovalRouter.patch("/approve/:id", auth, requireRole("super_admin"), approveStudentRegistration);
adminApprovalRouter.patch("/reject/:id", auth, requireRole("super_admin"), rejectStudentRegistration);
adminApprovalRouter.get("/analytics", auth, requireRole("super_admin"), getAdminAnalytics);

export default router;