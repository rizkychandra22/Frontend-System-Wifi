import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateProfile } from "@/features/auth/hooks/use-profile";
import { getUserData, removeToken } from "@/lib/auth-utils";

export default function CustomerAccountPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUserData());
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
  });
  const { updateProfile, isUpdating } = useUpdateProfile();
  const name = user?.name ?? "Akun Customer";
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    removeToken();
    navigate("/login", { replace: true });
  };

  const handleEditOpen = (open: boolean) => {
    if (open) {
      setForm({
        name: user?.name ?? "",
        phone: user?.phone ?? "",
        address: user?.address ?? "",
      });
    }
    setIsEditOpen(open);
  };

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await updateProfile(form);
      setUser(getUserData());
      setIsEditOpen(false);
      toast.success("Profil berhasil diperbarui");
    } catch {
      toast.error("Gagal memperbarui profil");
    }
  };

  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
      <div className="flex justify-center pt-2">
        <div
          className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-background bg-muted text-3xl font-medium text-foreground shadow-sm"
          aria-label={`Foto profil ${name}`}
        >
          {initials || "N"}
        </div>
      </div>

      <Card className="rounded-2xl border-border/70 bg-card shadow-none">
        <CardContent className="space-y-5 p-5 text-sm">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Nama Lengkap</p>
            <p className="font-medium">{name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Nomor Telepon</p>
            <p className="font-medium">{user?.phone ?? "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Status Akun</p>
            <p className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
              Pelanggan
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full"
            onClick={() => handleEditOpen(true)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Ubah Profil
          </Button>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={handleEditOpen}>
        <DialogContent className="w-[90%] max-w-[500px] rounded-xl p-5">
          <DialogHeader>
            <DialogTitle>Ubah Profil</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProfile} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="customer-profile-name">Nama Lengkap</Label>
              <Input
                id="customer-profile-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer-profile-phone">Nomor Telepon</Label>
              <Input
                id="customer-profile-phone"
                inputMode="tel"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer-profile-address">Alamat</Label>
              <Textarea
                id="customer-profile-address"
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                placeholder="Masukkan alamat Anda"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => handleEditOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? "Menyimpan..." : "Simpan Profil"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Button type="button" variant="outline" className="h-11 w-full" onClick={handleLogout}>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Keluar dari akun
      </Button>
    </div>
  );
}
