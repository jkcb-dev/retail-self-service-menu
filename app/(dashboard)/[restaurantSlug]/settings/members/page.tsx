"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { mapSupabaseError } from "@/lib/utils/errors";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import type { Database } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FormError } from "@/components/ui/form-error";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type MemberRole = Database["public"]["Enums"]["member_role"];

type MemberRow = {
  id: string;
  user_id: string;
  role: MemberRole;
  profiles: { full_name: string | null } | null;
};

const INVITE_ROLES: { value: "manager" | "staff"; label: string }[] = [
  { value: "manager", label: "Manager" },
  { value: "staff", label: "Staff" },
];

export default function MembersSettingsPage() {
  const router = useRouter();
  const { restaurant, role } = useRestaurantMembership();
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"manager" | "staff">("staff");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (role !== "owner") {
      router.replace(`/${restaurant.slug}/menu`);
    }
  }, [role, restaurant.slug, router]);

  async function loadMembers() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setCurrentUserId(user?.id ?? null);

    const { data, error: loadError } = await supabase
      .from("restaurant_members")
      .select("id, user_id, role, profiles(full_name)")
      .eq("restaurant_id", restaurant.id)
      .order("created_at", { ascending: true });

    if (loadError) {
      setError(mapSupabaseError(loadError));
    } else {
      setMembers((data as MemberRow[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (role !== "owner") return;
    loadMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurant.id, role]);

  const ownerCount = members.filter((m) => m.role === "owner").length;

  function canRemoveOrDemote(member: MemberRow) {
    if (member.user_id === currentUserId && member.role === "owner" && ownerCount <= 1) {
      return false;
    }
    return true;
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const supabase = createClient();
    const { error: inviteError } = await supabase.rpc("invite_member_by_email", {
      p_restaurant_id: restaurant.id,
      p_email: inviteEmail.trim(),
      p_role: inviteRole,
    });
    setSubmitting(false);
    if (inviteError) {
      setError(mapSupabaseError(inviteError));
      return;
    }
    setInviteEmail("");
    setInviteRole("staff");
    setInviteOpen(false);
    await loadMembers();
  }

  async function changeRole(member: MemberRow, newRole: MemberRole) {
    if (newRole === "owner") return;
    if (!canRemoveOrDemote(member) && member.role === "owner") return;
    setError(null);
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("restaurant_members")
      .update({ role: newRole })
      .eq("id", member.id);
    if (updateError) {
      setError(mapSupabaseError(updateError));
      return;
    }
    await loadMembers();
  }

  async function removeMember(member: MemberRow) {
    if (!canRemoveOrDemote(member)) return;
    setError(null);
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("restaurant_members")
      .delete()
      .eq("id", member.id);
    if (deleteError) {
      setError(mapSupabaseError(deleteError));
      return;
    }
    await loadMembers();
  }

  if (role !== "owner") {
    return <p className="text-muted-foreground">Redirigiendo...</p>;
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Miembros</h1>
          <p className="text-sm text-muted-foreground">
            Invita usuarios que ya tengan cuenta en /register.
          </p>
          <div className="mt-2 flex gap-3 text-sm">
            <Link
              href={`/${restaurant.slug}/settings`}
              className="text-muted-foreground underline"
            >
              Info del restaurante
            </Link>
            <span className="font-medium">Miembros</span>
          </div>
        </div>
        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger render={<Button />}>Invitar miembro</DialogTrigger>
          <DialogContent>
            <form onSubmit={handleInvite} className="flex flex-col gap-4">
              <DialogHeader>
                <DialogTitle>Invitar miembro</DialogTitle>
                <DialogDescription>
                  El correo debe corresponder a una cuenta ya registrada.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-2">
                <Label htmlFor="invite-email">Correo</Label>
                <Input
                  id="invite-email"
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="invite-role">Rol</Label>
                <Select
                  value={inviteRole}
                  onValueChange={(value) => {
                    if (value === "manager" || value === "staff") setInviteRole(value);
                  }}
                >
                  <SelectTrigger id="invite-role" className="w-full">
                    <SelectValue>
                      {(value: string) =>
                        INVITE_ROLES.find((r) => r.value === value)?.label ?? ""
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {INVITE_ROLES.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="submit" className="min-h-11" disabled={submitting}>
                  {submitting ? "Invitando..." : "Invitar"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {error ? <FormError message={error} /> : null}

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => {
              const isSelf = member.user_id === currentUserId;
              const allowMutate = canRemoveOrDemote(member);
              return (
                <TableRow key={member.id}>
                  <TableCell>
                    {member.profiles?.full_name?.trim() || "Sin nombre"}
                    {isSelf ? (
                      <span className="ml-2 text-xs text-muted-foreground">(tú)</span>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{member.role}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-wrap justify-end gap-2">
                      {member.role !== "owner" && (
                        <Select
                          value={member.role}
                          onValueChange={(value) => {
                            if (value === "manager" || value === "staff") {
                              changeRole(member, value);
                            }
                          }}
                        >
                          <SelectTrigger
                            className="min-h-11"
                            aria-label={`Cambiar rol de ${member.profiles?.full_name?.trim() || "miembro"}`}
                          >
                            <SelectValue>
                              {(value: string) =>
                                INVITE_ROLES.find((r) => r.value === value)?.label ??
                                value
                              }
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {INVITE_ROLES.map((r) => (
                              <SelectItem key={r.value} value={r.value}>
                                {r.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      <Button
                        variant="outline"
                        className="min-h-11"
                        disabled={!allowMutate || (isSelf && member.role === "owner")}
                        onClick={() => removeMember(member)}
                      >
                        Quitar
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
