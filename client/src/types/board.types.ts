import type { List } from "./list.types";
import type { Task } from "./task.types";

export interface BoardMember {
  user: string | { _id: string; username: string; email: string };
  role: "viewer" | "editor";
}

export interface Board {
  id: string;
  _id?: string;
  title: string;
  listIds: string[];
  members: BoardMember[];
  owner?: string | { _id: string; username: string; email: string };
  isArchived?: boolean;
}

export interface Label {
  id: string;
  title: string;
  color: string;
  listId?: string;
}

export interface BoardsState {
  boards: { [id: string]: Board };
  lists: { [id: string]: List };
  tasks: { [id: string]: Task };
  labels: { [id: string]: Label };
  invites: { [boardId: string]: any[] };
  selectedBoardId?: string;
  filters: {
    search: string;
    priority: string[];
    labelIds: string[];
    status: "all" | string;
    due: "all" | "today" | "overdue";
  };
}
