import { Router } from 'express';
import mongoose from 'mongoose';
import auth from '../middleware/auth.js';
import Task from '../models/Task.js';

const router = Router();
router.use(auth);

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function parseTask(body, { partial }) {
  const errors = {};
  const data = {};
  body = body && typeof body === 'object' ? body : {};

  if (!partial || has(body, 'title')) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) errors.title = 'Title is required';
    else if (title.length > 100) errors.title = 'Title must be 100 characters or fewer';
    else data.title = title;
  }
  if (has(body, 'description')) {
    const d = body.description == null ? '' : body.description;
    if (typeof d !== 'string') errors.description = 'Description must be text';
    else if (d.trim().length > 500) errors.description = 'Description must be 500 characters or fewer';
    else data.description = d.trim();
  }
  if (has(body, 'dueDate')) {
    if (body.dueDate === null || body.dueDate === '') data.dueDate = null;
    else if (typeof body.dueDate !== 'string' || Number.isNaN(Date.parse(body.dueDate))) errors.dueDate = 'Due date is not a valid date';
    else data.dueDate = new Date(body.dueDate);
  }
  if (has(body, 'isCompleted')) {
    if (typeof body.isCompleted !== 'boolean') errors.isCompleted = 'isCompleted must be true or false';
    else data.isCompleted = body.isCompleted;
  }
  if (partial && !Object.keys(errors).length && !Object.keys(data).length) {
    errors.body = 'Provide at least one field to update';
  }
  return { errors, data };
}

const invalid = (res, errors) => res.status(400).json({ message: 'Please fix the highlighted fields', errors });
const notFound = (res) => res.status(404).json({ message: 'Task not found' });

router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ tasks });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = parseTask(req.body, { partial: false });
    if (Object.keys(errors).length) return invalid(res, errors);
    const task = await Task.create({ ...data, userId: req.userId });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const { errors, data } = parseTask(req.body, { partial: true });
    if (Object.keys(errors).length) return invalid(res, errors);
    const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $set: data }, { new: true, runValidators: true });
    if (!task) return notFound(res);
    res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task) return notFound(res);
    res.status(200).json({ message: 'Task deleted', id: task._id });
  } catch (err) {
    next(err);
  }
});

export default router;
