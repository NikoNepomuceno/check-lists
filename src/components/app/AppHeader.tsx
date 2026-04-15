import { Plus, Search, StickyNote, CheckSquare, LayoutGrid, List as ListIcon } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

type AppHeaderProps = {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    viewMode: 'grid' | 'list';
    onToggleViewMode: () => void;
    onCreateItem: (type: 'note' | 'checklist') => void;
};

export function AppHeader({
    searchQuery,
    onSearchChange,
    viewMode,
    onToggleViewMode,
    onCreateItem,
}: AppHeaderProps) {
    return (
        <header className="sticky top-0 z-30 w-full border-b border-border-theme bg-panel-bg/90 backdrop-blur-md">
            <div className="container mx-auto h-20 px-4 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="w-10 h-10 border border-accent-theme/30 rounded flex items-center justify-center bg-accent-dim/20">
                        <StickyNote className="w-6 h-6 text-accent-theme" />
                    </div>
                    <h1 className="text-xl sm:text-2xl font-serif font-normal tracking-wide text-accent-theme truncate">Draftly</h1>
                </div>

                <div className="flex-1 max-w-md mx-8 hidden md:block">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                        <Input
                            placeholder="Search archives..."
                            className="pl-10 bg-bg-dark/50 border-border-theme focus-visible:ring-accent-theme/50 text-text-main placeholder:text-text-muted rounded-sm"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onToggleViewMode}
                        className="text-text-muted hover:text-text-main hover:bg-accent-dim/20"
                    >
                        {viewMode === 'grid' ? <ListIcon className="w-5 h-5" /> : <LayoutGrid className="w-5 h-5" />}
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger className={cn(buttonVariants({ variant: 'default' }), 'rounded-sm gap-2 bg-accent-theme text-bg-dark hover:bg-accent-theme/90 font-medium px-3 sm:px-6')}>
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline uppercase tracking-widest text-xs">New Entry</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 bg-panel-bg border-border-theme text-text-main">
                            <DropdownMenuItem onClick={() => onCreateItem('note')} className="gap-2 focus:bg-accent-dim focus:text-accent-theme">
                                <StickyNote className="w-4 h-4" /> Note
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onCreateItem('checklist')} className="gap-2 focus:bg-accent-dim focus:text-accent-theme">
                                <CheckSquare className="w-4 h-4" /> Checklist
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
