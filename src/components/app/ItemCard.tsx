import { MoreVertical, Clock } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AppItem } from '../../types';
import { cn } from '@/lib/utils';

type ItemCardProps = {
    item: AppItem;
    isExpanded: boolean;
    onToggleExpand: (id: string) => void;
    onEdit: (item: AppItem) => void;
    onDelete: (item: AppItem) => void;
    onToggleChecklistItem: (checklistId: string, itemId: string) => void;
};

export function ItemCard({
    item,
    isExpanded,
    onToggleExpand,
    onEdit,
    onDelete,
    onToggleChecklistItem,
}: ItemCardProps) {
    return (
        <Card
            className={cn(
                'group relative h-full border-border-theme transition-all hover:border-accent-theme/50 cursor-pointer overflow-hidden rounded-sm',
                item.color || 'bg-panel-bg'
            )}
            onClick={() => onToggleExpand(item.id)}
        >
            <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-xl font-serif font-normal leading-tight text-text-main group-hover:text-accent-theme transition-colors break-words">
                        {item.title}
                    </CardTitle>
                    <div className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'h-8 w-8 hover:bg-accent-dim/30 hover:text-accent-theme')}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <MoreVertical className="w-4 h-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-panel-bg border-border-theme text-text-main">
                                <DropdownMenuItem onClick={() => onEdit(item)} className="focus:bg-accent-dim focus:text-accent-theme">Edit</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-500 focus:bg-red-500/10 focus:text-red-500" onClick={() => onDelete(item)}>Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pb-6">
                {item.type === 'note' ? (
                    <p className={cn('text-sm font-serif text-text-main/70 whitespace-pre-wrap leading-relaxed', isExpanded ? 'line-clamp-none' : 'line-clamp-6')}>
                        {item.content}
                    </p>
                ) : (
                    <div className="space-y-3">
                        {(isExpanded ? item.items : item.items.slice(0, 5)).map((checkItem) => (
                            <div
                                key={checkItem.id}
                                className="flex items-center gap-3"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleChecklistItem(item.id, checkItem.id);
                                }}
                            >
                                <Checkbox
                                    checked={checkItem.completed}
                                    className="h-4 w-4 border-accent-theme data-[state=checked]:bg-accent-theme data-[state=checked]:text-bg-dark rounded-none"
                                />
                                <span className={cn('text-sm break-words', checkItem.completed ? 'line-through text-text-muted' : 'text-text-main/80')}>
                                    {checkItem.text || 'Empty item'}
                                </span>
                            </div>
                        ))}
                        {!isExpanded && item.items.length > 5 && (
                            <p className="text-[10px] uppercase tracking-widest text-accent-theme font-bold pt-2">
                                + {item.items.length - 5} more tasks
                            </p>
                        )}
                    </div>
                )}
            </CardContent>

            <CardFooter className="pt-0 flex flex-wrap items-center justify-between gap-y-2 border-t border-border-theme/50 mt-auto py-4">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] font-bold text-text-muted">
                    <Clock className="w-3 h-3 text-accent-theme" />
                    {new Date(item.updatedAt).toLocaleDateString()}
                </div>
                <Badge variant="outline" className="text-[9px] uppercase tracking-[0.2em] border-accent-theme/30 text-accent-theme bg-accent-dim/10 rounded-none px-2">
                    {item.type}
                </Badge>
            </CardFooter>
        </Card>
    );
}
