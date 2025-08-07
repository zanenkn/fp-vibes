import { Routes, Route } from "react-router-dom";
import { Container, Box } from "@chakra-ui/react";
import { Toaster } from "./components/ui/toaster";
import TaskListPage from "./pages/TaskListPage";
import TaskDetailPage from "./pages/TaskDetailPage";

function App() {
  return (
    <Box minH="100vh" bg="gray.50" py={8}>
      <Container maxW="container.md">
        <Routes>
          <Route path="/" element={<TaskListPage />} />
          <Route path="/task/:taskId" element={<TaskDetailPage />} />
        </Routes>
      </Container>
      <Toaster />
    </Box>
  );
}

export default App;
