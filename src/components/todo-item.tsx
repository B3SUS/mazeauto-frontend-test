"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Trash2, CheckCircle2, Circle, GripVertical, Calendar, Clock } from "lucide-react"
import { useTodoStore } from "@/lib/todo-store"
import { Todo } from "@/types/todo"

interface TodoItemProps {
  todo: Todo
}

export function TodoItem({ todo }: TodoItemProps) {
  const { toggleTodo, deleteTodo, categories } = useTodoStore()
  
  const category = categories.find(c => c.id === todo.categoryId)

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return "text-red-500"
    if (priority >= 6) return "text-orange-500"
    if (priority >= 4) return "text-yellow-600"
    return "text-green-500"
  }

  const getTimeLeft = (dueDate: Date) => {
    const now = new Date()
    const diff = dueDate.getTime() - now.getTime()

    if (diff < 0) return "Overdue"

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (days > 0) return `${days}d left`
    if (hours > 0) return `${hours}h left`
    return "Due soon"
  }

  const getTimeLeftColor = (dueDate: Date) => {
    const now = new Date()
    const diff = new Date(dueDate).getTime() - now.getTime()
    const hours = diff / (1000 * 60 * 60)

    if (diff < 0) return "text-red-500"
    if (hours < 24) return "text-orange-500"
    if (hours < 72) return "text-yellow-600"
    return "text-green-500"
  }

  return (
    <Card
      className={`transition-all duration-200 hover:shadow-md ${
        todo.completed ? "bg-muted/50" : "bg-card"
      }`}
    >
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start gap-2 sm:gap-3">
          
          <div className="flex-shrink-0 cursor-grab active:cursor-grabbing hover:bg-muted/50 p-1 rounded transition-colors mt-1">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>

          <button 
            onClick={() => toggleTodo(todo.id)} 
            className="flex-shrink-0 transition-colors hover:text-primary p-1 rounded mt-1 cursor-pointer"
          >
            {todo.completed ? (
              <CheckCircle2 className="h-5 w-5 text-primary" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
              <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                <span className={`text-xs font-semibold px-2 py-1 rounded ${getPriorityColor(todo.priority)} bg-muted`}>
                  P{todo.priority}
                </span>
                <span className="text-xs px-2 py-1 rounded bg-primary/10 text-primary">
                  {category?.name || 'Unknown'}
                </span>
              </div>
              <p
                className={`text-sm font-medium transition-all break-words ${
                  todo.completed ? "line-through text-muted-foreground" : "text-foreground"
                }`}
              >
                {todo.name}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span className="hidden sm:inline">{new Date(todo.createdAt).toLocaleDateString()}</span>
                <span className="sm:hidden">{new Date(todo.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              {todo.dueDate && (
                <div className={`flex items-center gap-1 ${getTimeLeftColor(new Date(todo.dueDate))}`}>
                  <Clock className="h-3 w-3" />
                  <span className="hidden sm:inline">{new Date(todo.dueDate).toLocaleDateString()}</span>
                  <span className="sm:hidden">{new Date(todo.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  <span className="font-medium">({getTimeLeft(new Date(todo.dueDate))})</span>
                </div>
              )}
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteTodo(todo.id)}
            className="flex-shrink-0 text-muted-foreground hover:text-destructive p-2 h-auto cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
