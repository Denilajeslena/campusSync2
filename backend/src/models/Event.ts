import mongoose, { Schema, Document } from "mongoose";

export interface IEvent extends Document {
  title: string;
  description: string;
  category?: string;
  date: Date;
  startTime: string;
  endTime: string;
  location: string;
  venue: string;
  capacity: number;
  maxParticipants?: number;
  status: string;
  createdBy: mongoose.Types.ObjectId;
  club: mongoose.Types.ObjectId;
  clubId: mongoose.Types.ObjectId;
  registrations?: mongoose.Types.ObjectId[];
  isMembersOnly?: boolean;

  
  // Approval workflow fields
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  rejectionReason?: string;
  
  // File upload fields
  permissionDoc?: string;
  poster?: string;

  // Attendance QR fields
  qrToken?: string | null;
  qrActive?: boolean;
  qrExpiresAt?: Date | null;
  attendanceEndAt?: Date | null;
  qrSessionId?: string | null;

  // Event Code (unique identifier)
  eventCode: string;
}

const eventSchema = new Schema<IEvent>({
  club: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Club",
    required: true
  },
  clubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Club",
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  category: {
    type: String,
    enum: ["Workshop", "Competition", "Seminar", "Social", "Cultural", "Technical", "Sports", "Other"],
    default: "Other"
  },
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  location: {
    type: String,
    default: ""
  },
  venue: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    default: 0
  },
  maxParticipants: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "completed"],
    default: "pending"
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  registrations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],
  
  // Approval workflow
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  reviewedAt: {
    type: Date
  },
  rejectionReason: {
    type: String
  },
  
  // File uploads
  permissionDoc: {
    type: String
  },
  poster: {
    type: String
  },

  // QR Attendance
  qrToken: {
    type: String,
    default: null
  },
  qrActive: {
    type: Boolean,
    default: false
  },
  qrExpiresAt: {
    type: Date,
    default: null
  },
  attendanceEndAt: {
    type: Date,
    default: null
  },
  qrSessionId: {
    type: String,
    default: null
  },
  isMembersOnly: {
  type: Boolean,
  default: false
},


  // Event Code (unique identifier)
  eventCode: {
    type: String,
    unique: true,
    required: true
  }
}, {
  timestamps: true
});

// Automatically deactivate QR if expired
eventSchema.pre<IEvent>('save', function (next) {
  const now = new Date();
  
  // Auto-expire QR if past expiry time
  if (this.qrExpiresAt && now > this.qrExpiresAt) {
    this.qrActive = false;
    this.qrToken = null;
  }
  
  // Auto-deactivate if attendanceEndAt is in the past
  if (this.attendanceEndAt && this.attendanceEndAt < now) {
    this.qrActive = false;
  }
  
  next();
});

const Event = mongoose.model<IEvent>("Event", eventSchema);
export default Event;