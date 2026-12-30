export type AssignmentRole = "viewer" | "commenter" | "editor";

export type EditorSubPermission = "allActions" | "reorder" | "moveTask";

export interface TaskAssignmentPermissions {
  allActions?: boolean;
  reorder?: boolean;
  moveTask?: boolean;
}

export interface TaskAssignment {
  user: string | { _id: string; username: string; email: string };
  role: AssignmentRole;
  permissions?: TaskAssignmentPermissions;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  dueDate?: string;
  /**
   * Optional free-text assignee retained for older task records.
   * New assignments should use the `assignments` collection.
   */
  assignee?: string;
  assignments?: TaskAssignment[];
  labels: string[];
  checklist: { id: string; text: string; done: boolean }[];
  progress: number;
  status: "todo" | "in progress" | "done" | string;
  autoDone?: boolean;
  listId: string;

  createdAt: number;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
}
