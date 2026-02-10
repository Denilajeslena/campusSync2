import mongoose, { Schema, Document } from 'mongoose';

export interface IClubRegistration extends Document {
  studentId: mongoose.Types.ObjectId;
  clubId: mongoose.Types.ObjectId;
  status: 'Pending' | 'Approved' | 'Rejected';
  registeredAt: Date;
}

const ClubRegistrationSchema: Schema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  clubId: { type: Schema.Types.ObjectId, ref: 'Club', required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  registeredAt: { type: Date, default: Date.now }
});

export default mongoose.model<IClubRegistration>('ClubRegistration', ClubRegistrationSchema);
