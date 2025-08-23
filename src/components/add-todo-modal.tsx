"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useTodoStore } from "@/lib/todo-store";

export function AddTodoModal() {
  const { categories, addTodo, addCategory } = useTodoStore();
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    priority: 5,
    category: "Personal",
    dueDate: ""
  });

  const [newCategory, setNewCategory] = useState("");

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const categoryObj = categories.find((c) => c.name === formData.category);
    if (!formData.name.trim() || !categoryObj) return;

    await addTodo(
      formData.name,
      formData.priority,
      categoryObj.id,
      formData.dueDate ? new Date(formData.dueDate) : undefined
    );

    setFormData({ name: "", priority: 5, category: "Personal", dueDate: "" });
    setOpen(false);
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    const cat = await addCategory(newCategory);
    handleChange("category", newCategory);
    setNewCategory("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 h-10 sm:h-11 cursor-pointer">
          Add Todo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Create new Todo</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Fill the form below to add a new task.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name" className="text-sm sm:text-base">Task name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Buy milk"
              className="h-10 sm:h-11 text-sm sm:text-base"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="priority" className="text-sm sm:text-base">Priority</Label>
            <Input
              id="priority"
              type="number"
              min={1}
              max={10}
              value={formData.priority}
              onChange={(e) =>
                handleChange("priority", Number(e.target.value))
              }
              className="h-10 sm:h-11 text-sm sm:text-base"
            />
          </div>

          <div className="grid gap-2">
            <Label className="text-sm sm:text-base">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(val) => handleChange("category", val)}
            >
              <SelectTrigger className="h-10 sm:h-11 text-sm sm:text-base cursor-pointer">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name} className="text-sm sm:text-base cursor-pointer">
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="new-category" className="text-sm sm:text-base">Add new category</Label>
            <div className="flex gap-2">
              <Input
                id="new-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="e.g. Work"
                className="h-10 sm:h-11 text-sm sm:text-base"
              />
              <Button 
                type="button" 
                onClick={handleAddCategory}
                className="h-10 sm:h-11 text-sm sm:text-base px-3 sm:px-4 cursor-pointer"
              >
                Add
              </Button>
            </div>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="dueDate" className="text-sm sm:text-base">Due date</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) => handleChange("dueDate", e.target.value)}
              className="h-10 sm:h-11 text-sm sm:text-base"
            />
          </div>
        </div>

        <DialogFooter>
          <Button 
            type="button" 
            onClick={handleSubmit}
            className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 h-10 sm:h-11 cursor-pointer"
          >
            Save Todo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
