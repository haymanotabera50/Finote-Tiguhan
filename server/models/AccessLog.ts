import mongoose, { Schema, Document } from 'mongoose';

export type AccessAction =
  | 'page_view'
  | 'portal_open'
  | 'login_success'
  | 'login_failed'
  | 'signup'
  | 'registration_submit';

export interface IAccessLog extends Document {
  sessionId: string;
  action: AccessAction;
  path: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userRole: string;
  departmentId?: string;
  ipAddress: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  browser: string;
  os: string;
  userAgent: string;
  language: string;
  referrer?: string;
  createdAt: Date;
}

const AccessLogSchema: Schema = new Schema({
  sessionId: { type: String, required: true, index: true },
  action: {
    type: String,
    enum: ['page_view', 'portal_open', 'login_success', 'login_failed', 'signup', 'registration_submit'],
    default: 'page_view',
    index: true
  },
  path: { type: String, default: '/' },
  userId: { type: String },
  userName: { type: String },
  userEmail: { type: String, lowercase: true, trim: true },
  userRole: { type: String, default: 'guest', index: true },
  departmentId: { type: String },
  ipAddress: { type: String, default: 'unknown' },
  deviceType: { type: String, enum: ['Mobile', 'Tablet', 'Desktop'], default: 'Desktop' },
  browser: { type: String, default: 'Unknown' },
  os: { type: String, default: 'Unknown' },
  userAgent: { type: String, default: '' },
  language: { type: String, default: 'am' },
  referrer: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now, index: true }
});

export const AccessLog: mongoose.Model<IAccessLog> =
  (mongoose.models.AccessLog as mongoose.Model<IAccessLog>) ||
  mongoose.model<IAccessLog>('AccessLog', AccessLogSchema);
