import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    dueDate: { type: Date, default: null },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'tasks' }
);

export default mongoose.model('Task', taskSchema);
