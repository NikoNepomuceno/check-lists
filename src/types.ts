export type ItemType = 'note' | 'checklist';
export type FilterTab = 'all' | ItemType;

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  type: 'note';
  createdAt: number;
  updatedAt: number;
  color?: string;
}

export interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
  type: 'checklist';
  createdAt: number;
  updatedAt: number;
  color?: string;
}

export type AppItem = Note | Checklist;
