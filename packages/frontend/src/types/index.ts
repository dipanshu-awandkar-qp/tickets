export interface User {
  id: string; organizationId: string; email: string;
  firstName?: string; lastName?: string; avatarUrl?: string;
  designation?: string; role: string; isActive: boolean;
  createdAt: string; updatedAt: string;
}
export interface Project {
  id: string; organizationId: string; name: string; key: string;
  description?: string; members?: ProjectMember[];
  createdAt: string; updatedAt: string;
  _count?: { members: number; tickets: number };
}
export interface ProjectMember {
  projectId: string; userId: string; roleInProject?: string;
  user?: User;
}
export interface Ticket {
  id: string; projectId: string; title: string; description?: string;
  statusId: string; priorityId: string;
  reporterId: string; assigneeId?: string;
  dueDate?: string; storyPoints?: number; sprintId?: string;
  uniqueTicketNumber: string;
  status?: TicketStatus; priority?: TicketPriority;
  reporter?: User; assignee?: User;
  labels?: TicketLabel[]; comments?: Comment[];
  createdAt: string; updatedAt: string;
}
export interface TicketStatus { id: string; name: string; category: string; order: number; }
export interface TicketPriority { id: string; name: string; level: number; }
export interface Comment { id: string; ticketId: string; userId: string; content: string; parentCommentId?: string; user?: User; replies?: Comment[]; createdAt: string; updatedAt: string; }
export interface Sprint { id: string; projectId: string; name: string; startDate?: string; endDate?: string; goal?: string; status: string; tickets?: Ticket[]; }
export interface Label { id: string; projectId: string; name: string; color?: string; }
export interface TicketLabel { ticketId: string; labelId: string; label?: Label; }
export interface Notification { id: string; userId: string; type: string; title: string; content?: string; readAt?: string; createdAt: string; ticketId?: string; }
export interface Workflow { id: string; name: string; description?: string; states: WorkflowState[]; transitions: WorkflowTransition[]; }
export interface WorkflowState { id: string; name: string; order: number; isInitial: boolean; isTerminal: boolean; }
export interface WorkflowTransition { id: string; fromStateId: string; toStateId: string; name?: string; }
