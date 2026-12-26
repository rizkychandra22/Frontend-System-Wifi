import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserActions, type ActionState } from "@/features/user/actions";
import { EmployeeTable } from "@/features/user/employee-table";
import { CustomerTable } from "@/features/user/customer-table";
import { useUsers } from "@/hooks/use-users";
import { getUserData } from "@/lib/auth-utils";
import type { User } from "@/lib/api/users";

export default function UserPage() {
  const isAdmin = getUserData()?.role?.toLowerCase() === "admin";
  const { users, errorMessage } = useUsers();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("employee");
  const [actionState, setActionState] = useState<ActionState>({
    type: null,
    user: null,
  });

  const query = searchQuery.toLowerCase();
  const filteredUsers = users.filter(
    (user) => user.name.toLowerCase().includes(query) || user.phone.toLowerCase().includes(query),
  );
  const employees = filteredUsers.filter((user) => user.role === "employee");
  const customers = filteredUsers.filter((user) => user.role === "customer");
  const employeeCustomers = filteredUsers.filter((user) => user.role === "customer");

  const renderEmployeeTable = () => (
    <EmployeeTable
      employees={employees}
      onView={(user) => setActionState({ type: "view", user })}
      onEdit={(user) => setActionState({ type: "edit", user })}
      onResetIP={(user) => setActionState({ type: "reset", user })}
      onDelete={(user) => setActionState({ type: "delete", user })}
    />
  );

  const renderCustomerTable = (data: User[], employeeView = false) => (
    <CustomerTable
      customers={data}
      onView={(user) => setActionState({ type: "view", user })}
      onEdit={(user) => setActionState({ type: "edit", user })}
      onDelete={(user) => setActionState({ type: "delete", user })}
      isEmployeeView={employeeView}
    />
  );

  const targetRole = isAdmin ? activeTab : "customer";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {isAdmin ? "Manajemen Pengguna" : "Pelanggan Saya"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isAdmin
            ? "Kelola data karyawan dan pelanggan untuk sistem WiFi."
            : "Kelola daftar pelanggan yang Anda tambahkan ke dalam sistem."}
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          Gagal memuat data pengguna: {errorMessage}
        </div>
      )}

      {isAdmin && (
        <div className="w-full border-b border-border">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid h-auto w-full grid-cols-2 justify-start rounded-none border-none bg-transparent p-0 sm:flex sm:w-auto sm:gap-6">
              <TabsTrigger
                value="employee"
                className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1.5 text-[13px] font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
              >
                Karyawan ({employees.length})
              </TabsTrigger>
              <TabsTrigger
                value="customer"
                className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1.5 text-[13px] font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
              >
                Pelanggan ({customers.length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama atau nomor telepon..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-8 rounded-lg border border-border/60 bg-muted/50 pl-9 text-[13px] shadow-none transition-colors focus:bg-background"
          />
        </div>

        <Button
          size="sm"
          onClick={() => setActionState({ type: "add", user: null, role: targetRole })}
          className="h-8 w-full shrink-0 rounded-lg px-3.5 text-[13px] font-medium shadow-sm sm:w-auto"
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Tambah {targetRole === "employee" ? "Karyawan" : "Pelanggan"}
        </Button>
      </div>

      {isAdmin ? (
        <Tabs value={activeTab}>
          <TabsContent value="employee" className="mt-0">
            {renderEmployeeTable()}
          </TabsContent>
          <TabsContent value="customer" className="mt-0">
            {renderCustomerTable(customers)}
          </TabsContent>
        </Tabs>
      ) : (
        renderCustomerTable(employeeCustomers, true)
      )}

      <UserActions
        actionState={actionState}
        onClose={() => setActionState({ type: null, user: null })}
        isEmployeeView={!isAdmin}
      />
    </div>
  );
}
