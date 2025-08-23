"use client";

import type React from "react";
import { useEffect } from "react";
import { useTodoStore } from "@/lib/todo-store";
import { AddTodoModal } from "@/components/add-todo-modal";
import { FilterControls } from "@/components/filter-controls";
import { TodoList } from "@/components/todo-list";
import { SearchInput } from "@/components/search-input";

export default function TodoApp() {
  const {
    todos,
    categories,
    filter,
    categoryFilter,
    sortDirection,
    search,
    isLoading,
    fetchTodos,
    setFilter,
    setCategoryFilter,
    setSortDirection,
  } = useTodoStore();

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const getFilteredTodos = () => {

    if (!Array.isArray(todos)) {
      console.warn('Todos is not an array:', todos);
      return [];
    }


    if (!Array.isArray(categories)) {
      console.warn('Categories is not an array:', categories);
      return [];
    }

    return todos
      .filter((todo) => {

        if (search.trim()) {
          const searchLower = search.toLowerCase();
          const category = categories.find(c => c.id === todo.categoryId);
          return (
            todo.name.toLowerCase().includes(searchLower) ||
            category?.name.toLowerCase().includes(searchLower) ||
            todo.priority.toString().includes(searchLower)
          );
        }
        return true;
      })
      .filter((todo) => {
        if (filter === "active") return !todo.completed;
        if (filter === "completed") return todo.completed;
        return true;
      })
      .filter((todo) => {
        if (categoryFilter === "all") return true;
        const category = categories.find(c => c.id === todo.categoryId);
        return category?.name === categoryFilter;
      })
      .sort((a, b) => {
        const prioritySort = sortDirection === "asc" ? a.priority - b.priority : b.priority - a.priority;
        if (prioritySort !== 0) return prioritySort;

        return a.order - b.order;
      });
  };

  const toggleSortDirection = () => {
    setSortDirection(sortDirection === "asc" ? "desc" : "asc");
  };

  const filteredTodos = getFilteredTodos();
  const completedCount = todos.filter((todo) => todo.completed).length;
  const activeCount = todos.length - completedCount;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-4 sm:py-8 max-w-2xl">

        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">Todo List</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Stay organized and productive</p>
        </div>


        <div className="mb-4 sm:mb-6 text-center">
          <AddTodoModal/>
        </div>


        <div className="mb-4 sm:mb-6">
          <SearchInput />
        </div>


        <div className="mb-4 sm:mb-6">
          <FilterControls
            totalCount={todos.length}
            activeCount={activeCount}
            completedCount={completedCount}
            onFilterChange={setFilter}
            onCategoryFilterChange={setCategoryFilter}
            onSortDirectionToggle={toggleSortDirection}
          />
        </div>


        {isLoading && todos.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading todos...</p>
          </div>
        ) : (
          
          <TodoList todos={filteredTodos} />
        )}


        {todos.length > 0 && (
          <div className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-muted-foreground">
            {completedCount > 0 && (
              <p>
                You've completed {completedCount} of {todos.length} tasks!
              </p>
            )}
            {search.trim() && (
              <p className="mt-2">
                Showing {filteredTodos.length} of {todos.length} tasks matching "{search}"
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
