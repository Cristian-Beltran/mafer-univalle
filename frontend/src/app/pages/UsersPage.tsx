import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUsersStore } from "@/features/users/users.store";
import { UserForm } from "@/features/users/forms/UserForm";
import { UsersTable } from "@/features/users/components/UsersTable";
import { toast } from "sonner";
import type { User } from "@/shared/types/domain";
import { Plus, FunnelSimple } from "@phosphor-icons/react";
import { ConfirmActionDialog } from "@/shared/components/ConfirmActionDialog";

export function UsersPage() {
  const users = useUsersStore((state) => state.users);
  const fetchAll = useUsersStore((state) => state.fetchAll);
  const create = useUsersStore((state) => state.create);
  const update = useUsersStore((state) => state.update);
  const resetPassword = useUsersStore((state) => state.resetPassword);
  const toggleActive = useUsersStore((state) => state.toggleActive);
  const remove = useUsersStore((state) => state.remove);
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editRole, setEditRole] = useState<"admin" | "empleado">("empleado");
  const [newPassword, setNewPassword] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<"toggle" | "delete">("toggle");
  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const visibleUsers = showInactive ? users : users.filter((user) => user.isActive !== false);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Usuarios</h2>
          <Button variant="secondary" onClick={() => setShowInactive((prev) => !prev)}>
            <FunnelSimple size={16} />
            {showInactive ? "Ocultar inactivos" : "Ver inactivos"}
          </Button>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-primary-foreground" title="Agregar usuario">
            <Plus size={16} />
          </DialogTrigger>
          <DialogContent className="min-w-[90vw] lg:min-w-[700px]">
            <DialogHeader><DialogTitle>Crear empleado/admin</DialogTitle></DialogHeader>
            <UserForm
              onSubmit={async (payload) => {
                try {
                  await create(payload);
                  toast.success("Usuario creado");
                  setOpen(false);
                } catch {
                  toast.error("No se pudo crear el usuario");
                }
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle>Empleados</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <UsersTable
            data={visibleUsers}
            onEdit={(user) => {
              setSelectedUser(user);
              setEditName(user.name ?? "");
              setEditUsername(user.username);
              setEditRole((user.role as "admin" | "empleado") ?? "empleado");
              setEditOpen(true);
            }}
            onResetPassword={(user) => {
              setSelectedUser(user);
              setNewPassword("");
              setResetOpen(true);
            }}
            onToggle={async (user) => {
              setSelectedUser(user);
              setConfirmMode("toggle");
              setConfirmOpen(true);
            }}
            onDelete={async (user) => {
              setSelectedUser(user);
              setConfirmMode("delete");
              setConfirmOpen(true);
            }}
          />
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="min-w-[90vw] lg:min-w-[650px]">
          <DialogHeader><DialogTitle>Editar usuario</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Input value={editName} onChange={(event) => setEditName(event.target.value)} placeholder="Nombre" />
            <Input value={editUsername} onChange={(event) => setEditUsername(event.target.value)} placeholder="Usuario" />
            <select className="h-10 w-full rounded-md border bg-background px-3" value={editRole} onChange={(event) => setEditRole(event.target.value as "admin" | "empleado") }>
              <option value="empleado">empleado</option>
              <option value="admin">admin</option>
            </select>
            <Button
              onClick={async () => {
                if (!selectedUser) return;
                try {
                  await update(selectedUser.id, { name: editName, username: editUsername, role: editRole });
                  toast.success("Usuario actualizado");
                  setEditOpen(false);
                } catch {
                  toast.error("No se pudo actualizar usuario");
                }
              }}
            >
              Guardar cambios
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="min-w-[90vw] lg:min-w-[500px]">
          <DialogHeader><DialogTitle>Resetear contrasena</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="Nueva contrasena" />
            <Button
              onClick={async () => {
                if (!selectedUser) return;
                try {
                  await resetPassword(selectedUser.id, newPassword);
                  toast.success("Contrasena actualizada");
                  setResetOpen(false);
                } catch {
                  toast.error("No se pudo resetear contrasena");
                }
              }}
            >
              Resetear
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={confirmMode === "toggle" ? "Confirmar cambio de estado" : "Confirmar borrado logico"}
        description={
          confirmMode === "toggle"
            ? `Se ${selectedUser?.isActive ? "deshabilitara" : "habilitara"} el usuario ${selectedUser?.username}.`
            : `El usuario ${selectedUser?.username} quedara deshabilitado para iniciar sesion.`
        }
        confirmLabel={confirmMode === "toggle" ? "Confirmar" : "Deshabilitar"}
        destructive={confirmMode === "delete"}
        onConfirm={async () => {
          if (!selectedUser) return;
          try {
            if (confirmMode === "toggle") {
              await toggleActive(selectedUser.id);
              toast.success("Estado actualizado");
            } else {
              await remove(selectedUser.id);
              toast.success("Usuario deshabilitado");
            }
          } catch {
            toast.error("No se pudo completar la accion");
          }
        }}
      />
    </section>
  );
}
