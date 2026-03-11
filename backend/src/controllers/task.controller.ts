import { Request, Response } from 'express';
import crypto from 'crypto';
import { tasks } from '../models/task.store';
import { Task } from '../models/task.model';

// GET /api/tasks
export const getAllTasks = (req: Request, res: Response): void => {
  const sorted = [...tasks].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
  res.status(200).json(sorted);
};

// GET /api/tasks/:id
export const getTaskById = (req: Request, res: Response): void => {
  const task = tasks.find((t) => t.id === req.params.id);
  if (!task) {
    res.status(404).json({ error: { message: 'Task not found', statusCode: 404 } });
    return;
  }
  res.status(200).json(task);
};

const VALID_STATUSES = ['pending', 'completed', 'done'] as const;
const VALID_PRIORITIES = ['low', 'medium', 'high'] as const;

function validateHighPriorityDueDate(priority: string | undefined, dueDate: string | undefined): string | null {
  if (priority === 'high') {
    if (!dueDate) {
      return "dueDate is required when priority is 'high'";
    }
    const due = new Date(dueDate);
    if (isNaN(due.getTime())) {
      return 'dueDate must be a valid date';
    }
    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    if (due < now || due > sevenDaysLater) {
      return "dueDate must be within the next 7 days when priority is 'high'";
    }
  }
  if (dueDate !== undefined) {
    const due = new Date(dueDate);
    if (isNaN(due.getTime())) {
      return 'dueDate must be a valid date';
    }
  }
  return null;
}

// POST /api/tasks
export const createTask = (req: Request, res: Response): void => {
  const { title, description, status, priority, dueDate } = req.body;

  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  const trimmedDescription = typeof description === 'string' ? description.trim() : '';

  if (!trimmedTitle || !trimmedDescription || !status) {
    res.status(400).json({
      error: { message: 'title, description, and status are required', statusCode: 400 },
    });
    return;
  }

  if (!VALID_STATUSES.includes(status)) {
    res.status(400).json({
      error: { message: "status must be 'pending', 'completed', or 'done'", statusCode: 400 },
    });
    return;
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    res.status(400).json({
      error: { message: "priority must be 'low', 'medium', or 'high'", statusCode: 400 },
    });
    return;
  }

  const dueDateError = validateHighPriorityDueDate(priority, dueDate);
  if (dueDateError) {
    res.status(400).json({ error: { message: dueDateError, statusCode: 400 } });
    return;
  }

  const newTask: Task = {
    id: crypto.randomUUID(),
    title: trimmedTitle,
    description: trimmedDescription,
    status,
    ...(priority !== undefined && { priority }),
    ...(dueDate !== undefined && { dueDate: new Date(dueDate) }),
    createdAt: new Date(),
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
};

// PUT /api/tasks/:id
export const updateTask = (req: Request, res: Response): void => {
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: { message: 'Task not found', statusCode: 404 } });
    return;
  }

  // Prevent updates on tasks with status 'done'
  if (tasks[index].status === 'done') {
    res.status(400).json({
      error: { message: "Cannot update a task that is already 'done'", statusCode: 400 },
    });
    return;
  }

  const { title, description, status, priority, dueDate } = req.body;

  if (title === undefined && description === undefined && status === undefined &&
      priority === undefined && dueDate === undefined) {
    res.status(400).json({
      error: { message: 'At least one field (title, description, status, priority, dueDate) must be provided', statusCode: 400 },
    });
    return;
  }

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    res.status(400).json({ error: { message: 'title must be a non-empty string', statusCode: 400 } });
    return;
  }

  if (description !== undefined && (typeof description !== 'string' || description.trim() === '')) {
    res.status(400).json({ error: { message: 'description must be a non-empty string', statusCode: 400 } });
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    res.status(400).json({
      error: { message: "status must be 'pending', 'completed', or 'done'", statusCode: 400 },
    });
    return;
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    res.status(400).json({
      error: { message: "priority must be 'low', 'medium', or 'high'", statusCode: 400 },
    });
    return;
  }

  const effectivePriority = priority !== undefined ? priority : tasks[index].priority;
  const effectiveDueDate = dueDate !== undefined ? dueDate : tasks[index].dueDate?.toISOString();
  const dueDateError = validateHighPriorityDueDate(effectivePriority, effectiveDueDate);
  if (dueDateError) {
    res.status(400).json({ error: { message: dueDateError, statusCode: 400 } });
    return;
  }

  tasks[index] = {
    ...tasks[index],
    ...(title !== undefined && { title: title.trim() }),
    ...(description !== undefined && { description: description.trim() }),
    ...(status !== undefined && { status }),
    ...(priority !== undefined && { priority }),
    ...(dueDate !== undefined && { dueDate: new Date(dueDate) }),
  };

  res.status(200).json(tasks[index]);
};

// DELETE /api/tasks/:id
export const deleteTask = (req: Request, res: Response): void => {
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: { message: 'Task not found', statusCode: 404 } });
    return;
  }

  tasks.splice(index, 1);
  res.status(204).send();
};
