import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { ChecklistItem } from '../../types';
import { ITEM_COLORS } from '../../constants/app';

type EditorDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    newItemType: 'note' | 'checklist';
    newItemTitle: string;
    newItemContent: string;
    newItemChecklist: ChecklistItem[];
    newItemColor: string;
    onColorChange: (value: string) => void;
    onTitleChange: (value: string) => void;
    onContentChange: (value: string) => void;
    onToggleChecklistItem: (id: string) => void;
    onChecklistTextChange: (id: string, text: string) => void;
    onRemoveChecklistItem: (id: string) => void;
    onAddChecklistItem: () => void;
    onDiscard: () => void;
    onCommit: () => void;
};

export function EditorDialog({
    isOpen,
    onOpenChange,
    newItemType,
    newItemTitle,
    newItemContent,
    newItemChecklist,
    newItemColor,
    onColorChange,
    onTitleChange,
    onContentChange,
    onToggleChecklistItem,
    onChecklistTextChange,
    onRemoveChecklistItem,
    onAddChecklistItem,
    onDiscard,
    onCommit,
}: EditorDialogProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent
                showCloseButton={false}
                className={cn(
                    'sm:max-w-[700px] max-h-[calc(100dvh-1rem)] sm:max-h-[90vh] overflow-hidden flex flex-col p-0 border border-border-theme shadow-2xl transition-colors duration-500 rounded-none',
                    newItemColor
                )}
            >
                <DialogHeader className="p-4 sm:p-8 pb-4 gap-4">
                    <div className="flex items-start justify-between gap-3">
                        <Badge variant="outline" className="uppercase tracking-[0.2em] text-[10px] font-bold border-accent-theme text-accent-theme rounded-none px-3 py-1">
                            {newItemType}
                        </Badge>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => onOpenChange(false)}
                            className="shrink-0 rounded-none border border-border-theme/70 bg-bg-dark/40 text-text-muted hover:text-text-main hover:border-accent-theme/50 hover:bg-accent-dim/20"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                    <div className="flex flex-wrap items-center justify-start gap-2">
                        {ITEM_COLORS.map((color) => (
                            <button
                                key={color.value}
                                onClick={() => onColorChange(color.value)}
                                className={cn(
                                    'w-5 h-5 rounded-full border transition-all',
                                    color.value,
                                    newItemColor === color.value
                                        ? 'border-accent-theme scale-125 shadow-[0_0_10px_rgba(197,160,89,0.3)]'
                                        : 'border-border-theme hover:scale-110'
                                )}
                                title={color.name}
                            />
                        ))}
                    </div>
                    <Input
                        placeholder="Entry Title"
                        className="text-2xl sm:text-3xl font-serif font-normal border-none bg-transparent focus-visible:ring-0 p-0 placeholder:text-text-muted text-text-main"
                        value={newItemTitle}
                        onChange={(e) => onTitleChange(e.target.value)}
                        autoFocus
                    />
                    <div className="text-[10px] uppercase tracking-[0.2em] text-accent-theme font-bold mt-4">
                        {newItemType === 'note' ? 'Refinement Notes' : 'Implementation Checklist'}
                    </div>
                </DialogHeader>

                <ScrollArea className="flex-1 min-h-0 px-4 sm:px-8 py-4">
                    {newItemType === 'note' ? (
                        <Textarea
                            placeholder="Document your thoughts..."
                            className="min-h-[220px] sm:min-h-[350px] border-none bg-transparent focus-visible:ring-0 p-0 resize-none text-base sm:text-lg font-serif leading-relaxed placeholder:text-text-muted/50 text-text-main/90"
                            value={newItemContent}
                            onChange={(e) => onContentChange(e.target.value)}
                        />
                    ) : (
                        <div className="space-y-4">
                            {newItemChecklist.map((checklistItem) => (
                                <div key={checklistItem.id} className="flex items-center gap-4 group border-b border-border-theme/50 py-2">
                                    <Checkbox
                                        checked={checklistItem.completed}
                                        className="h-5 w-5 border-accent-theme data-[state=checked]:bg-accent-theme data-[state=checked]:text-bg-dark rounded-none"
                                        onCheckedChange={() => onToggleChecklistItem(checklistItem.id)}
                                    />
                                    <Input
                                        placeholder="Task description..."
                                        className={cn(
                                            'border-none bg-transparent focus-visible:ring-0 p-0 h-auto text-base',
                                            checklistItem.completed ? 'line-through text-text-muted' : 'text-text-main'
                                        )}
                                        value={checklistItem.text}
                                        onChange={(e) => onChecklistTextChange(checklistItem.id, e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                onAddChecklistItem();
                                            }
                                        }}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-500 hover:bg-red-500/10"
                                        onClick={() => onRemoveChecklistItem(checklistItem.id)}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                variant="ghost"
                                className="w-full justify-start gap-3 text-text-muted hover:text-accent-theme hover:bg-accent-dim/10 rounded-none py-6"
                                onClick={onAddChecklistItem}
                            >
                                <Plus className="w-4 h-4" />
                                <span className="uppercase tracking-widest text-[10px] font-bold">Add Task</span>
                            </Button>
                        </div>
                    )}
                </ScrollArea>

                <DialogFooter className="p-4 sm:p-8 pt-4 border-t border-border-theme/50 bg-bg-dark/20 backdrop-blur-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-text-muted font-bold text-center sm:text-left">
                            Last Synchronized: {new Date().toLocaleDateString()}
                        </div>
                        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
                            <Button variant="ghost" onClick={onDiscard} className="w-full sm:w-auto text-text-muted hover:text-text-main rounded-none uppercase tracking-widest text-[10px] font-bold">
                                Discard
                            </Button>
                            <Button
                                onClick={onCommit}
                                className="w-full sm:w-auto bg-accent-theme text-bg-dark hover:bg-accent-theme/90 rounded-none uppercase tracking-widest text-[10px] font-bold px-8"
                            >
                                Commit Entry
                            </Button>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
