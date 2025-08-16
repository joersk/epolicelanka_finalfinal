import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [complaints, setComplaints] = useState({ current: [], past: [], assigned: [] });
  const [selectedComplaint, setSelectedComplaint] = useState(null); // For modal
  const [complaintLoading, setComplaintLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      const res = await axios.get("http://localhost:8000/admin/users", {
        withCredentials: true,
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
      setErrorMessage("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`http://localhost:8000/admin/users/${id}`, {
        withCredentials: true,
      });
      alert("User deleted successfully");
      fetchUsers();
      setSelectedUser(null);
      setComplaints({ current: [], past: [], assigned: [] });
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user");
    }
  };

  const viewDetails = async (id) => {
    try {
      const userRes = await axios.get(`http://localhost:8000/admin/users/${id}`, {
        withCredentials: true,
      });
      const user = userRes.data;
      setSelectedUser(user);

      if (user.role === "citizen") {
        const complaintsRes = await axios.get(
          `http://localhost:8000/admin/users/${id}/complaints`,
          { withCredentials: true }
        );
        setComplaints({
          current: complaintsRes.data.current || [],
          past: complaintsRes.data.past || [],
          assigned: [],
        });
      } else if (user.role === "police_officer") {
        const assignedRes = await axios.get(
          `http://localhost:8000/admin/users/${id}/assigned-complaints`,
          { withCredentials: true }
        );
        setComplaints({
          current: [],
          past: [],
          assigned: assignedRes.data || [],
        });
      } else {
        setComplaints({ current: [], past: [], assigned: [] });
      }
    } catch (err) {
      console.error("Error fetching user/complaints:", err);
      alert("Failed to fetch user details or complaints.");
    }
  };

  const fetchComplaintDetails = async (complaintId) => {
    try {
      setComplaintLoading(true);
      const res = await axios.get(
        `http://localhost:8000/admin/complaints/${complaintId}`,
        { withCredentials: true }
      );
      setSelectedComplaint(res.data);
    } catch (err) {
      console.error("Error fetching complaint details:", err);
      alert("Failed to load complaint details.");
    } finally {
      setComplaintLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white shadow-md rounded-lg mt-6">
      <h2 className="text-2xl font-bold mb-6 text-blue-700">User Management</h2>

      {errorMessage && <p className="text-red-500 mb-4">{errorMessage}</p>}
      {loading && <p className="text-gray-500">Loading users...</p>}

      <table className="w-full border-collapse border border-gray-300 mb-6">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">ID</th>
            <th className="border p-2">Username</th>
            <th className="border p-2">Role</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((user) => (
              <tr key={user.id} className="text-center hover:bg-gray-50">
                <td className="border p-2">{user.id}</td>
                <td className="border p-2">{user.username}</td>
                <td className="border p-2 capitalize">{user.role}</td>
                <td className="border p-2">
                  <button
                    onClick={() => viewDetails(user.id)}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="p-4 text-gray-500 text-center">
                No users found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {selectedUser && (
        <div className="bg-gray-50 border p-4 rounded-lg">
          <h3 className="text-xl font-semibold mb-2">User Details</h3>
          <p><strong>ID:</strong> {selectedUser.id}</p>
          <p><strong>Username:</strong> {selectedUser.username}</p>
          <p><strong>Role:</strong> {selectedUser.role}</p>

          {selectedUser.PoliceOfficer && (
            <div className="mt-2">
              <p><strong>Name:</strong> {selectedUser.PoliceOfficer.name}</p>
              <p><strong>Badge Number:</strong> {selectedUser.PoliceOfficer.badge_number}</p>
              <p><strong>Rank:</strong> {selectedUser.PoliceOfficer.rank}</p>
              <p><strong>Branch:</strong> {selectedUser.PoliceOfficer.branch}</p>
            </div>
          )}

          {selectedUser.role === "citizen" && (
            <>
              <h4 className="text-lg font-bold mt-4">Current Complaints</h4>
              {complaints.current.length > 0 ? (
                <ul className="list-disc pl-5">
                  {complaints.current.map((c) => (
                    <li
                      key={c.id}
                      onClick={() => fetchComplaintDetails(c.id)}
                      className="cursor-pointer text-blue-600 hover:underline"
                    >
                      {c.incident_type || "Untitled"} — {c.status}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No current complaints.</p>
              )}

              <h4 className="text-lg font-bold mt-4">Past Complaints</h4>
              {complaints.past.length > 0 ? (
                <ul className="list-disc pl-5">
                  {complaints.past.map((c) => (
                    <li
                      key={c.id}
                      onClick={() => fetchComplaintDetails(c.id)}
                      className="cursor-pointer text-blue-600 hover:underline"
                    >
                      {c.incident_type || "Untitled"} — {c.status}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No past complaints.</p>
              )}
            </>
          )}

          {selectedUser.role === "police_officer" && (
            <>
              <h4 className="text-lg font-bold mt-4">Assigned Complaints</h4>
              {complaints.assigned.length > 0 ? (
                <ul className="list-disc pl-5">
                  {complaints.assigned.map((c) => (
                    <li
                      key={c.id}
                      onClick={() => fetchComplaintDetails(c.id)}
                      className="cursor-pointer text-blue-600 hover:underline"
                    >
                      {c.incident_type || "Untitled"} — {c.status}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No complaints assigned.</p>
              )}
            </>
          )}

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => deleteUser(selectedUser.id)}
              className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600"
            >
              Delete User
            </button>
            <button
              onClick={() => setSelectedUser(null)}
              className="bg-gray-400 text-white px-4 py-1 rounded hover:bg-gray-500"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Complaint details modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg max-w-lg w-full shadow-lg relative">
            <h3 className="text-xl font-bold mb-4">Complaint Details</h3>
            {complaintLoading ? (
              <p>Loading...</p>
            ) : (
              <>
                <p><strong>ID:</strong> {selectedComplaint.id}</p>
                <p><strong>Full Name:</strong> {selectedComplaint.full_name}</p>
                <p><strong>Incident Type:</strong> {selectedComplaint.incident_type}</p>
                <p><strong>What Happened:</strong> {selectedComplaint.what_happened}</p>
                <p><strong>Status:</strong> {selectedComplaint.status}</p>
                <p><strong>Submitted At:</strong> {new Date(selectedComplaint.submitted_at).toLocaleString()}</p>

                {/* ✅ Officer Details */}
                {selectedComplaint.PoliceOfficer && (
                  <div className="mt-3 border-t pt-2">
                    <h4 className="font-bold">Assigned Officer</h4>
                    <p><strong>Name:</strong> {selectedComplaint.PoliceOfficer.name}</p>
                    <p><strong>Badge:</strong> {selectedComplaint.PoliceOfficer.badge_number}</p>
                    <p><strong>Rank:</strong> {selectedComplaint.PoliceOfficer.rank}</p>
                    <p><strong>Branch:</strong> {selectedComplaint.PoliceOfficer.branch}</p>
                  </div>
                )}

                {/* ✅ Slot Details */}
                {selectedComplaint.slot && (
                  <div className="mt-3 border-t pt-2">
                    <h4 className="font-bold">Slot Details</h4>
                    <p><strong>Date:</strong> {selectedComplaint.slot.date}</p>
                    <p><strong>From:</strong> {selectedComplaint.slot.time_from}</p>
                    <p><strong>To:</strong> {selectedComplaint.slot.time_to}</p>
                  </div>
                )}
              </>
            )}
            <button
              onClick={() => setSelectedComplaint(null)}
              className="mt-4 bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserManagement;
