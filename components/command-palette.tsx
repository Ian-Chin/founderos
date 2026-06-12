"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  LayoutDashboard,
  Calendar,
  ListTodo,
  GraduationCap,
  Briefcase,
  Users,
  Settings as SettingsIcon,
  User,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { reset } from "@/lib/storage";

interface Ctx {
  open: () => void;
  close: () => void;
  isOpen: boolean;
}
const CtxObj = createContext<Ctx | null>(null);

export function CommandPaletteProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <CtxObj.Provider value={value}>
      {children}
      <PaletteUI isOpen={isOpen} onClose={close} />
    </CtxObj.Provider>
  );
}

export function useCommandPalette() {
  const c = useContext(CtxObj);
  if (!c) throw new Error("CommandPaletteProvider missing");
  return c;
}

function PaletteUI({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const { addTask } = useStore();

  function go(path: string) {
    router.push(path);
    onClose();
  }

  function quickAction(fn: () => void) {
    fn();
    onClose();
  }

  if (!isOpen) return null;

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <Command
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-bg-surface shadow-2xl"
        label="Command palette"
      >
        <div className="border-b border-line-subtle">
          <Command.Input
            placeholder="Type a command or search..."
            className="w-full bg-transparent px-4 py-4 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
          />
        </div>
        <Command.List className="max-h-[420px] overflow-y-auto p-2">
          <Command.Empty className="px-3 py-8 text-center text-sm text-ink-tertiary">
            No matching commands
          </Command.Empty>

          <Group heading="Navigate">
            <Item icon={<LayoutDashboard className="h-3.5 w-3.5" />} onSelect={() => go("/")}>Dashboard</Item>
            <Item icon={<Calendar className="h-3.5 w-3.5" />} onSelect={() => go("/calendar")}>Calendar</Item>
            <Item icon={<ListTodo className="h-3.5 w-3.5" />} onSelect={() => go("/todoist")}>Todoist</Item>
            <Item icon={<GraduationCap className="h-3.5 w-3.5" />} onSelect={() => go("/assignments")}>Assignments</Item>
            <Item icon={<Briefcase className="h-3.5 w-3.5" />} onSelect={() => go("/work")}>Work</Item>
            <Item icon={<Users className="h-3.5 w-3.5" />} onSelect={() => go("/friends")}>Friends</Item>
            <Item icon={<User className="h-3.5 w-3.5" />} onSelect={() => go("/profile")}>Profile</Item>
            <Item icon={<SettingsIcon className="h-3.5 w-3.5" />} onSelect={() => go("/settings")}>Settings</Item>
          </Group>

          <Group heading="Quick actions">
            <Item
              icon={<Plus className="h-3.5 w-3.5" />}
              onSelect={() =>
                quickAction(() =>
                  addTask({
                    kind: "todo",
                    title: "New todo",
                    dueDate: today,
                    status: "Pending",
                    priority: "Medium",
                  })
                )
              }
            >
              New todo (today)
            </Item>
            <Item
              icon={<Plus className="h-3.5 w-3.5" />}
              onSelect={() =>
                quickAction(() =>
                  addTask({
                    kind: "work",
                    title: "New work task",
                    dueDate: today,
                    status: "Pending",
                    priority: "Medium",
                  })
                )
              }
            >
              New work task (today)
            </Item>
            <Item
              icon={<Plus className="h-3.5 w-3.5" />}
              onSelect={() =>
                quickAction(() =>
                  addTask({
                    kind: "assignment",
                    title: "New assignment",
                    dueDate: today,
                    status: "Pending",
                    priority: "High",
                  })
                )
              }
            >
              New assignment (today)
            </Item>
            <Item
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              onSelect={() =>
                quickAction(() => {
                  if (confirm("Wipe all data?")) {
                    reset();
                    location.reload();
                  }
                })
              }
            >
              Reset all data
            </Item>
          </Group>
        </Command.List>
        <div className="flex items-center justify-between border-t border-line-subtle bg-bg-base/60 px-4 py-2 text-[10px] font-mono text-ink-muted">
          <span>↑↓ navigate · ↵ select · esc close</span>
          <span>⌘K toggle</span>
        </div>
      </Command>
    </div>
  );
}

function Group({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Command.Group
      heading={heading}
      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.18em] [&_[cmdk-group-heading]]:text-ink-tertiary"
    >
      {children}
    </Command.Group>
  );
}

function Item({
  icon,
  children,
  onSelect,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-secondary aria-selected:bg-bg-elevated aria-selected:text-ink-primary"
    >
      <span className="text-ink-muted">{icon}</span>
      {children}
    </Command.Item>
  );
}
