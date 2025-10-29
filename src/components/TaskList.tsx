import { VStack, Text, Spinner, Center } from "@chakra-ui/react";
import type { Task } from "../types/Task";
import TaskItem from "./TaskItem.tsx";

interface TaskListProps {
  tasks: Task[];
  loading?: boolean;
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onViewTask: (taskId: string) => void;
}

const TaskList = ({
  tasks,
  loading,
  onToggleComplete,
  onDeleteTask,
  onViewTask,
}: TaskListProps) => {
  if (loading) {
    return (
      <Center py={8}>
        <Spinner size="lg" />
      </Center>
    );
  }

  if (tasks.length === 0) {
    return (
      <Center py={8}>
        <Text fontSize="lg" color="gray.500" data-cy="no-tasks-message">
          No tasks yet. Create your first task!
        </Text>
      </Center>
    );
  }

  return (
    <VStack gap={3} align="stretch" w="100%" data-cy="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onDeleteTask={onDeleteTask}
          onViewTask={onViewTask}
        />
      ))}
    </VStack>
  );
};

export default TaskList;
