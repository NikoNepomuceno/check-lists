import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppItem, Checklist, ChecklistItem, Note } from '../types';
import { DEFAULT_ITEM_COLOR } from '../constants/app';
import { createDraftSnapshot, DraftSnapshot } from '../lib/draft';

type SetItems = Dispatch<SetStateAction<AppItem[]>>;

export function useEditorState(setItems: SetItems) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<AppItem | null>(null);

    const [newItemType, setNewItemType] = useState<'note' | 'checklist'>('note');
    const [newItemTitle, setNewItemTitle] = useState('');
    const [newItemContent, setNewItemContent] = useState('');
    const [newItemChecklist, setNewItemChecklist] = useState<ChecklistItem[]>([]);
    const [newItemColor, setNewItemColor] = useState(DEFAULT_ITEM_COLOR);
    const [initialDraft, setInitialDraft] = useState<DraftSnapshot | null>(null);
    const hasUnsavedChangesRef = useRef(false);

    const currentDraft = useMemo(() => {
        return createDraftSnapshot(
            newItemType,
            newItemTitle,
            newItemContent,
            newItemChecklist,
            newItemColor
        );
    }, [newItemType, newItemTitle, newItemContent, newItemChecklist, newItemColor]);

    const hasUnsavedChanges = useMemo(() => {
        if (!isDialogOpen || !initialDraft) return false;
        return JSON.stringify(currentDraft) !== JSON.stringify(initialDraft);
    }, [isDialogOpen, initialDraft, currentDraft]);

    useEffect(() => {
        hasUnsavedChangesRef.current = hasUnsavedChanges;
    }, [hasUnsavedChanges]);

    const closeEditorImmediately = useCallback(() => {
        setIsDialogOpen(false);
        setIsExitConfirmOpen(false);
        setEditingItem(null);
        setInitialDraft(null);
    }, []);

    const attemptCloseEditor = useCallback(() => {
        if (hasUnsavedChangesRef.current) {
            setIsExitConfirmOpen(true);
            return;
        }
        closeEditorImmediately();
    }, [closeEditorImmediately]);

    useEffect(() => {
        if (!isDialogOpen) return;

        const backGuardState = { draftlyEditorGuard: Date.now() };
        window.history.pushState(backGuardState, '');

        const onPopState = () => {
            if (hasUnsavedChangesRef.current) {
                setIsExitConfirmOpen(true);
                window.history.pushState(backGuardState, '');
                return;
            }
            closeEditorImmediately();
        };

        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, [isDialogOpen, closeEditorImmediately]);

    const handleCreateItem = (type: 'note' | 'checklist') => {
        const snapshot = createDraftSnapshot(type, '', '', [], DEFAULT_ITEM_COLOR);
        setNewItemType(type);
        setEditingItem(null);
        setNewItemTitle('');
        setNewItemContent('');
        setNewItemChecklist([]);
        setNewItemColor(DEFAULT_ITEM_COLOR);
        setInitialDraft(snapshot);
        setIsDialogOpen(true);
    };

    const handleEditItem = (item: AppItem) => {
        const checklist = item.type === 'checklist' ? [...item.items] : [];
        const content = item.type === 'note' ? item.content : '';

        setEditingItem(item);
        setNewItemType(item.type);
        setNewItemTitle(item.title);
        setNewItemColor(item.color || DEFAULT_ITEM_COLOR);

        if (item.type === 'note') {
            setNewItemContent(item.content);
            setNewItemChecklist([]);
        } else {
            setNewItemContent('');
            setNewItemChecklist(checklist);
        }

        setInitialDraft(createDraftSnapshot(item.type, item.title, content, checklist, item.color || DEFAULT_ITEM_COLOR));
        setIsDialogOpen(true);
    };

    const handleSaveItem = () => {
        if (!newItemTitle.trim()) return;

        const now = Date.now();
        if (editingItem) {
            setItems(prev => prev.map(item => {
                if (item.id === editingItem.id) {
                    const base = {
                        ...item,
                        title: newItemTitle,
                        updatedAt: now,
                        color: newItemColor,
                    };
                    if (item.type === 'note') {
                        return { ...base, content: newItemContent } as Note;
                    }
                    return { ...base, items: newItemChecklist } as Checklist;
                }
                return item;
            }));
        } else {
            const id = Math.random().toString(36).substring(2, 9);
            const base = {
                id,
                title: newItemTitle,
                createdAt: now,
                updatedAt: now,
                color: newItemColor,
            };

            if (newItemType === 'note') {
                setItems(prev => [{ ...base, type: 'note', content: newItemContent } as Note, ...prev]);
            } else {
                setItems(prev => [{ ...base, type: 'checklist', items: newItemChecklist } as Checklist, ...prev]);
            }
        }

        closeEditorImmediately();
    };

    const handleEditorDialogOpenChange = (open: boolean) => {
        if (open) {
            setIsDialogOpen(true);
            return;
        }
        attemptCloseEditor();
    };

    const addChecklistItem = () => {
        const id = Math.random().toString(36).substring(2, 9);
        setNewItemChecklist(prev => [...prev, { id, text: '', completed: false }]);
    };

    const updateChecklistItemText = (id: string, text: string) => {
        setNewItemChecklist(prev => prev.map(i => i.id === id ? { ...i, text } : i));
    };

    const removeChecklistItem = (id: string) => {
        setNewItemChecklist(prev => prev.filter(i => i.id !== id));
    };

    const toggleDraftChecklistItem = (id: string) => {
        setNewItemChecklist(prev => prev.map(i => i.id === id ? { ...i, completed: !i.completed } : i));
    };

    return {
        isDialogOpen,
        isExitConfirmOpen,
        newItemType,
        newItemTitle,
        newItemContent,
        newItemChecklist,
        newItemColor,
        setIsExitConfirmOpen,
        setNewItemColor,
        setNewItemTitle,
        setNewItemContent,
        handleCreateItem,
        handleEditItem,
        handleSaveItem,
        handleEditorDialogOpenChange,
        addChecklistItem,
        updateChecklistItemText,
        removeChecklistItem,
        toggleDraftChecklistItem,
        attemptCloseEditor,
        closeEditorImmediately,
    };
}
