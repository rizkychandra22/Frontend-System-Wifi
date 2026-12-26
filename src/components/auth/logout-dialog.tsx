import type { MouseEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { removeToken } from "@/lib/auth-utils";

interface LogoutAlertDialogProps {
  children: ReactNode;
}

export function LogoutAlertDialog({ children }: LogoutAlertDialogProps) {
  const navigate = useNavigate();

  const handleConfirmLogout = (event: MouseEvent) => {
    event.preventDefault();
    removeToken();
    navigate("/login", { replace: true });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="w-[90%] max-w-[360px] rounded-md p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center text-lg font-semibold">Keluar</AlertDialogTitle>
          <AlertDialogDescription className="mt-2 mb-4 text-center text-[15px] text-foreground/80">
            Apakah Anda yakin ingin keluar?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="mt-2 flex flex-row justify-center gap-3">
          <AlertDialogCancel className="mt-0 h-8 w-24 rounded-lg border border-border bg-background text-[13px] font-medium text-foreground hover:bg-muted">
            Batal
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirmLogout}
            className="h-8 w-24 rounded-lg text-[13px] font-medium"
          >
            Ya, Keluar
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
