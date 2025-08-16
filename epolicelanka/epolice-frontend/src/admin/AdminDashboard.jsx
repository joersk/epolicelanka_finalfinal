import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../stylings/admin.css";

const AdminDashboard = () => {
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  const [available, setAvailable] = useState(1);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [officerQuery, setOfficerQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [searchResults, setSearchResults] = useState([]);
  const navigate = useNavigate();

  // Fetch slots for selected date
  const fetchSlots = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/slots?date=${date}`, {
        withCredentials: true,
      });
      setSlots(res.data);
    } catch (err) {
      console.error("Failed to fetch slots", err);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, [date]);

  // Search Officers
  const searchOfficers = async () => {
    try {
      const res = await axios.get("http://localhost:8000/police/officers", {
        params: { name: officerQuery, branch: branchFilter },
        withCredentials: true,
      });
      setSearchResults(res.data);
    } catch (err) {
      console.error("Error searching officers", err);
    }
  };

  useEffect(() => {
    searchOfficers();
  }, [officerQuery, branchFilter]);

  // Add slot
  const handleAddSlot = async () => {
    if (!fromTime || !toTime) {
      alert("Please fill in all time fields.");
      return;
    }
    try {
      await axios.post(
        "http://localhost:8000/slots",
        {
          date,
          time_from: fromTime,
          time_to: toTime,
          available_slots: available,
        },
        { withCredentials: true }
      );
      setFromTime("");
      setToTime("");
      setAvailable(1);
      fetchSlots();
    } catch (err) {
      console.error("Error adding slot", err);
    }
  };

  // Assign officer
  const assignOfficer = async (officerId) => {
    if (!selectedSlotId) {
      alert("Please select a slot first");
      return;
    }
    try {
      await axios.post(
        `http://localhost:8000/slots/${selectedSlotId}/assign-officer`,
        { officerId },
        { withCredentials: true }
      );
      setOfficerQuery("");
      setSearchResults([]);
      fetchSlots();
    } catch (err) {
      console.error("Error assigning officer", err);
    }
  };

  // Remove officer
  const removeOfficer = async (slotId, officerId) => {
    try {
      await axios.delete(
        `http://localhost:8000/slots/${slotId}/remove-officer/${officerId}`,
        { withCredentials: true }
      );
      fetchSlots();
    } catch (err) {
      console.error("Error removing officer", err);
    }
  };

  // Delete slot
  const deleteSlot = async (id) => {
    try {
      await axios.delete(`http://localhost:8000/slots/${id}`, {
        withCredentials: true,
      });
      fetchSlots();
    } catch (err) {
      console.error("Error deleting slot", err);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:8000/auth/logout", {}, { withCredentials: true });
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <div className="admin-dashboard p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Admin Dashboard</h2>
        <button
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      {/* User Management */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-xl font-semibold mb-4">User Management</h3>
        <div className="flex gap-4">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            onClick={() => navigate("/admin/create-officer")}
          >
            Create Officer
          </button>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            onClick={() => navigate("/admin/users")}
          >
            Manage Users
          </button>
        </div>
      </div>

      {/* Slot Management */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-xl font-semibold mb-4">Slot Management</h3>

        <label className="block font-medium">Select Date:</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border px-2 py-1 rounded mb-4"
        />

        <div className="flex gap-2 mb-4">
          <input
            type="time"
            value={fromTime}
            onChange={(e) => setFromTime(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="time"
            value={toTime}
            onChange={(e) => setToTime(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="number"
            min="1"
            value={available}
            onChange={(e) => setAvailable(Number(e.target.value))}
            className="border px-2 py-1 rounded w-20"
          />
          <button
            onClick={handleAddSlot}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Add Slot
          </button>
        </div>
      </div>

      {/* Officer Assignment */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-xl font-semibold mb-4">Officer Assignment</h3>

        <label className="block font-medium">Select Slot:</label>
        <select
          className="border px-2 py-1 rounded mb-4"
          value={selectedSlotId}
          onChange={(e) => setSelectedSlotId(e.target.value)}
        >
          <option value="">-- Select a slot --</option>
          {slots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {slot.time_from} - {slot.time_to}
            </option>
          ))}
        </select>

        <label className="block font-medium">Filter by Branch:</label>
        <select
          className="border px-2 py-1 rounded mb-4"
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
        >
          <option value="All">All Branches</option>
          <option value="Traffic Branch">Traffic Branch</option>
          <option value="Crime Branch">Crime Branch</option>
          <option value="Minor Offense Branch">Minor Offense Branch</option>
        </select>

        <input
          type="text"
          placeholder="Search officers..."
          value={officerQuery}
          onChange={(e) => setOfficerQuery(e.target.value)}
          className="border px-2 py-1 rounded mb-4 w-full"
        />

        {searchResults.length > 0 && (
          <ul className="border p-2 rounded max-h-40 overflow-y-auto">
            {searchResults.map((officer) => (
              <li
                key={officer.id}
                className="hover:bg-gray-100 px-2 py-1 cursor-pointer"
                onClick={() => assignOfficer(officer.id)}
              >
                {officer.name} ({officer.branch})
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Slots Table */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">Slots Overview</h3>
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">From</th>
              <th className="border p-2">To</th>
              <th className="border p-2">Available</th>
              <th className="border p-2">Officers</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {slots.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center p-4">
                  No slots for this date.
                </td>
              </tr>
            ) : (
              slots.map((slot) => (
                <tr key={slot.id}>
                  <td className="border p-2">{slot.time_from}</td>
                  <td className="border p-2">{slot.time_to}</td>
                  <td className="border p-2">{slot.available_slots}</td>
                  <td className="border p-2">
                    {slot.officers?.length > 0 ? (
                      <ul>
                        {slot.officers.map((officer) => (
                          <li key={officer.id}>
                            {officer.name} ({officer.branch})
                            <button
                              onClick={() => removeOfficer(slot.id, officer.id)}
                              className="text-red-500 ml-2"
                            >
                              ✕
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "None"
                    )}
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => deleteSlot(slot.id)}
                      className="text-red-500"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;