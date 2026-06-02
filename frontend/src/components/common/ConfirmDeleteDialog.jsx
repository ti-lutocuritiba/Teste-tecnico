import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export function ConfirmDeleteDialog({ open, onOpenChange, onConfirm, loading }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Excluir candidato?</DialogTitle>
                    <DialogDescription>
                        Essa ação não pode ser desfeita. O candidato e seus dados serão removidos permanentemente.
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="flex justify-end gap-3">
                    <Button
                        variant="destructive"
                        onClick={() => onOpenChange(false)}
                        disabled={loading}
                        className="cursor-pointer hover:scale-105 transition-all"
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={loading}
                        className="cursor-pointer hover:scale-105 transition-all"
                    >
                        {loading ? "Excluindo..." : "Excluir"}
                    </Button>

                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}