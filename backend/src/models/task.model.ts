export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed' | 'done';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
  createdAt: Date;
}
