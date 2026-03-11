import { Task } from './task.model';

export const tasks: Task[] = [
  {
    id: '1',
    title: 'Set up project',
    description: 'Initialize the backend project structure with Express and TypeScript',
    status: 'completed',
    createdAt: new Date('2026-03-01T09:00:00Z'),
  },
  {
    id: '2',
    title: 'Build REST API',
    description: 'Create CRUD endpoints for task management',
    status: 'pending',
    createdAt: new Date('2026-03-11T10:00:00Z'),
  },
];
