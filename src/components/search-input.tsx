"use client"

import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { useTodoStore } from "@/lib/todo-store"
import { useDebouncedCallback } from "use-debounce"
import { useState, useEffect } from "react"

export function SearchInput() {
  const { search, setSearch } = useTodoStore()
  const [localSearch, setLocalSearch] = useState(search)


  useEffect(() => {
    setLocalSearch(search)
  }, [search])

  
  const debouncedSetSearch = useDebouncedCallback(
    (value: string) => {
      setSearch(value)
    },
    300 // 300ms delay
  )

  const handleSearchChange = (value: string) => {
    setLocalSearch(value)
    debouncedSetSearch(value)
  }

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder="Search todos..."
        value={localSearch}
        onChange={(e) => handleSearchChange(e.target.value)}
        className="pl-10 h-10 sm:h-11 text-sm sm:text-base"
      />
    </div>
  )
}
