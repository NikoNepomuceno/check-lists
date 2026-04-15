import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AppItem } from '../../types';

type DeleteConfirmDialogProps = {
    item: AppItem | null;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
};

export function DeleteConfirmDialog({ item, isOpen, onOpenChange, onConfirm }: DeleteConfirmDialogProps) {
    const itemTypeLabel = item?.type === 'checklist' ? 'checklist' : 'note';

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-md border border-border-theme bg-panel-bg rounded-none">
                <DialogHeader>
                    <DialogTitle className="text-text-main">Delete {itemTypeLabel}?</DialogTitle>
                </DialogHeader>
                <p className="text-sm text-text-muted leading-relaxed">
                    {item
                        ? `This will permanently remove “${item.title}”. This action cannot be undone.`
                        : 'This will permanently remove the selected entry. This action cannot be undone.'}
                </p>
                <DialogFooter className="bg-transparent border-t-0 p-0 pt-4">
                    <div className="flex flex-col-reverse sm:flex-row w-full justify-end gap-3">
                        <Button variant="outline" className="rounded-none w-full sm:w-auto" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" className="rounded-none w-full sm:w-auto" onClick={onConfirm}>
                            Delete
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}