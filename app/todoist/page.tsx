import { TaskList } from "@/components/task-list";

export default function TodoistPage() {
  return (
    <TaskList
      kind="todo"
      title="Todoist"
      description="The everything bucket. Errands, calls, life admin."
    />
  );
}
