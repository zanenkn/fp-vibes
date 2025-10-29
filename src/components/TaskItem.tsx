import { Box, Flex, Text, Checkbox, IconButton, Badge } from "@chakra-ui/react";
import { MdDelete, MdRemoveRedEye } from "react-icons/md";
import type { Task } from "../types/Task";

interface TaskItemProps {
  task: Task;
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onViewTask: (taskId: string) => void;
}

const TaskItem = ({
  task,
  onToggleComplete,
  onDeleteTask,
  onViewTask,
}: TaskItemProps) => {
  return (
    <Box
      p={4}
      bg="white"
      border="1px"
      borderColor="gray.200"
      borderRadius="md"
      shadow="sm"
      _hover={{ shadow: "md" }}
      transition="all 0.2s"
      data-cy-task-item={task.id}
    >
      <Flex align="center" justify="space-between">
        <Flex align="center" flex={1}>
          <Checkbox.Root
            checked={task.completed}
            onCheckedChange={() => onToggleComplete(task.id)}
            mr={3}
            colorScheme="green"
            data-cy="task-checkbox"
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
          </Checkbox.Root>
          <Box flex={1}>
            <Text
              fontSize="md"
              fontWeight="medium"
              textDecoration={task.completed ? "line-through" : "none"}
              color={task.completed ? "gray.500" : "inherit"}
              data-cy="task-title"
            >
              {task.title}
            </Text>
          </Box>
        </Flex>

        <Flex align="center" gap={2}>
          <Badge
            colorScheme={task.completed ? "green" : "yellow"}
            data-cy="task-status"
          >
            {task.completed ? "Completed" : "Pending"}
          </Badge>

          <IconButton
            aria-label="View task"
            size="sm"
            variant="ghost"
            colorScheme="blue"
            onClick={() => onViewTask(task.id)}
            data-cy="view-task-button"
          >
            <MdRemoveRedEye />
          </IconButton>

          <IconButton
            aria-label="Delete task"
            size="sm"
            variant="ghost"
            colorScheme="red"
            onClick={() => onDeleteTask(task.id)}
            data-cy="delete-task-button"
          >
            <MdDelete />
          </IconButton>
        </Flex>
      </Flex>
    </Box>
  );
};

export default TaskItem;
