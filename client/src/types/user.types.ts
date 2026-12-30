import type { TaskStats } from "./task.types";

export interface User {
  id: string;
  _id?: string;
  username: string;
  email: string;
}

export interface UserRow {
  _id: string;
  username: string;
  email: string;
  role?: "user" | "admin";
  status?: "active" | "disabled";
  createdAt: string;
  boardsCount: number;
  taskStats: TaskStats;
}

export interface EditForm {
  username: string;
  email: string;
}

export interface BoardRole {
  boardId: string;
  boardName: string;
  role: "viewer" | "editor";
}
