# Functional Programming with fp-ts and io-ts

This guide explains how your task management app has been refactored to apply functional programming principles using strong types, io-ts for runtime validation, and fp-ts for functional programming utilities.

## Overview of Changes

### 1. Type Safety with io-ts (`src/types/Task.ts`)

- **Runtime Validation**: Replaced simple TypeScript interfaces with io-ts codecs that provide both compile-time and runtime type safety
- **Custom Date Codec**: Created a custom Date codec to handle serialization/deserialization between JSON strings and Date objects
- **Type Derivation**: Types are now derived from codecs using `t.TypeOf<typeof Codec>`, ensuring consistency between runtime validation and compile-time types

```typescript
// Before: Simple interface
interface Task {
  id: string;
  title: string /* ... */;
}

// After: Runtime-validated codec
export const TaskCodec = t.type({
  id: t.string,
  title: t.string,
  // ...
});
export type Task = t.TypeOf<typeof TaskCodec>;
```

### 2. Functional Programming Utilities (`src/utils/fp.ts`)

- **Error Handling**: Replaced try/catch with `Either<E, A>` for explicit error handling
- **Domain Errors**: Created typed domain errors (`ValidationError`, `StorageError`, `NotFoundError`, `UnknownError`)
- **Safe Operations**: Functions like `safeParse`, `getFromStorage`, `setToStorage` return `Either` or `TaskEither` instead of throwing exceptions
- **Functional Utilities**: Added array manipulation functions that return new arrays instead of mutating existing ones

Key concepts:

- `Either<E, A>`: Represents success (`Right`) or failure (`Left`)
- `Option<A>`: Represents presence (`Some`) or absence (`None`) of a value
- `TaskEither<E, A>`: Asynchronous version of Either for handling async operations
- `pipe`: Function composition for readable data transformations

### 3. Immutable State Management with Optics (`src/utils/optics.ts`)

- **Lenses**: Functional "getters" and "setters" for immutable updates
- **State Transformations**: Pure functions for state updates (no mutations)
- **Compositional Updates**: Combine simple lenses to create complex state transformations

```typescript
// Before: Mutable updates
tasks[index] = { ...tasks[index], completed: true };

// After: Immutable updates with lenses
const updatedState = pipe(state, updateTaskById(id, toggleTaskCompletion));
```

### 4. Functional localStorage Operations (`src/utils/localStorage.ts`)

- **Pure Functions**: All operations return `TaskEither<DomainError, A>` instead of throwing exceptions
- **Validation**: Data is validated using io-ts codecs when loading from storage
- **Error Propagation**: Errors are explicitly handled through the type system
- **Composition**: Operations can be easily composed using `pipe` and fp-ts combinators

### 5. Functional Hooks (`src/hooks/useTasks.ts`)

- **Immutable State**: Uses optics for state updates instead of direct mutations
- **Error Handling**: All side effects are handled through `TaskEither` with proper error handling
- **Functional Composition**: Complex operations are built by composing simpler functions
- **Explicit Effects**: All side effects (localStorage, navigation, toasts) are explicitly handled

## Key Benefits

### 1. **Type Safety**

- Runtime validation ensures data integrity
- Compile-time guarantees prevent type-related bugs
- Consistent types across runtime and compile-time

### 2. **Error Handling**

- Explicit error types make error cases visible in function signatures
- No hidden exceptions - all errors are part of the type system
- Composable error handling through Either and TaskEither

### 3. **Immutability**

- State updates are predictable and traceable
- No accidental mutations
- Better debugging and testing capabilities

### 4. **Composability**

- Small, pure functions can be easily combined
- Reusable utilities across the application
- Easy to test individual components

### 5. **Maintainability**

- Clear separation of concerns
- Explicit dependencies and effects
- Self-documenting code through types

## How to Use

### Adding New Fields to Tasks

1. Update the `TaskCodec` in `src/types/Task.ts`
2. Add corresponding lenses in `src/utils/optics.ts` if needed
3. Update storage operations if new field needs special handling

### Adding New Operations

1. Create pure functions that return `Either` or `TaskEither`
2. Use existing utilities from `src/utils/fp.ts`
3. Compose operations using `pipe` for readable data flow

### Error Handling Pattern

```typescript
pipe(
  someTaskEitherOperation(),
  TE.fold(
    (error) => async () => handleError(error),
    (success) => async () => handleSuccess(success)
  )
)();
```

### State Updates Pattern

```typescript
const newState = pipe(currentState, updateFunction, anotherUpdateFunction);
setState(newState);
```

## Testing Strategy

With functional programming, testing becomes easier:

- Pure functions are easy to test (same input = same output)
- Error cases are explicit in the type system
- State transformations can be tested independently
- Mocking is easier with dependency injection through function parameters

This refactoring makes your code more robust, maintainable, and expressive while leveraging TypeScript's type system to catch errors at compile-time and runtime.
