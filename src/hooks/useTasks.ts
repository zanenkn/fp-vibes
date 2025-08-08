import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { pipe } from "fp-ts/function";
import * as TE from "fp-ts/TaskEither";
import * as O from "fp-ts/Option";
import type { Task, TaskFormData } from "../types/Task";
import { toaster } from "../components/ui/toaster";
import {
  getTasksFromStorage,
  addTaskToStorage,
  updateTaskInStorage,
  deleteTaskFromStorage,
  getTaskById,
} from "../utils/localStorage";
import type { TaskState } from "../utils/optics";
import { setTasks, setLoading, toggleTaskCompletion } from "../utils/optics";
import type { DomainError } from "../utils/fp";
import { findByPredicate, createNotFoundError } from "../utils/fp";

interface UseTasksOptions {
  taskId?: string;
}

// Helper to show error toast based on domain error
const showErrorToast = (error: DomainError, context: string) => {
  const getErrorMessage = (
    error: DomainError
  ): { title: string; description: string } => {
    switch (error.type) {
      case "ValidationError":
        return {
          title: `Validation Error - ${context}`,
          description: error.errors.join(", "),
        };
      case "StorageError":
        return {
          title: `Storage Error - ${context}`,
          description: error.message,
        };
      case "NotFoundError":
        return {
          title: `Not Found - ${context}`,
          description: error.message,
        };
      case "UnknownError":
        return {
          title: `Error - ${context}`,
          description: error.message,
        };
    }
  };

  const { title, description } = getErrorMessage(error);
  toaster.create({ title, description, duration: 3000 });
};

// Helper to show success toast
const showSuccessToast = (message: string, duration = 2000) => {
  toaster.create({
    title: message,
    duration,
  });
};

export const useTasks = (options: UseTasksOptions = {}) => {
  const [state, setState] = useState<TaskState>({ tasks: [], loading: true });
  const navigate = useNavigate();
  const { taskId } = options;

  // Get the specific task if taskId is provided using functional approach
  const task = pipe(
    state.tasks,
    findByPredicate((t: Task) => t.id === taskId),
    O.toNullable
  );

  // Load tasks with functional error handling
  const loadTasks = useCallback(() => {
    const loadTasksTE = taskId
      ? pipe(
          getTaskById(taskId),
          TE.map((task: Task) => [task])
        )
      : getTasksFromStorage();

    pipe(
      loadTasksTE,
      TE.fold(
        (error) => async () => {
          showErrorToast(error, taskId ? "loading task" : "loading tasks");
          if (taskId) {
            navigate("/");
          }
          setState(setLoading(false));
        },
        (result) => async () => {
          const tasks = Array.isArray(result) ? result : [result];
          setState(
            pipe(
              { tasks: [], loading: false },
              setTasks(tasks),
              setLoading(false)
            )
          );

          // Check if specific task was requested but not found
          if (taskId && !tasks.find((t) => t.id === taskId)) {
            showErrorToast(createNotFoundError(taskId), "loading task");
            navigate("/");
          }
        }
      )
    )();
  }, [taskId, navigate]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Add task with functional patterns
  const handleAddTask = useCallback((taskData: TaskFormData) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: taskData.title,
      description: taskData.description,
      completed: false,
      createdAt: new Date(),
      completedAt: undefined,
    };

    pipe(
      addTaskToStorage(newTask),
      TE.fold(
        (error) => async () => {
          showErrorToast(error, "creating task");
        },
        (tasks) => async () => {
          setState(setTasks(tasks));
          showSuccessToast("Task created successfully");
        }
      )
    )();
  }, []);

  // Toggle task completion with immutable updates
  const handleToggleComplete = useCallback(
    (targetTaskId?: string) => {
      const id = targetTaskId || taskId;
      if (!id) return;

      const taskToUpdate = pipe(
        state.tasks,
        findByPredicate((t: Task) => t.id === id),
        O.toNullable
      );

      if (!taskToUpdate) return;

      const updatedTask = toggleTaskCompletion(taskToUpdate);

      pipe(
        updateTaskInStorage(updatedTask),
        TE.fold(
          (error) => async () => {
            showErrorToast(error, "updating task");
          },
          (tasks) => async () => {
            setState(setTasks(tasks));
            showSuccessToast(
              updatedTask.completed
                ? "Task completed"
                : "Task marked as pending"
            );
          }
        )
      )();
    },
    [state.tasks, taskId]
  );

  // Delete task with functional error handling
  const handleDeleteTask = useCallback(
    (targetTaskId?: string, shouldNavigate = false) => {
      const id = targetTaskId || taskId;
      if (!id) return;

      pipe(
        deleteTaskFromStorage(id),
        TE.fold(
          (error) => async () => {
            showErrorToast(error, "deleting task");
          },
          (tasks) => async () => {
            setState(setTasks(tasks));
            showSuccessToast("Task deleted");

            if (shouldNavigate || taskId) {
              navigate("/");
            }
          }
        )
      )();
    },
    [taskId, navigate]
  );

  const handleBack = useCallback(() => {
    navigate("/");
  }, [navigate]);

  return {
    tasks: state.tasks,
    task,
    loading: state.loading,
    loadTasks,
    handleAddTask,
    handleToggleComplete,
    handleDeleteTask,
    handleBack,
  };
};
