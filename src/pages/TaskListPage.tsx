import { useNavigate } from "react-router-dom";
import { VStack, HStack, Box, Heading } from "@chakra-ui/react";
import { useTasks } from "../hooks/useTasks";
import TaskList from "../components/TaskList";
import AddTaskForm from "../components/AddTaskForm";

const TaskListPage = () => {
  const {
    tasks,
    loading,
    handleAddTask,
    handleToggleComplete,
    handleDeleteTask,
  } = useTasks();
  const navigate = useNavigate();

  const handleViewTask = (taskId: string) => {
    navigate(`/task/${taskId}`);
  };

  return (
    <VStack gap={6} align="stretch">
      <HStack justify="space-between" align="center">
        <Heading size="lg" color="blue.600">
          Task Manager
        </Heading>
      </HStack>

      <AddTaskForm onAddTask={handleAddTask} />

      <Box>
        <Heading size="md" mb={4} data-cy="tasks-count">
          Your Tasks ({tasks.length})
        </Heading>
        <TaskList
          tasks={tasks}
          loading={loading}
          onToggleComplete={handleToggleComplete}
          onDeleteTask={handleDeleteTask}
          onViewTask={handleViewTask}
        />
      </Box>
    </VStack>
  );
};

export default TaskListPage;
