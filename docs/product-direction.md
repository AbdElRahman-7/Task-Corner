# TaskCorner product direction

## Product hypothesis

TaskCorner helps small product and software teams keep everyday work visible in one focused Kanban workspace. A team should be able to create a board, assign and prioritize tasks, set due dates, and invite collaborators without configuring a large project-management suite.

The initial market hypothesis is small teams in Egypt and the Gulf. Arabic and English support is a planned differentiator, not a current product capability. This direction should be validated with users before adding regional features or making hosting and compliance claims.

## Primary users and jobs

- **Team lead:** see what is blocked, overdue, or ready to move without chasing updates in chat.
- **Contributor:** know what to work on next, who owns each task, and when it is due.
- **Workspace admin:** invite the right people and control who can view or change work.

## Core product promise

Keep a small team's work clear and moving with boards, owned tasks, due dates, and simple collaboration.

## First release scope

Keep the product focused on the core team workflow:

1. Create a workspace and board.
2. Add, assign, prioritize, and move tasks.
3. Set due dates and find overdue work.
4. Invite teammates with clear roles.
5. See task changes and receive useful reminders.

Avoid enterprise portfolio planning, billing, and broad ERP features until user interviews show a need.

## Gaps to close, in order

1. **Account safety:** rate limiting, email verification, and password recovery.
2. **Team awareness:** activity history, in-app notifications, and due-date reminders.
3. **Personal planning:** a cross-board My Tasks view and calendar view.
4. **Task context:** comments, mentions, and file attachments.
5. **Regional experience:** complete Arabic localization, right-to-left layouts, and user-aware date and time formatting.
6. **Workflow reach:** simple automation rules, then a focused GitHub integration.

## Validate before setting numeric targets

Run short sessions with small teams in Egypt and the Gulf. Record:

- Time from sign-up to creating the first board and task.
- Whether a new user can assign a task and invite a teammate without help.
- Which missing capability blocks the team from using TaskCorner for a real project.
- Whether teams return during the following week and which workflow they repeat.

Use those observations to set activation and retention targets. Do not assume demand for Gantt charts, enterprise controls, or local data hosting without customer evidence.

## Delivery rule

Ship one focused change per branch and pull request. Each change should include relevant tests, a clear commit message, and a user-visible outcome. Merge only after CI passes.
