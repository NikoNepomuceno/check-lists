import { Filter } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FilterTab } from '../../types';

type AppFiltersProps = {
    activeTab: FilterTab;
    onTabChange: (tab: FilterTab) => void;
    filteredCount: number;
};

export function AppFilters({ activeTab, onTabChange, filteredCount }: AppFiltersProps) {
    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 sm:mb-10 gap-4">
            <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as FilterTab)} className="w-full sm:w-auto">
                <TabsList className="w-full sm:w-auto bg-panel-bg border border-border-theme p-1 rounded-sm overflow-x-auto whitespace-nowrap">
                    <TabsTrigger value="all" className="rounded-sm data-[state=active]:bg-accent-dim data-[state=active]:text-accent-theme text-text-muted px-4 sm:px-6">All</TabsTrigger>
                    <TabsTrigger value="note" className="rounded-sm data-[state=active]:bg-accent-dim data-[state=active]:text-accent-theme text-text-muted px-4 sm:px-6">Notes</TabsTrigger>
                    <TabsTrigger value="checklist" className="rounded-sm data-[state=active]:bg-accent-dim data-[state=active]:text-accent-theme text-text-muted px-4 sm:px-6">Checklists</TabsTrigger>
                </TabsList>
            </Tabs>

            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-text-muted font-bold">
                <Filter className="w-3 h-3 text-accent-theme" />
                <span>{filteredCount} Entries Found</span>
            </div>
        </div>
    );
}
