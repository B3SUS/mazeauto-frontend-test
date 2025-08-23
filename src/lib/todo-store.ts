import { create } from "zustand/react";
import { Todo } from "@/types/todo";
import { persist } from "zustand/middleware";

const API_URL=process.env.NEXT_PUBLIC_API_BASE_URL

interface TodoStore {
  todos: Todo[];
  categories: Category[];
  filter: "all" | "active" | "completed";
  categoryFilter: string;
  sortDirection: "asc" | "desc";
  search: string;
  isLoading: boolean;
  error: Error | null;

  fetchTodos: () => Promise<void>;
  addTodo: (name: string, priority: number, categoryId: number, dueDate?: Date) => Promise<void>;
  toggleTodo: (id: number) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  reorderTodos: (draggedId: number, targetId: number) => Promise<void>;
  setFilter: (filter: "all" | "active" | "completed") => void;
  setCategoryFilter: (category: string) => void;
  setSortDirection: (direction: "asc" | "desc") => void;
  setSearch: (search: string) => void;
  addCategory: (name: string) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
}

export interface Category {
  id: number
  name: string;
}


const reorderTodosClientSide = (todos: Todo[], draggedId: number, targetId: number): Todo[] => {
  const draggedIndex = todos.findIndex(t => t.id === draggedId);
  const targetIndex = todos.findIndex(t => t.id === targetId);

  if (draggedIndex === -1 || targetIndex === -1) {
    console.warn('Could not find dragged or target todo');
    return todos;
  }

  const newTodos = [...todos];
  const [draggedTodo] = newTodos.splice(draggedIndex, 1);
  newTodos.splice(targetIndex, 0, draggedTodo);

  return newTodos.map((todo, index) => ({
    ...todo,
    order: index + 1
  }));
};

export const useTodoStore = create<TodoStore>()(
  persist(
    (set, get) => ({
      todos: [],
      categories: [],
      filter: "all",
      categoryFilter: "all",
      sortDirection: "asc",
      search: "",
      isLoading: false,
      error: null,

      fetchTodos: async () => {
        set({ isLoading: true, error: null });
        try {
          const [todosRes, catsRes] = await Promise.all([
            fetch(`${API_URL}/todos`),
            fetch(`${API_URL}/category`),
          ]);

          const todosData = await todosRes.json();
          const catsData = await catsRes.json();

          set({
            todos: todosData.map((t: any) => ({
              id: t.id,
              name: t.name,
              completed: t.completed,
              priority: t.priority,
              categoryId: t.categoryId,
              order: t.order,
              createdAt: new Date(t.createdAt),
              dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
            })),
            categories: catsData,
            isLoading: false,
          });
        } catch (e: any) {
          set({ error: e.message, isLoading: false });
        }
      },

      addTodo: async (name, priority, categoryId, dueDate) => {
        set({ isLoading: true, error: null });
        try {
          const res = await fetch(`${API_URL}/todos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, priority, categoryId, dueDate }),
          });
          const newTodoData = await res.json();
          const newTodo: Todo = {
            id: newTodoData.id,
            name: newTodoData.name,
            completed: newTodoData.completed,
            priority: newTodoData.priority,
            categoryId: newTodoData.categoryId,
            order: newTodoData.order,
            createdAt: new Date(newTodoData.createdAt),
            dueDate: newTodoData.dueDate ? new Date(newTodoData.dueDate) : undefined,
          };
          set({ todos: [...get().todos, newTodo] });
        } catch (e: any) {
          set({ error: e.message, isLoading: false });
        }
      },

      toggleTodo: async (id) => {
        const todo = get().todos.find((t) => t.id === id);
        if (!todo) return;
        try {
          const res = await fetch(`${API_URL}/todos/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed: !todo.completed }),
          });
          const updatedTodoData = await res.json();
          const updatedTodo: Todo = {
            id: updatedTodoData.id,
            name: updatedTodoData.name,
            completed: updatedTodoData.completed,
            priority: updatedTodoData.priority,
            categoryId: updatedTodoData.categoryId,
            order: updatedTodoData.order,
            createdAt: new Date(updatedTodoData.createdAt),
            dueDate: updatedTodoData.dueDate ? new Date(updatedTodoData.dueDate) : undefined,
          };
          set({
            todos: get().todos.map((t) => (t.id === id ? updatedTodo : t)),
          });
        } catch (e: any) {
          set({ error: e.message });
        }
      },

      deleteTodo: async (id) => {
        try {
          await fetch(`${API_URL}/todos/${id}`, { method: "DELETE" });
          set({ todos: get().todos.filter((t) => t.id !== id) });
        } catch (e: any) {
          set({ error: e.message });
        }
      },

      reorderTodos: async (draggedId, targetId) => {
        try {
          const res = await fetch(`${API_URL}/todos/reorder`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ draggedId, targetId }),
          });

          if (!res.ok) {
            console.warn(`Reorder API failed (${res.status}): ${res.statusText}. Using client-side fallback.`);

            const { todos } = get();
            const reorderedTodos = reorderTodosClientSide(todos, draggedId, targetId);
            set({ todos: reorderedTodos });
            return;
          }

          const updatedTodos = await res.json();

          if (Array.isArray(updatedTodos)) {
            const mappedTodos: Todo[] = updatedTodos.map((t: any) => ({
              id: t.id,
              name: t.name,
              completed: t.completed,
              priority: t.priority,
              categoryId: t.categoryId,
              order: t.order,
              createdAt: new Date(t.createdAt),
              dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
            }));
            set({ todos: mappedTodos });
          } else {
            console.error('Invalid response from reorder API:', updatedTodos);
            get().fetchTodos();
          }
        } catch (e: any) {
          console.warn('Reorder API error, using client-side fallback:', e.message);
          const { todos } = get();
          const reorderedTodos = reorderTodosClientSide(todos, draggedId, targetId);
          set({ todos: reorderedTodos });
        }
      },

      setFilter: (filter) => set({ filter }),

      setCategoryFilter: (category) => set({ categoryFilter: category }),

      setSortDirection: (direction) => set({ sortDirection: direction }),

      setSearch: (search) => set({ search }),

      addCategory: async (name) => {
        try {
          const res = await fetch(`${API_URL}/category`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
          });
          const cat = await res.json();
          set({ categories: [...get().categories, cat] });
        } catch (e: any) {
          set({ error: e.message });
        }
      },

      deleteCategory: async (id) => {
        try {
          await fetch(`${API_URL}/category/${id}`, { method: "DELETE" });
          set({
            categories: get().categories.filter((c) => c.id !== id),
            todos: get().todos.filter((t) => t.categoryId !== id),
          });
        } catch (e: any) {
          set({ error: e.message });
        }
      },
    }),
    {
      name: "todo-store",
      partialize: (state: TodoStore) => ({
        todos: state.todos,
        categories: state.categories,
        filter: state.filter,
        categoryFilter: state.categoryFilter,
        sortDirection: state.sortDirection,
        search: state.search
      })
    }
  )
);