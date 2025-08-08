import { pipe } from "fp-ts/function";
import * as E from "fp-ts/Either";
import * as TE from "fp-ts/TaskEither";
import * as O from "fp-ts/Option";
import * as A from "fp-ts/Array";
import type { Task } from "../types/Task";
import { TaskArrayCodec } from "../types/Task";
import type { DomainError } from "./fp";
import {
  createStorageError,
  createNotFoundError,
  getFromStorage,
  setToStorage,
  safeParse,
  optionToEither,
  updateByPredicate,
  removeByPredicate,
  findByPredicate,
} from "./fp";

const TASKS_STORAGE_KEY = "task-manager-tasks";

// Pure function to serialize tasks to JSON
const serializeTasks = (tasks: Task[]): E.Either<DomainError, string> =>
  E.tryCatch(
    () => JSON.stringify(tasks),
    (error) => createStorageError(`Failed to serialize tasks: ${error}`)
  );

// Load tasks from localStorage with validation
export const getTasksFromStorage = (): TE.TaskEither<DomainError, Task[]> =>
  pipe(
    getFromStorage(TASKS_STORAGE_KEY),
    optionToEither(createStorageError("No tasks found in storage")),
    E.chain((jsonString) => safeParse(TaskArrayCodec as any)(jsonString)),
    TE.fromEither as any,
    TE.orElse(() => TE.right([])) // Return empty array if no tasks or parsing fails
  );

// Save tasks to localStorage
export const saveTasksToStorage = (
  tasks: Task[]
): TE.TaskEither<DomainError, void> =>
  pipe(
    serializeTasks(tasks),
    TE.fromEither,
    TE.chain((serialized) => setToStorage(TASKS_STORAGE_KEY, serialized))
  );

// Add a task to storage
export const addTaskToStorage = (
  task: Task
): TE.TaskEither<DomainError, Task[]> =>
  pipe(
    getTasksFromStorage(),
    TE.map(A.append(task)),
    TE.chainFirst(saveTasksToStorage)
  );

// Update a task in storage
export const updateTaskInStorage = (
  updatedTask: Task
): TE.TaskEither<DomainError, Task[]> =>
  pipe(
    getTasksFromStorage(),
    TE.chain((tasks) => {
      const taskExists = pipe(
        tasks,
        findByPredicate((task: Task) => task.id === updatedTask.id),
        O.isSome
      );

      if (!taskExists) {
        return TE.left(createNotFoundError(updatedTask.id));
      }

      const updatedTasks = pipe(
        tasks,
        updateByPredicate(
          (task: Task) => task.id === updatedTask.id,
          () => updatedTask
        )
      );

      return pipe(
        saveTasksToStorage(updatedTasks),
        TE.map(() => updatedTasks)
      );
    })
  );

// Delete a task from storage
export const deleteTaskFromStorage = (
  taskId: string
): TE.TaskEither<DomainError, Task[]> =>
  pipe(
    getTasksFromStorage(),
    TE.chain((tasks) => {
      const taskExists = pipe(
        tasks,
        findByPredicate((task: Task) => task.id === taskId),
        O.isSome
      );

      if (!taskExists) {
        return TE.left(createNotFoundError(taskId));
      }

      const filteredTasks = pipe(
        tasks,
        removeByPredicate((task: Task) => task.id === taskId)
      );

      return pipe(
        saveTasksToStorage(filteredTasks),
        TE.map(() => filteredTasks)
      );
    })
  );

// Get a specific task by ID
export const getTaskById = (taskId: string): TE.TaskEither<DomainError, Task> =>
  pipe(
    getTasksFromStorage(),
    TE.chain((tasks) =>
      pipe(
        tasks,
        findByPredicate((task: Task) => task.id === taskId),
        optionToEither(createNotFoundError(taskId)),
        TE.fromEither
      )
    )
  );
