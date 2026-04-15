import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type ExitConfirmDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onExit: () => void;
};

export function ExitConfirmDialog({ isOpen, onOpenChange, onExit }: ExitConfirmDialogProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md border border-border-theme bg-panel-bg rounded-none">
                <DialogHeader>
                    <DialogTitle className="text-text-main">Uncommitted changes detected</DialogTitle>
                </DialogHeader>
                <p className="text-sm text-text-muted">
                    You have uncommitted changes. Do you want to continue and exit without saving?
                </p>
                <DialogFooter className="bg-transparent border-t-0 p-0 pt-4">
                    <div className="flex flex-col-reverse sm:flex-row w-full justify-end gap-3">
                        <Button variant="outline" className="rounded-none w-full sm:w-auto" onClick={() => onOpenChange(false)}>
                            Stay
                        </Button>
                        <Button className="rounded-none bg-red-600 text-white hover:bg-red-700 w-full sm:w-auto" onClick={onExit}>
                            Continue Exit
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
