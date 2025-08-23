export interface Todo {
  id: number;
  name: string;
  completed: boolean;
  createdAt: Date;
  priority: number;
  categoryId: number;
  dueDate?: Date;
  order: number;
}