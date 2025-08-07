import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { Task, TaskFormData } from "../types/Task";
import { toaster } from "../components/ui/toaster";
import {
  getTasksFromStorage,
  addTaskToStorage,
  updateTaskInStorage,
  deleteTaskFromStorage,
} from "../utils/localStorage";

interface UseTasksOptions {
  taskId?: string;
}

export const useTasks = (options: UseTasksOptions = {}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { taskId } = options;

  // Get the specific task if taskId is provided
  const task = taskId ? tasks.find((t) => t.id === taskId) : null;

  const loadTasks = () => {
    try {
      const loadedTasks = getTasksFromStorage();
      setTasks(loadedTasks);

      // If we're looking for a specific task and it's not found, handle the error
      if (taskId && !loadedTasks.find((t) => t.id === taskId)) {
        toaster.create({
          title: "Task not found",
          description: "The task you are looking for does not exist",
          duration: 3000,
        });
        navigate("/");
        return;
      }
    } catch (error) {
      const errorTitle = taskId ? "Error loading task" : "Error loading tasks";
      const errorDescription = taskId
        ? "Failed to load task details"
        : "Failed to load tasks from storage";

      toaster.create({
        title: errorTitle,
        description: errorDescription,
        duration: 3000,
      });

      if (taskId) {
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [taskId, navigate]);

  const handleAddTask = (taskData: TaskFormData) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: taskData.title,
      description: taskData.description,
      completed: false,
      createdAt: new Date(),
    };

    try {
      addTaskToStorage(newTask);
      setTasks((prev) => [...prev, newTask]);
    } catch (error) {
      toaster.create({
        title: "Error creating task",
        description: "Failed to create task",
        duration: 3000,
      });
    }
  };

  const handleToggleComplete = (targetTaskId?: string) => {
    // Use provided taskId or the one from options
    const id = targetTaskId || taskId;
    if (!id) return;

    const taskToUpdate = tasks.find((t) => t.id === id);
    if (!taskToUpdate) return;

    const updatedTask: Task = {
      ...taskToUpdate,
      completed: !taskToUpdate.completed,
      completedAt: !taskToUpdate.completed ? new Date() : undefined,
    };

    try {
      updateTaskInStorage(updatedTask);
      setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));

      toaster.create({
        title: updatedTask.completed
          ? "Task completed"
          : "Task marked as pending",
        duration: 2000,
      });
    } catch (error) {
      toaster.create({
        title: "Error updating task",
        description: "Failed to update task",
        duration: 3000,
      });
    }
  };

  const handleDeleteTask = (targetTaskId?: string, shouldNavigate = false) => {
    // Use provided taskId or the one from options
    const id = targetTaskId || taskId;
    if (!id) return;

    try {
      deleteTaskFromStorage(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));

      toaster.create({
        title: "Task deleted",
        duration: 2000,
      });

      if (shouldNavigate || taskId) {
        navigate("/");
      }
    } catch (error) {
      toaster.create({
        title: "Error deleting task",
        description: "Failed to delete task",
        duration: 3000,
      });
    }
  };

  const handleBack = () => {
    navigate("/");
  };

  return {
    tasks,
    task,
    loading,
    loadTasks,
    handleAddTask,
    handleToggleComplete,
    handleDeleteTask,
    handleBack,
  };
};
