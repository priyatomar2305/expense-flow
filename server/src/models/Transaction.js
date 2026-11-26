import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, trim: true, minlength: 1, maxlength: 40 },
  description: { type: String, trim: true, maxlength: 240, default: '' },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other', ''],
    default: ''
  },
  date: { type: Date, required: true }
}, { timestamps: true });

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, category: 1 });

export default mongoose.model('Transaction', transactionSchema);
