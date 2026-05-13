import type { ColumnDef } from "@tanstack/react-table";
import type { User } from "@/shared/types/domain";
import { DataTable } from "@/shared/components/table/DataTable";
import { Button } from "@/components/ui/button";
import { PencilSimple, Key, ToggleLeft, Trash } from "@phosphor-icons/react";
import { IconButton } from "@/shared/components/IconButton";

function createColumns(
  onEdit: (user: User) => void,
  onResetPassword: (user: User) => void,
  onToggle: (user: User) => void,
  onDelete: (user: User) => void,
): ColumnDef<User>[] {
  return [
    { accessorKey: "name", header: "Nombre" },
    { accessorKey: "username", header: "Usuario" },
    { accessorKey: "role", header: "Rol" },
    { accessorKey: "isActive", header: "Estado", cell: ({ row }) => (row.original.isActive ? "Activo" : "Inactivo") },
    {
      id: "acciones",
      header: "Acciones",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <IconButton icon={<PencilSimple size={14} />} label="Editar" onClick={() => onEdit(row.original)} variant="default" />
          <IconButton icon={<Key size={14} />} label="Restablecer clave" onClick={() => onResetPassword(row.original)} />
          <Button size="sm" variant="secondary" onClick={() => onToggle(row.original)}>
            <ToggleLeft size={14} /> {row.original.isActive ? "Deshabilitar" : "Habilitar"}
          </Button>
          <IconButton icon={<Trash size={14} />} label="Borrado logico" onClick={() => onDelete(row.original)} destructive />
        </div>
      ),
    },
  ];
}

export function UsersTable({
  data,
  onEdit,
  onResetPassword,
  onToggle,
  onDelete,
}: {
  data: User[];
  onEdit: (user: User) => void;
  onResetPassword: (user: User) => void;
  onToggle: (user: User) => void;
  onDelete: (user: User) => void;
}) {
  return <DataTable data={data} columns={createColumns(onEdit, onResetPassword, onToggle, onDelete)} />;
}
