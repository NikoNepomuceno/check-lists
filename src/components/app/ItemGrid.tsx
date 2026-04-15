import { motion, AnimatePresence } from 'motion/react';
import { AppItem } from '../../types';
import { cn } from '@/lib/utils';
import { ItemCard } from './ItemCard';

type ItemGridProps = {
    items: AppItem[];
    viewMode: 'grid' | 'list';
    expandedItemId: string | null;
    onToggleExpand: (id: string) => void;
    onEdit: (item: AppItem) => void;
    onDelete: (item: AppItem) => void;
    onToggleChecklistItem: (checklistId: string, itemId: string) => void;
};

export function ItemGrid({
    items,
    viewMode,
    expandedItemId,
    onToggleExpand,
    onEdit,
    onDelete,
    onToggleChecklistItem,
}: ItemGridProps) {
    return (
        <div className={cn('grid gap-4 sm:gap-8', viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1')}>
            <AnimatePresence mode="popLayout">
                {items.map((item) => (
                    <motion.div
                        key={item.id}
                        layout
                        className={cn(viewMode === 'grid' && expandedItemId === item.id && 'sm:col-span-2 lg:col-span-2 xl:col-span-2')}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                    >
                        <ItemCard
                            item={item}
                            isExpanded={expandedItemId === item.id}
                            onToggleExpand={onToggleExpand}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onToggleChecklistItem={onToggleChecklistItem}
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
