import { StudentRegistrationRecord, DepartmentSettings, User } from '../types/auth';

const API_BASE = '/api';

export interface AccessLogEntry {
  id?: string;
  _id?: string;
  sessionId: string;
  action: 'page_view' | 'registration_submit';
  path: string;
  userRole: string;
  ipAddress: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  browser: string;
  os: string;
  language: string;
  referrer?: string;
  createdAt: string;
}

export function getVisitorId(): string {
  try {
    const key = 'ft_visitor_id';
    let vid = localStorage.getItem(key);
    if (!vid) {
      vid = 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem(key, vid);
    }
    return vid;
  } catch {
    return 'v-anon';
  }
}

export const api = {
  // 1. Student Registrations
  createRegistration: async (data: Partial<StudentRegistrationRecord>): Promise<StudentRegistrationRecord> => {
    const res = await fetch(`${API_BASE}/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to submit registration');
    return res.json();
  },

  // 2. Departments
  getDepartments: async (): Promise<Record<string, DepartmentSettings>> => {
    const res = await fetch(`${API_BASE}/departments`);
    if (!res.ok) throw new Error('Failed to fetch departments');
    return res.json();
  },

  // 3. Global Announcement
  getAnnouncement: async () => {
    const res = await fetch(`${API_BASE}/announcement`);
    if (!res.ok) throw new Error('Failed to fetch announcement');
    return res.json();
  },

  // 4. Contact Inquiries & Believers' Feedback
  sendContactMessage: async (data: { name: string; contactInfo: string; subject: string; message: string; departmentId?: string }) => {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },

  // 5. Website Access Logs
  logAccess: async (payload: {
    action: AccessLogEntry['action'];
    path: string;
    user?: User | null;
    language?: string;
  }): Promise<void> => {
    try {
      const sessionId = getVisitorId();
      await fetch(`${API_BASE}/access-logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-visitor-id': sessionId
        },
        body: JSON.stringify({
          action: payload.action,
          path: payload.path,
          sessionId,
          userRole: 'guest',
          language: payload.language || 'am',
          referrer: typeof document !== 'undefined' ? document.referrer : ''
        })
      });
    } catch {
      // Never disrupt user navigation if access logging fails
    }
  }
};
