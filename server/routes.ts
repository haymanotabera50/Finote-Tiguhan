import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { isConnectedToMongoDB } from './db.js';
import { StudentRegistration } from './models/StudentRegistration.js';
import { DepartmentSetting } from './models/DepartmentSetting.js';
import { Announcement } from './models/Announcement.js';
import { ContactMessage } from './models/ContactMessage.js';
import { AccessAction } from './models/AccessLog.js';
import { readLocalStore, writeLocalStore } from './localStore.js';
import { recordAccessEvent } from './accessTracker.js';

export const apiRouter = Router();

// ----------------------------------------------------
// 0. API ROOT & STATS
// ----------------------------------------------------
apiRouter.get('/', (_req: Request, res: Response) => {
  return res.json({
    status: 'online',
    name: 'Finote Teguhan Sunday School API',
    version: '1.0.0',
    database: {
      connected: isConnectedToMongoDB,
      engine: isConnectedToMongoDB ? 'MongoDB Atlas / Server' : 'Local Document Store (server/data/store.json)'
    },
    endpoints: {
      health: 'GET /api/health',
      registrations: 'POST /api/registrations',
      departments: 'GET /api/departments',
      announcement: 'GET /api/announcement',
      contact: 'POST /api/contact'
    }
  });
});

apiRouter.get('/stats', async (_req: Request, res: Response) => {
  try {
    if (isConnectedToMongoDB) {
      const [totalRegs, pendingRegs, approvedRegs, contactCount, ann] = await Promise.all([
        StudentRegistration.countDocuments(),
        StudentRegistration.countDocuments({ status: 'pending' }),
        StudentRegistration.countDocuments({ status: { $in: ['approved', 'enrolled'] } }),
        ContactMessage.countDocuments(),
        Announcement.findOne()
      ]);
      return res.json({
        database: { connected: true, name: 'MongoDB Atlas' },
        registrations: {
          total: totalRegs,
          pending: pendingRegs,
          approved: approvedRegs
        },
        contactCount,
        announcement: ann || { enabled: false }
      });
    } else {
      const store = readLocalStore();
      const totalRegs = store.registrations.length;
      const pendingRegs = store.registrations.filter(r => r.status === 'pending').length;
      const approvedRegs = store.registrations.filter(r => r.status === 'approved' || r.status === 'enrolled').length;
      return res.json({
        database: { connected: false, name: 'Local Document Store' },
        registrations: {
          total: totalRegs,
          pending: pendingRegs,
          approved: approvedRegs
        },
        contactCount: store.contactMessages?.length || 0,
        announcement: store.announcement
      });
    }
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ----------------------------------------------------
// 1. STUDENT REGISTRATIONS
// ----------------------------------------------------
apiRouter.post('/registrations', async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const regCode = data.regCode || ('FT-' + Math.floor(100000 + Math.random() * 900000));

    if (isConnectedToMongoDB) {
      const record = await StudentRegistration.create({
        ...data,
        regCode,
        registeredAt: new Date()
      });
      await recordAccessEvent({
        req,
        action: 'registration_submit',
        path: '/api/registrations',
        userName: data.fullName ? String(data.fullName) : undefined,
        userEmail: data.email ? String(data.email) : undefined,
        userRole: 'guest',
        departmentId: data.departmentId ? String(data.departmentId) : undefined
      });
      return res.status(201).json(record);
    } else {
      const store = readLocalStore();
      const newRec = {
        id: "reg-" + Date.now(),
        ...data,
        regCode,
        status: data.status || 'pending',
        registeredAt: new Date().toISOString().split('T')[0]
      };
      store.registrations.unshift(newRec);
      writeLocalStore(store);
      await recordAccessEvent({
        req,
        action: 'registration_submit',
        path: '/api/registrations',
        userName: data.fullName ? String(data.fullName) : undefined,
        userEmail: data.email ? String(data.email) : undefined,
        userRole: 'guest',
        departmentId: data.departmentId ? String(data.departmentId) : undefined
      });
      return res.status(201).json(newRec);
    }
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ----------------------------------------------------
// 2. DEPARTMENT SETTINGS
// ----------------------------------------------------
apiRouter.get('/departments', async (_req: Request, res: Response) => {
  try {
    if (isConnectedToMongoDB) {
      const settings = await DepartmentSetting.find();
      const map: Record<string, unknown> = {};
      settings.forEach(s => { map[s.deptId] = s; });
      return res.json(map);
    } else {
      const store = readLocalStore();
      return res.json(store.departmentSettings);
    }
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ----------------------------------------------------
// 3. GLOBAL PARISH ANNOUNCEMENT
// ----------------------------------------------------
apiRouter.get('/announcement', async (_req: Request, res: Response) => {
  try {
    if (isConnectedToMongoDB) {
      const ann = await Announcement.findOne().sort({ updatedAt: -1 });
      return res.json(ann || {});
    } else {
      const store = readLocalStore();
      return res.json(store.announcement);
    }
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ----------------------------------------------------
// 4. CONTACT MESSAGES / FEEDBACK
// ----------------------------------------------------
apiRouter.post('/contact', async (req: Request, res: Response) => {
  try {
    const { name, contactInfo, subject, message, departmentId } = req.body;
    if (!name || !contactInfo || !message) {
      return res.status(400).json({ error: 'Missing required contact fields' });
    }

    if (isConnectedToMongoDB) {
      const msg = await ContactMessage.create({
        name,
        contactInfo,
        subject: subject || 'አጠቃላይ አስተያየትና ጥያቄ',
        message,
        departmentId: departmentId || 'general',
        status: 'unread',
        createdAt: new Date()
      });
      return res.status(201).json(msg);
    } else {
      const store = readLocalStore();
      const msg = {
        id: "msg-" + Date.now(),
        name,
        contactInfo,
        subject: subject || 'አጠቃላይ አስተያየትና ጥያቄ',
        message,
        departmentId: departmentId || 'general',
        status: 'unread',
        createdAt: new Date().toISOString()
      };
      if (!store.contactMessages) store.contactMessages = [];
      store.contactMessages.unshift(msg);
      writeLocalStore(store);
      return res.status(201).json(msg);
    }
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

apiRouter.get('/contact', async (_req: Request, res: Response) => {
  try {
    if (isConnectedToMongoDB) {
      const messages = await ContactMessage.find().sort({ createdAt: -1 });
      return res.json(messages);
    } else {
      const store = readLocalStore();
      return res.json(store.contactMessages || []);
    }
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

apiRouter.patch('/contact/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    if (isConnectedToMongoDB) {
      try {
        let msg = null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          msg = await ContactMessage.findById(id);
        }
        if (!msg) {
          msg = await ContactMessage.findOne({ id }).catch(() => null);
        }
        if (msg) {
          msg.status = status;
          await msg.save();
          return res.json(msg);
        }
      } catch (e) {
        // continue to local store fallback
      }
    }

    const store = readLocalStore();
    const msg = (store.contactMessages || []).find(m => m.id === id || (m._id as string) === id);
    if (!msg) {
      return res.status(404).json({ error: 'Message not found' });
    }
    msg.status = status;
    writeLocalStore(store);
    return res.json(msg);
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

apiRouter.delete('/contact/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let deleted = false;

    if (isConnectedToMongoDB) {
      try {
        if (mongoose.Types.ObjectId.isValid(id)) {
          const resMongo = await ContactMessage.findByIdAndDelete(id);
          if (resMongo) deleted = true;
        }
        if (!deleted) {
          const resMongo2 = await ContactMessage.findOneAndDelete({ id }).catch(() => null);
          if (resMongo2) deleted = true;
        }
      } catch (e) {}
    }

    const store = readLocalStore();
    const initialLength = (store.contactMessages || []).length;
    store.contactMessages = (store.contactMessages || []).filter(m => m.id !== id && (m._id as string) !== id);
    if (store.contactMessages.length !== initialLength) {
      writeLocalStore(store);
      deleted = true;
    }

    if (deleted) {
      return res.json({ success: true, id });
    }
    return res.status(404).json({ error: 'Message not found' });
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ----------------------------------------------------
// 6. WEBSITE ACCESS LOGS & VISITOR MONITORING (LEADERSHIP & AUDIT)
// ----------------------------------------------------
apiRouter.post('/access-logs', async (req: Request, res: Response) => {
  try {
    const allowedActions: AccessAction[] = ['page_view', 'registration_submit'];
    const requestedAction = String(req.body?.action || 'page_view') as AccessAction;
    const action: AccessAction = allowedActions.includes(requestedAction) ? requestedAction : 'page_view';

    const logEntry = await recordAccessEvent({
      req,
      action,
      path: req.body?.path ? String(req.body.path).slice(0, 200) : '/',
      sessionId: req.body?.sessionId ? String(req.body.sessionId).slice(0, 100) : undefined,
      userRole: 'guest',
      language: req.body?.language ? String(req.body.language) : 'am',
      referrer: req.body?.referrer ? String(req.body.referrer) : ''
    });

    return res.status(201).json({ ok: true, id: logEntry?.id || logEntry?._id || null });
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message });
  }
});
