"use client";

import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api-url";

interface UserItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  isApproved: boolean;
  createdAt: string;
}

const initialForm = {
  email: "",
  firstName: "",
  lastName: "",
  role: "staff",
};

export default function UserManagement() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [search]);

  async function fetchUsers() {
    setLoading(true);
    const url = getApiUrl(`/users?search=${encodeURIComponent(search)}`);
    const res = await fetch(url);
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  }

  function openAddModal() {
    setEditMode(false);
    setForm(initialForm);
    setModalOpen(true);
  }

  function openEditModal(user: UserItem) {
    setEditMode(true);
    setForm({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    });
    setSelectedUser(user);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    if (editMode && selectedUser) {
      await fetch(getApiUrl(`/users/${selectedUser.id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } else {
      await fetch(getApiUrl('/users'), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    }
    setModalOpen(false);
    fetchUsers();
    setLoading(false);
  }

  async function handleDelete(userId: string) {
    setLoading(true);
    await fetch(getApiUrl(`/users/${userId}`), { method: "DELETE" });
    fetchUsers();
    setLoading(false);
  }

  function openReviewModal(user: UserItem) {
    setSelectedUser(user);
    setReviewModalOpen(true);
  }

  async function handleApprove(userId: string) {
    setLoading(true);
    await fetch(getApiUrl(`/users/${userId}/approve`), { method: "POST" });
    setReviewModalOpen(false);
    fetchUsers();
    setLoading(false);
  }

  async function handleReject(userId: string) {
    setLoading(true);
    await fetch(getApiUrl(`/users/${userId}/reject`), { method: "POST" });
    setReviewModalOpen(false);
    fetchUsers();
    setLoading(false);
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by email or name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border rounded px-3 py-2 w-64"
        />
        <button className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700" onClick={openAddModal}>Add User</button>
      </div>
      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full">
          <thead>
            <tr className="bg-emerald-50">
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Role</th>
              <th className="px-4 py-2 text-left">Active</th>
              <th className="px-4 py-2 text-left">Approved</th>
              <th className="px-4 py-2 text-left">Created</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-8">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8">No users found.</td></tr>
            ) : (
              users.map(user => (
                <tr key={user.id} className="border-b">
                  <td className="px-4 py-2">{user.email}</td>
                  <td className="px-4 py-2">{user.firstName} {user.lastName}</td>
                  <td className="px-4 py-2">{user.role}</td>
                  <td className="px-4 py-2">{user.isActive ? "Yes" : "No"}</td>
                  <td className="px-4 py-2">{user.isApproved ? "Yes" : "No"}</td>
                  <td className="px-4 py-2">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button className="text-blue-600 hover:underline" onClick={() => openEditModal(user)}>Edit</button>
                    <button className="text-red-600 hover:underline" onClick={() => handleDelete(user.id)}>Delete</button>
                    {user.role === "user" && !user.isApproved && (
                      <button className="text-green-600 hover:underline" onClick={() => openReviewModal(user)}>Review</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* Modal for Add/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <form className="bg-white p-6 rounded shadow-lg min-w-[320px]" onSubmit={handleSave}>
            <div className="text-lg font-bold mb-4">{editMode ? "Edit" : "Add"} User</div>
            <div className="mb-2">
              <label className="block mb-1">Email</label>
              <input type="email" className="border rounded px-3 py-2 w-full" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required placeholder="Email address" title="Email address" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">First Name</label>
              <input type="text" className="border rounded px-3 py-2 w-full" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required placeholder="First name" title="First name" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Last Name</label>
              <input type="text" className="border rounded px-3 py-2 w-full" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} required placeholder="Last name" title="Last name" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Role</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="border rounded px-3 py-2 w-full" required title="User role">
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </select>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">Save</button>
              <button type="button" className="bg-gray-300 px-4 py-2 rounded" onClick={() => setModalOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
      {/* Modal for review/approve/reject */}
      {reviewModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg min-w-[320px]">
            <div className="text-lg font-bold mb-4">Review User</div>
            <div className="mb-2">Email: {selectedUser.email}</div>
            <div className="mb-2">Name: {selectedUser.firstName} {selectedUser.lastName}</div>
            <div className="mb-2">Role: {selectedUser.role}</div>
            <div className="mb-2">Active: {selectedUser.isActive ? "Yes" : "No"}</div>
            <div className="mb-2">Approved: {selectedUser.isApproved ? "Yes" : "No"}</div>
            <div className="flex gap-2 mt-4">
              <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700" onClick={() => handleApprove(selectedUser.id)}>Approve</button>
              <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700" onClick={() => handleReject(selectedUser.id)}>Reject</button>
              <button className="bg-gray-300 px-4 py-2 rounded" onClick={() => setReviewModalOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
