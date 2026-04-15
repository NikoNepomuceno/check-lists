import { useEffect, useMemo, useState } from 'react';
import { AppItem } from '../types';
import { FilterTab } from '../types';

export function useItemsState() {
    const [items, setItems] = useState<AppItem[]>(() => {
        const saved = localStorage.getItem('draftly_items');
        return saved ? JSON.parse(saved) : [];
    });
    const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<FilterTab>('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    useEffect(() => {
        localStorage.setItem('draftly_items', JSON.stringify(items));
    }, [items]);

    const filteredItems = useMemo(() => {
        return items
            .filter(item => {
                const matchesSearch =
                    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (item.type === 'note' && item.content.toLowerCase().includes(searchQuery.toLowerCase())) ||
                    (item.type === 'checklist' && item.items.some(i => i.text.toLowerCase().includes(searchQuery.toLowerCase())));

                const matchesTab = activeTab === 'all' || item.type === activeTab;

                return matchesSearch && matchesTab;
            })
            .sort((a, b) => b.updatedAt - a.updatedAt);
    }, [items, searchQuery, activeTab]);

    const handleDeleteItem = (id: string) => {
        setItems(prev => prev.filter(item => item.id !== id));
        if (expandedItemId === id) {
            setExpandedItemId(null);
        }
    };

    const toggleExpandedItem = (id: string) => {
        setExpandedItemId(prev => (prev === id ? null : id));
    };

    const toggleChecklistItem = (checklistId: string, itemId: string) => {
        setItems(prev => prev.map(item => {
            if (item.id === checklistId && item.type === 'checklist') {
                return {
                    ...item,
                    updatedAt: Date.now(),
                    items: item.items.map(i => i.id === itemId ? { ...i, completed: !i.completed } : i)
                };
            }
            return item;
        }));
    };

    return {
        items,
        setItems,
        expandedItemId,
        searchQuery,
        activeTab,
        viewMode,
        filteredItems,
        setSearchQuery,
        setActiveTab,
        setViewMode,
        handleDeleteItem,
        toggleExpandedItem,
        toggleChecklistItem,
    };
}
