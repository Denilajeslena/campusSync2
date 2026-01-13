import mongoose, { Document, Schema } from "mongoose";

export interface IAnalytics extends Document {
  type: string;
  data: any;
}

const AnalyticsSchema: Schema = new Schema({
  type: {
    type: String,
    required: true
  },
  data: {
    type: Schema.Types.Mixed,
    required: true
  }
}, {
  timestamps: true
});

export default mongoose.model<IAnalytics>("Analytics", AnalyticsSchema);