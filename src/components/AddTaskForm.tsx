import { useState } from "react";
import { Box, Button, Input, Textarea, VStack, Text } from "@chakra-ui/react";
import type { TaskFormData } from "../types/Task";

interface AddTaskFormProps {
  onAddTask: (taskData: TaskFormData) => void;
  isLoading?: boolean;
}

const AddTaskForm = ({ onAddTask, isLoading }: AddTaskFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Please enter a task title");
      return;
    }

    onAddTask({
      title: title.trim(),
      description: description.trim(),
    });

    // Reset form
    setTitle("");
    setDescription("");
  };

  return (
    <Box
      as="form"
      onSubmit={handleSubmit}
      p={6}
      bg="white"
      border="1px"
      borderColor="gray.200"
      borderRadius="md"
      shadow="sm"
    >
      <VStack gap={4} align="stretch">
        <Box>
          <Text mb={2} fontWeight="medium">
            Title *
          </Text>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title..."
            disabled={isLoading}
          />
        </Box>

        <Box>
          <Text mb={2} fontWeight="medium">
            Description
          </Text>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description..."
            rows={3}
            disabled={isLoading}
          />
        </Box>

        <Button type="submit" colorScheme="blue" disabled={isLoading}>
          {isLoading ? "Adding..." : "Add Task"}
        </Button>
      </VStack>
    </Box>
  );
};

export default AddTaskForm;
