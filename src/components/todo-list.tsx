"use client"

import type React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { TodoItem } from "./todo-item"
import { useTodoStore } from "@/lib/todo-store"
import { Todo } from "@/types/todo"
import { useState } from "react"

interface TodoListProps {
  todos: Todo[]
}

export function TodoList({ todos }: TodoListProps) {
  const { filter, categoryFilter, search, reorderTodos } = useTodoStore()
  const [draggedItem, setDraggedItem] = useState<number | null>(null)
  const [dragOverItem, setDragOverItem] = useState<number | null>(null)
  
  const safeTodos = Array.isArray(todos) ? todos : []

  const getEmptyMessage = () => {
    if (search.trim()) {
      return `No tasks found matching "${search}". Try adjusting your search or filters.`
    }
    if (filter === "all" && categoryFilter === "all") return "No tasks yet. Add one above!"
    if (filter === "active") return "No active tasks. Great job!"
    if (filter === "completed") return "No completed tasks yet."
    if (categoryFilter !== "all") return `No tasks in ${categoryFilter} category.`
    return "No tasks found."
  }

  const handleDragStart = (e: React.DragEvent, todoId: number) => {
    setDraggedItem(todoId)
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", todoId.toString())
  }

  const handleDragOver = (e: React.DragEvent, todoId: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDragOverItem(todoId)
  }

  const handleDragLeave = () => {
    setDragOverItem(null)
  }

  const handleDrop = async (e: React.DragEvent, targetId: number) => {
    e.preventDefault()
    setDragOverItem(null)
    
    if (draggedItem && draggedItem !== targetId) {
      await reorderTodos(draggedItem, targetId)
    }
    setDraggedItem(null)
  }

  if (safeTodos.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 sm:p-8 text-center">
          <div className="text-muted-foreground text-sm sm:text-base">{getEmptyMessage()}</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      {safeTodos.map((todo) => (
        <div
          key={todo.id}
          draggable
          onDragStart={(e) => handleDragStart(e, todo.id)}
          onDragOver={(e) => handleDragOver(e, todo.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, todo.id)}
          className={`transition-all duration-200 ${
            draggedItem === todo.id ? "opacity-50" : ""
          } ${
            dragOverItem === todo.id ? "border-2 border-dashed border-primary" : ""
          }`}
        >
          <TodoItem todo={todo} />
        </div>
      ))}
    </div>
  )
}