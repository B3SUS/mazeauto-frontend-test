"use client"

import { Button } from "@/components/ui/button"
import { ArrowUpDown } from "lucide-react"
import { useTodoStore } from "@/lib/todo-store";

interface FilterControlsProps {
  totalCount: number
  activeCount: number
  completedCount: number
  onFilterChange: (filter: "all" | "active" | "completed") => void
  onCategoryFilterChange: (category: string) => void
  onSortDirectionToggle: () => void
}

export function FilterControls({
  totalCount,
  activeCount,
  completedCount,
  onFilterChange,
  onCategoryFilterChange,
  onSortDirectionToggle,
}: FilterControlsProps) {
  const { filter, categoryFilter, sortDirection, categories } = useTodoStore()

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-2 sm:pb-0">
          <Button 
            variant={filter === "all" ? "default" : "outline"} 
            onClick={() => onFilterChange("all")} 
            size="sm"
            className="flex-shrink-0 text-xs sm:text-sm px-3 sm:px-4 h-8 sm:h-9 cursor-pointer"
          >
            All ({totalCount})
          </Button>
          <Button
            variant={filter === "active" ? "default" : "outline"}
            onClick={() => onFilterChange("active")}
            size="sm"
            className="flex-shrink-0 text-xs sm:text-sm px-3 sm:px-4 h-8 sm:h-9 cursor-pointer"
          >
            Active ({activeCount})
          </Button>
          <Button
            variant={filter === "completed" ? "default" : "outline"}
            onClick={() => onFilterChange("completed")}
            size="sm"
            className="flex-shrink-0 text-xs sm:text-sm px-3 sm:px-4 h-8 sm:h-9 cursor-pointer"
          >
            Completed ({completedCount})
          </Button>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onSortDirectionToggle}
          className="flex-shrink-0 text-xs sm:text-sm px-3 sm:px-4 h-8 sm:h-9 cursor-pointer"
        >
          <ArrowUpDown className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
          Priority {sortDirection === "asc" ? "↑" : "↓"}
        </Button>
      </div>
      
      <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-2 sm:pb-0">
        <Button
          variant={categoryFilter === "all" ? "default" : "outline"}
          onClick={() => onCategoryFilterChange("all")}
          size="sm"
          className="flex-shrink-0 text-xs sm:text-sm px-3 sm:px-4 h-8 sm:h-9 cursor-pointer"
        >
          All Categories
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={categoryFilter === cat.name ? "default" : "outline"}
            onClick={() => onCategoryFilterChange(cat.name)}
            size="sm"
            className="flex-shrink-0 text-xs sm:text-sm px-3 sm:px-4 h-8 sm:h-9 cursor-pointer"
          >
            {cat.name}
          </Button>
        ))}
      </div>
    </div>
  )
}
