import { Router } from 'express';
import { getStore, saveStore } from '../lib/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', requireAuth, (req, res) => {
  const notifications = getStore().notifications.filter((item) => item.userId === req.user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ notifications });
});
router.patch('/read-all', requireAuth, async (req, res) => {
  const notifications = getStore().notifications.filter((item) => item.userId === req.user.id);
  notifications.forEach((item) => { item.read = true; });
  await saveStore();
  res.json({ message: 'Semua notifikasi ditandai telah dibaca.' });
});
export default router;
