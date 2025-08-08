import * as t from "io-ts";

// Create a custom Date codec that handles serialization/deserialization
const DateCodec = new t.Type<Date, string, unknown>(
  "Date",
  (u): u is Date => u instanceof Date,
  (u, c) => {
    if (typeof u === "string") {
      const date = new Date(u);
      return isNaN(date.getTime()) ? t.failure(u, c) : t.success(date);
    }
    return u instanceof Date ? t.success(u) : t.failure(u, c);
  },
  (a) => a.toISOString()
);

// Runtime codecs for validation
export const TaskCodec = t.type({
  id: t.string,
  title: t.string,
  description: t.string,
  completed: t.boolean,
  createdAt: DateCodec,
  completedAt: t.union([DateCodec, t.undefined]),
});

export const TaskFormDataCodec = t.type({
  title: t.string,
  description: t.string,
});

// Type-level types derived from codecs
export type Task = t.TypeOf<typeof TaskCodec>;
export type TaskFormData = t.TypeOf<typeof TaskFormDataCodec>;

// Array codec for multiple tasks
export const TaskArrayCodec = t.array(TaskCodec);
