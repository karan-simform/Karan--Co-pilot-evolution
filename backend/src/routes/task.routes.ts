import { Router } from 'express';
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/task.controller';

const router = Router();

// GET    /api/tasks        - Retrieve all tasks
router.get('/', getAllTasks);

// GET    /api/tasks/:id    - Retrieve a single task by ID
router.get('/:id', getTaskById);

// POST   /api/tasks        - Create a new task
router.post('/', createTask);

// PUT    /api/tasks/:id    - Update an existing task by ID
router.put('/:id', updateTask);

// DELETE /api/tasks/:id    - Delete a task by ID
router.delete('/:id', deleteTask);

export default router;
