import { Lens } from "monocle-ts";
import { pipe } from "fp-ts/function";
import * as A from "fp-ts/Array";
import type { Task } from "../types/Task";

// Task state containing array of tasks
export interface TaskState {
  tasks: Task[];
  loading: boolean;
}

// Lenses for TaskState
export const tasksLens = Lens.fromProp<TaskState>()("tasks");
export const loadingLens = Lens.fromProp<TaskState>()("loading");

// Task field lenses
export const taskIdLens = Lens.fromProp<Task>()("id");
export const taskTitleLens = Lens.fromProp<Task>()("title");
export const taskDescriptionLens = Lens.fromProp<Task>()("description");
export const taskCompletedLens = Lens.fromProp<Task>()("completed");
export const taskCreatedAtLens = Lens.fromProp<Task>()("createdAt");
export const taskCompletedAtLens = Lens.fromProp<Task>()("completedAt");

// Helper to find task index by ID
export const findTaskIndex = (id: string) => (tasks: Task[]) =>
  pipe(
    tasks,
    A.findIndex((task: Task) => task.id === id)
  );

// Functional operations using lenses
export const updateTaskById =
  (id: string, updater: (task: Task) => Task) =>
  (state: TaskState): TaskState =>
    pipe(
      state,
      tasksLens.modify(
        A.map((task: Task) => (task.id === id ? updater(task) : task))
      )
    );

export const addTask =
  (newTask: Task) =>
  (state: TaskState): TaskState =>
    pipe(state, tasksLens.modify(A.append(newTask)));

export const removeTaskById =
  (id: string) =>
  (state: TaskState): TaskState =>
    pipe(state, tasksLens.modify(A.filter((task: Task) => task.id !== id)));

export const setTasks =
  (tasks: Task[]) =>
  (state: TaskState): TaskState =>
    tasksLens.set(tasks)(state);

export const setLoading =
  (loading: boolean) =>
  (state: TaskState): TaskState =>
    loadingLens.set(loading)(state);

// Task-specific updates using lenses
export const toggleTaskCompletion = (task: Task): Task => {
  const newCompleted = !task.completed;
  return pipe(
    task,
    taskCompletedLens.set(newCompleted),
    taskCompletedAtLens.set(newCompleted ? new Date() : undefined)
  );
};

export const updateTaskTitle =
  (title: string) =>
  (task: Task): Task =>
    taskTitleLens.set(title)(task);

export const updateTaskDescription =
  (description: string) =>
  (task: Task): Task =>
    taskDescriptionLens.set(description)(task);
