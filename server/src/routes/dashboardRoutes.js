import { Router } from 'express';
import { summary, weekly, monthly } from '../controllers/dashboardController.js';

const router = Router();
router.get('/summary', summary);
router.get('/weekly', weekly);
router.get('/monthly', monthly);
export default router;
