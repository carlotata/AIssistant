"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { TrashIcon, EditIcon, PlusIcon, LogsIcon } from "@/components/icons/admin-icons";
import { LoaderCircle } from "lucide-react";
import { LogView } from "./log-view";

interface User {
   id: number;
   name: string;
   email: string;
   role: "STUDENT" | "ADMIN";
   createdAt: string;
}

const userSchema = z.object({
   name: z.string().trim().min(1, "Name is required").max(120),
   email: z.string().email("Invalid email address"),
});

const createAdminSchema = userSchema.extend({
   password: z.string().min(8, "Password must be at least 8 characters"),
});

export function UserManagement() {
   const { user: currentUser } = useAuth();
   const queryClient = useQueryClient();
   const [showCreateModal, setShowCreateModal] = useState(false);
   const [editingUser, setEditingUser] = useState<User | null>(null);
   const [viewingLogs, setViewingLogs] = useState<User | null>(null);
   const [deletingUser, setDeletingUser] = useState<User | null>(null);
   const [search, setSearch] = useState("");
   const [actionError, setActionError] = useState<string | null>(null);
   const [roleConfirm, setRoleConfirm] = useState<{ user: User; role: string } | null>(null);

   const createForm = useForm({ resolver: zodResolver(createAdminSchema) });
   const editForm = useForm({ resolver: zodResolver(userSchema) });

   const { data, isLoading } = useQuery({
      queryKey: ["users"],
      queryFn: async () => {
         const res = await apiFetch<{ users: User[] }>("/admin/users");
         return res.users;
      },
   });

   const createMutation = useMutation({
      mutationFn: (body: any) =>
         apiFetch("/admin/create", {
            method: "POST",
            body: JSON.stringify(body),
         }),
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["users"] });
         setShowCreateModal(false);
         createForm.reset();
      },
      onError: (err: ApiError) =>
         setActionError(err.message || "Couldn't create the admin. Try again."),
   });

   const updateMutation = useMutation({
      mutationFn: ({ id, data }: { id: number; data: any }) =>
         apiFetch(`/admin/users/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
         }),
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["users"] });
         setEditingUser(null);
      },
      onError: (err: ApiError) => setActionError(err.message || "Couldn't update the user. Try again."),
   });

   const roleMutation = useMutation({
      mutationFn: ({ id, role }: { id: number; role: string }) =>
         apiFetch(`/admin/users/${id}/role`, {
            method: "PATCH",
            body: JSON.stringify({ role }),
         }),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
       onError: (err: ApiError) => { setActionError(err.message || "Couldn't change the role. Try again."); queryClient.invalidateQueries({ queryKey: ["users"] }); },
    });

   const deleteMutation = useMutation({
      mutationFn: (id: number) =>
         apiFetch(`/admin/users/${id}`, { method: "DELETE" }),
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); setDeletingUser(null); },
       onError: (err: ApiError) => setActionError(err.message || "Couldn't delete the user. Try again."),
    });

   if (isLoading)
      return (
         <div className="flex h-64 items-center justify-center">
            <LoaderCircle className="h-8 w-8 animate-spin text-accent" strokeWidth={1.5} />
         </div>
      );

   const activeErrors = (showCreateModal ? createForm.formState.errors : editForm.formState.errors) as Record<string, { message?: string } | undefined>;

   const users = data
      ? data
           .filter(
              (u) =>
                 u.name.toLowerCase().includes(search.toLowerCase()) ||
                 u.email.toLowerCase().includes(search.toLowerCase()),
           )
           .sort(
              (a, b) =>
                 (b.role === "ADMIN" ? 1 : 0) - (a.role === "ADMIN" ? 1 : 0),
           )
      : [];

   return (
      <div className="space-y-4">
         {/* Simple Search and Action Bar */}
         <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
               <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
               </svg>
               <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search users" placeholder="Search by name or email"
                  className="w-full rounded-lg bg-surface px-10 py-2 text-sm text-ink border border-line outline-none focus:border-accent transition-colors"
               />
            </div>
            <button
               onClick={() => setShowCreateModal(true)}
               className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accentfill px-4 py-2 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98] whitespace-nowrap">
               <PlusIcon className="h-4 w-4" />
               Add admin
            </button>
         </div>

         {/* User List */}
         <div className="space-y-2">
            {users.length > 0 ? (
               users.map((user) => {
                  const isSelf = currentUser?.id === user.id;
                  const isAdmin = user.role === "ADMIN";
                  const disableActions = isSelf || isAdmin;

                  return (
                     <div
                        key={user.id}
                        className="rounded-xl border border-line bg-surface/50 p-4 transition-colors hover:bg-surface">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                           {/* User Info */}
                           <div className="flex min-w-0 flex-1 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-raised text-sm font-medium text-ink2">
                                 {user.name[0].toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                 <div className="flex items-center gap-2">
                                    <h3 className="truncate text-sm font-medium text-ink">
                                       {user.name}
                                    </h3>
                                    {isSelf && (
                                       <span className="text-xs text-accent font-medium">You</span>
                                    )}
                                 </div>
                                 <p className="truncate text-xs text-muted">{user.email}</p>
                                  <p className="font-mono text-xs text-muted">Joined {new Date(user.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</p>
                                  {isSelf ? (
                                     <p className="text-xs text-muted">This is your account</p>
                                  ) : isAdmin ? (
                                     <p className="text-xs text-muted">Admin accounts cannot be edited here</p>
                                  ) : null}
                              </div>
                           </div>

                           {/* Role & Actions */}
                           <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                              <select
                                 value={user.role}
                                 onChange={(e) => setRoleConfirm({ user, role: e.target.value })}
                                 disabled={isSelf}
                                 className="rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-medium text-ink2 outline-none hover:border-line transition-colors disabled:opacity-50">
                                 <option value="STUDENT">Student</option>
                                 <option value="ADMIN">Admin</option>
                              </select>

                              <div className="flex items-center gap-1 sm:gap-2">
                                 <button
                                    onClick={() => setViewingLogs(user)}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-ink2 transition-colors duration-150 hover:bg-raised hover:text-ink"
                                    title="Logs">
                                    <LogsIcon className="h-4 w-4" />
                                    <span className="hidden md:inline text-xs font-medium">Logs</span>
                                 </button>

                                 <button
                                    disabled={disableActions}
                                    onClick={() => {
                                       setEditingUser(user);
                                       editForm.reset(user);
                                    }}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-ink2 transition-colors duration-150 hover:bg-raised hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
                                    title="Edit">
                                    <EditIcon className="h-4 w-4" />
                                    <span className="hidden md:inline text-xs font-medium">Edit</span>
                                 </button>

                                 <button
                                    disabled={disableActions}
                                    onClick={() => setDeletingUser(user)}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-neg transition-colors duration-150 hover:bg-neg/10 disabled:opacity-40 disabled:cursor-not-allowed"
                                    title="Delete">
                                    <TrashIcon className="h-4 w-4" />
                                    <span className="hidden md:inline text-xs font-medium">Delete</span>
                                 </button>
                              </div>
                           </div>
                        </div>
                     </div>
                  );
               })
            ) : (
               <div className="py-12 text-center text-muted text-sm">No users found matching your search.</div>
            )}
         </div>

         {actionError && (
             <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-neg/20 bg-neg/10 px-4 py-3 text-sm text-neg">
                <span>{actionError}</span>
                <button type="button" onClick={() => setActionError(null)} className="min-h-11 shrink-0 rounded-lg px-3 font-medium transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Dismiss</button>
             </div>
          )}
          {roleConfirm && (
             <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/80 p-4">
                <div role="dialog" aria-modal="true" aria-labelledby="role-title" className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6">
                   <h2 id="role-title" className="text-lg font-medium text-ink">{roleConfirm.role === "ADMIN" ? `Make ${roleConfirm.user.name} an admin?` : `Remove ${roleConfirm.user.name}'s admin access?`}</h2>
                   <p className="mt-2 text-sm text-ink2">{roleConfirm.role === "ADMIN" ? "They will be able to manage accounts and view activity logs." : "They will return to a student account."}</p>
                   <div className="mt-6 flex gap-3">
                      <button type="button" onClick={() => setRoleConfirm(null)} className="min-h-11 flex-1 rounded-lg border border-line2 bg-surface font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Cancel</button>
                      <button type="button" disabled={roleMutation.isPending} onClick={() => { roleMutation.mutate({ id: roleConfirm.user.id, role: roleConfirm.role }); setRoleConfirm(null); }} className="min-h-11 flex-1 rounded-lg bg-accentfill font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98] disabled:opacity-50">Confirm</button>
                   </div>
                </div>
             </div>
          )}
          {/* Modals */}
         {(showCreateModal || editingUser || viewingLogs || deletingUser) && (
            <div className="fixed inset-0 z-100 flex items-center justify-center bg-bg/80 p-4">
               <div className="w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface">
                  {viewingLogs ? (
                     <div className="flex flex-col max-h-[85vh]">
                        <div className="border-b border-line p-4">
                           <h3 className="text-sm font-medium text-ink">Activity for {viewingLogs.name}</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4">
                           <LogView userId={viewingLogs.id} />
                        </div>
                        <div className="p-4 border-t border-line">
                           <button
                              onClick={() => setViewingLogs(null)}
                              className="min-h-11 w-full rounded-lg bg-raised py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-press active:scale-[0.98]">
                              Close
                           </button>
                        </div>
                     </div>
                  ) : deletingUser ? (
                     <div className="p-6 space-y-4 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neg/10 text-neg">
                           <TrashIcon className="h-6 w-6" />
                        </div>
                        <div>
                           <h3 className="text-lg font-medium text-ink">Delete user?</h3>
                           <p className="mt-1 text-sm text-ink2">This will permanently remove {deletingUser.name}.</p>
                        </div>
                        <div className="flex gap-2 pt-2">
                           <button
                              onClick={() => setDeletingUser(null)}
                              className="min-h-11 flex-1 rounded-lg border border-line py-2 text-sm font-medium text-ink2 transition-colors duration-150 hover:bg-raised active:scale-[0.98]">
                              Cancel
                           </button>
                           <button
                               onClick={() => deleteMutation.mutate(deletingUser.id)}
                               disabled={deleteMutation.isPending}
                               className="min-h-11 flex-1 rounded-lg bg-neg py-2 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-neg/90 active:scale-[0.98] disabled:opacity-50">
                               {deleteMutation.isPending ? "Deleting" : "Delete"}
                            </button>
                        </div>
                     </div>
                  ) : (
                     <form
                        onSubmit={
                           showCreateModal
                              ? createForm.handleSubmit((data) => createMutation.mutate(data))
                              : editForm.handleSubmit((data) => updateMutation.mutate({ id: editingUser!.id, data }))
                        }
                        className="p-6 space-y-4">
                        <h3 className="text-lg font-medium text-ink">
                           {showCreateModal ? "New admin" : "Edit user"}
                        </h3>
                        <div className="space-y-4">
                            <div>
                               <label htmlFor="admin-name" className="block text-sm font-medium text-ink2">Name</label>
                               <input
                                  id="admin-name"
                                  autoComplete="name"
                                  {...(showCreateModal ? createForm.register("name") : editForm.register("name"))}
                                  aria-invalid={!!activeErrors.name}
                                  aria-describedby={activeErrors.name ? "admin-name-error" : undefined}
                                  className="mt-2 w-full rounded-lg border border-line2 bg-bg p-2.5 text-sm text-ink placeholder:text-muted outline-none focus:border-accent"
                                  placeholder="Ada Student"
                               />
                               {activeErrors.name && <p id="admin-name-error" className="mt-1.5 text-xs text-neg">{String(activeErrors.name.message)}</p>}
                            </div>
                            <div>
                               <label htmlFor="admin-email" className="block text-sm font-medium text-ink2">Email</label>
                               <input
                                  id="admin-email"
                                  type="email"
                                  autoComplete="email"
                                  {...(showCreateModal ? createForm.register("email") : editForm.register("email"))}
                                  aria-invalid={!!activeErrors.email}
                                  aria-describedby={activeErrors.email ? "admin-email-error" : undefined}
                                  className="mt-2 w-full rounded-lg border border-line2 bg-bg p-2.5 text-sm text-ink placeholder:text-muted outline-none focus:border-accent"
                                  placeholder="ada@example.com"
                               />
                               {activeErrors.email && <p id="admin-email-error" className="mt-1.5 text-xs text-neg">{String(activeErrors.email.message)}</p>}
                            </div>
                            {showCreateModal && (
                               <div>
                                  <label htmlFor="admin-password" className="block text-sm font-medium text-ink2">Password</label>
                                  <input
                                     id="admin-password"
                                     type="password"
                                     autoComplete="new-password"
                                     {...createForm.register("password")}
                                     aria-invalid={!!activeErrors.password}
                                     aria-describedby={activeErrors.password ? "admin-password-error" : undefined}
                                     className="mt-2 w-full rounded-lg border border-line2 bg-bg p-2.5 text-sm text-ink placeholder:text-muted outline-none focus:border-accent"
                                     placeholder="Minimum 8 characters"
                                  />
                                  {activeErrors.password && <p id="admin-password-error" className="mt-1.5 text-xs text-neg">{String(activeErrors.password.message)}</p>}
                               </div>
                            )}
                         </div>
                         <div className="flex gap-2 pt-2">
                           <button
                              type="button"
                              onClick={() => {
                                 setShowCreateModal(false);
                                 setEditingUser(null);
                              }}
                              className="min-h-11 flex-1 rounded-lg border border-line py-2 text-sm font-medium text-ink2 transition-colors duration-150 hover:bg-raised active:scale-[0.98]">
                              Cancel
                           </button>
                           <button
                              type="submit"
                              className="min-h-11 flex-1 rounded-lg bg-accentfill py-2 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98] disabled:opacity-50">
                              Save
                           </button>
                        </div>
                     </form>
                  )}
               </div>
            </div>
         )}
      </div>
   );
}
