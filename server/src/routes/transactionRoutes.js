import { Router } from 'express';
import { createTransaction, getTransactions, getTransaction, updateTransaction, deleteTransaction } from '../controllers/transactionController.js';

const router = Router();
router.route('/').post(createTransaction).get(getTransactions);
router.route('/:id').get(getTransaction).patch(updateTransaction).delete(deleteTransaction);
export default router;
