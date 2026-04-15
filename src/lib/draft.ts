import { ChecklistItem } from '../types';

export type DraftSnapshot = {
    type: 'note' | 'checklist';
    title: string;
    content: string;
    checklist: ChecklistItem[];
    color: string;
};

export const createDraftSnapshot = (
    type: 'note' | 'checklist',
    title: string,
    content: string,
    checklist: ChecklistItem[],
    color: string
): DraftSnapshot => ({
    type,
    title,
    content,
    checklist,
    color,
});
