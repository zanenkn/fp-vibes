import type { Task } from "../types/Task";

const TASKS_STORAGE_KEY = "task-manager-tasks";

export const getTasksFromStorage = (): Task[] => {
  try {
    const tasks = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!tasks) return [];

    const parsed = JSON.parse(tasks);
    // Convert date strings back to Date objects
    return parsed.map((task: any) => ({
      ...task,
      createdAt: new Date(task.createdAt),
      completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
    }));
  } catch (error) {
    console.error("Error loading tasks from localStorage:", error);
    return [];
  }
};

export const saveTasksToStorage = (tasks: Task[]): void => {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Error saving tasks to localStorage:", error);
  }
};

export const addTaskToStorage = (task: Task): void => {
  const tasks = getTasksFromStorage();
  tasks.push(task);
  saveTasksToStorage(tasks);
};

export const updateTaskInStorage = (updatedTask: Task): void => {
  const tasks = getTasksFromStorage();
  const index = tasks.findIndex((task) => task.id === updatedTask.id);
  if (index !== -1) {
    tasks[index] = updatedTask;
    saveTasksToStorage(tasks);
  }
};

export const deleteTaskFromStorage = (taskId: string): void => {
  const tasks = getTasksFromStorage();
  const filteredTasks = tasks.filter((task) => task.id !== taskId);
  saveTasksToStorage(filteredTasks);
};
