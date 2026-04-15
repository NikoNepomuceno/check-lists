import { Search, StickyNote, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

type EmptyStateProps = {
    searchQuery: string;
    onCreateItem: (type: 'note' | 'checklist') => void;
};

export function EmptyState({ searchQuery, onCreateItem }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 border border-border-theme rounded-full flex items-center justify-center mb-6 bg-panel-bg shadow-inner">
                <Search className="w-8 h-8 text-accent-theme/30" />
            </div>
            <h3 className="text-2xl font-serif font-normal text-text-main">The archives are empty</h3>
            <p className="text-text-muted max-w-sm mx-auto mt-3 text-sm leading-relaxed">
                {searchQuery
                    ? 'No entries match your search criteria. Try a different keyword.'
                    : 'Begin your journey by documenting your first thought or creating a system checklist.'}
            </p>
            {!searchQuery && (
                <div className="flex flex-col sm:flex-row w-full max-w-xs sm:max-w-none gap-3 sm:gap-4 mt-8 sm:mt-10">
                    <Button
                        onClick={() => onCreateItem('note')}
                        variant="outline"
                        className="w-full sm:w-auto gap-2 border-border-theme hover:border-accent-theme hover:text-accent-theme rounded-none uppercase tracking-widest text-[10px] font-bold px-6"
                    >
                        <StickyNote className="w-4 h-4" /> New Note
                    </Button>
                    <Button
                        onClick={() => onCreateItem('checklist')}
                        variant="outline"
                        className="w-full sm:w-auto gap-2 border-border-theme hover:border-accent-theme hover:text-accent-theme rounded-none uppercase tracking-widest text-[10px] font-bold px-6"
                    >
                        <CheckSquare className="w-4 h-4" /> New Checklist
                    </Button>
                </div>
            )}
        </div>
    );
}
