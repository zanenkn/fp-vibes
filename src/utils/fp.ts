import { pipe } from "fp-ts/function";
import * as E from "fp-ts/Either";
import * as O from "fp-ts/Option";
import * as TE from "fp-ts/TaskEither";
import * as T from "fp-ts/Task";
import * as t from "io-ts";
import { PathReporter } from "io-ts/PathReporter";

// Domain error types
export type DomainError =
  | { type: "ValidationError"; message: string; errors: string[] }
  | { type: "StorageError"; message: string }
  | { type: "NotFoundError"; message: string; id: string }
  | { type: "UnknownError"; message: string };

// Utility to create domain errors
export const createValidationError = (errors: string[]): DomainError => ({
  type: "ValidationError",
  message: "Validation failed",
  errors,
});

export const createStorageError = (message: string): DomainError => ({
  type: "StorageError",
  message,
});

export const createNotFoundError = (id: string): DomainError => ({
  type: "NotFoundError",
  message: `Entity with id ${id} not found`,
  id,
});

export const createUnknownError = (message: string): DomainError => ({
  type: "UnknownError",
  message,
});

// Safe JSON parsing with validation
export const safeParse =
  <A>(codec: t.Type<A>) =>
  (input: string): E.Either<DomainError, A> =>
    pipe(
      E.tryCatch(
        () => JSON.parse(input),
        (error) => createStorageError(`JSON parse error: ${error}`)
      ),
      E.chain((parsed) =>
        pipe(
          codec.decode(parsed),
          E.mapLeft((errors) =>
            createValidationError(PathReporter.report(E.left(errors)))
          )
        )
      )
    );

// Safe localStorage operations
export const getFromStorage = (key: string): O.Option<string> =>
  pipe(
    O.tryCatch(() => localStorage.getItem(key)),
    O.filter((value): value is string => value !== null)
  );

export const setToStorage = (
  key: string,
  value: string
): TE.TaskEither<DomainError, void> =>
  TE.tryCatch(
    () => Promise.resolve(localStorage.setItem(key, value)),
    (error) => createStorageError(`Failed to save to localStorage: ${error}`)
  );

// Utility to convert Option to Either with a default error
export const optionToEither =
  <A>(error: DomainError) =>
  (option: O.Option<A>): E.Either<DomainError, A> =>
    pipe(
      option,
      O.fold(
        () => E.left(error),
        (value) => E.right(value)
      )
    );

// Task utilities
export const delayTask =
  (ms: number): T.Task<void> =>
  () =>
    new Promise((resolve) => setTimeout(resolve, ms));

// Array utilities with functional approach
export const findByPredicate =
  <A>(predicate: (item: A) => boolean) =>
  (items: A[]): O.Option<A> =>
    pipe(
      items,
      O.fromPredicate(() => true),
      O.chain((arr) => O.fromNullable(arr.find(predicate)))
    );

export const updateByPredicate =
  <A>(predicate: (item: A) => boolean, updater: (item: A) => A) =>
  (items: A[]): A[] =>
    items.map((item) => (predicate(item) ? updater(item) : item));

export const removeByPredicate =
  <A>(predicate: (item: A) => boolean) =>
  (items: A[]): A[] =>
    items.filter((item) => !predicate(item));

// Logging utility for debugging
export const logEither = <E, A>(either: E.Either<E, A>): E.Either<E, A> => {
  pipe(
    either,
    E.fold(
      (error) => console.error("Either Left:", error),
      (value) => console.log("Either Right:", value)
    )
  );
  return either;
};

export const logTaskEither = <E, A>(
  taskEither: TE.TaskEither<E, A>
): TE.TaskEither<E, A> =>
  pipe(
    taskEither,
    TE.chainFirst((value) =>
      TE.fromIO(() => console.log("TaskEither success:", value))
    ),
    TE.orElseFirst((error) =>
      TE.fromIO(() => console.error("TaskEither error:", error))
    )
  );
