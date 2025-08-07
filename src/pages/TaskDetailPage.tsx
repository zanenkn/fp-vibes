import { useParams } from "react-router-dom";
import { useTasks } from "../hooks/useTasks";
import TaskDetail from "../components/TaskDetail";

const TaskDetailPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const { task, loading, handleToggleComplete, handleDeleteTask, handleBack } =
    useTasks({ taskId });

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!task) {
    return <div>Task not found</div>;
  }

  return (
    <TaskDetail
      task={task}
      onBack={handleBack}
      onToggleComplete={() => handleToggleComplete()}
      onDeleteTask={() => handleDeleteTask()}
    />
  );
};

export default TaskDetailPage;
