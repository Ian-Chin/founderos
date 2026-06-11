import { TaskList } from "@/components/task-list";

export default function WorkPage() {
  return (
    <TaskList
      kind="work"
      title="Work"
      description="Day job tasks, follow-ups, deliverables."
    />
  );
}
