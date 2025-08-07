import {
  Box,
  Heading,
  Text,
  Badge,
  VStack,
  HStack,
  Button,
  Separator,
  Flex,
} from "@chakra-ui/react";
import { MdArrowBack } from "react-icons/md";
import type { Task } from "../types/Task";

interface TaskDetailProps {
  task: Task;
  onBack: () => void;
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

const TaskDetail = ({
  task,
  onBack,
  onToggleComplete,
  onDeleteTask,
}: TaskDetailProps) => {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Box
      p={6}
      bg="white"
      border="1px"
      borderColor="gray.200"
      borderRadius="md"
      shadow="sm"
      maxW="800px"
      mx="auto"
    >
      <VStack gap={6} align="stretch">
        {/* Header */}
        <Flex align="center" justify="space-between">
          <Button variant="ghost" onClick={onBack}>
            <MdArrowBack style={{ marginRight: "8px" }} />
            Back to Tasks
          </Button>

          <Badge
            size="lg"
            colorScheme={task.completed ? "green" : "yellow"}
            px={3}
            py={1}
            borderRadius="full"
          >
            {task.completed ? "Completed" : "Pending"}
          </Badge>
        </Flex>

        <Separator />

        {/* Task Title */}
        <Heading
          size="lg"
          textDecoration={task.completed ? "line-through" : "none"}
          color={task.completed ? "gray.500" : "inherit"}
        >
          {task.title}
        </Heading>

        {/* Task Description */}
        {task.description && (
          <Box>
            <Text fontSize="md" fontWeight="medium" mb={2}>
              Description:
            </Text>
            <Text
              fontSize="md"
              color={task.completed ? "gray.500" : "gray.600"}
              whiteSpace="pre-wrap"
              bg="gray.50"
              p={4}
              borderRadius="md"
            >
              {task.description}
            </Text>
          </Box>
        )}

        {/* Dates */}
        <VStack gap={3} align="stretch">
          <HStack>
            <Text fontWeight="medium">Created:</Text>
            <Text color="gray.600">{formatDate(task.createdAt)}</Text>
          </HStack>

          {task.completed && task.completedAt && (
            <HStack>
              <Text fontWeight="medium">Completed:</Text>
              <Text color="gray.600">{formatDate(task.completedAt)}</Text>
            </HStack>
          )}
        </VStack>

        <Separator />

        {/* Actions */}
        <HStack gap={3}>
          <Button
            colorScheme={task.completed ? "yellow" : "green"}
            onClick={() => onToggleComplete(task.id)}
          >
            {task.completed ? "Mark as Pending" : "Mark as Complete"}
          </Button>

          <Button
            colorScheme="red"
            variant="outline"
            onClick={() => onDeleteTask(task.id)}
          >
            Delete Task
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

export default TaskDetail;
