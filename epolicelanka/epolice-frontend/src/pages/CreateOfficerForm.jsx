import React, { useState } from "react";
import axios from "../api/axios";

const CreateOfficerForm = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    badge_number: "",
    rank: "",
    branch: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!formData.username || !formData.password || !formData.name || !formData.badge_number || !formData.branch) {
      setMessage("All required fields must be filled.");
      return;
    }
    if (formData.password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    try {
      const res = await axios.post(
        "/admin/users/create-officer",
        formData,
        { withCredentials: true }
      );
      setMessage("✅ Officer account created successfully.");
      setFormData({
        username: "",
        password: "",
        name: "",
        badge_number: "",
        rank: "",
        branch: "",
      });
      console.log("Officer created:", res.data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error creating officer account.");
    }
  };

  return (
    <div className="p-6 bg-white rounded shadow-lg max-w-md mx-auto mt-6">
      <h2 className="text-xl font-bold mb-4">Create New Police Officer Account</h2>
      {message && <p className="mb-3 text-red-600">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <input
          type="text"
          name="badge_number"
          placeholder="Badge Number"
          value={formData.badge_number}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <input
          type="text"
          name="rank"
          placeholder="Rank (Optional)"
          value={formData.rank}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <select
          name="branch"
          value={formData.branch}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="">Select Branch</option>
          <option value="Traffic Branch">Traffic Branch</option>
          <option value="Crime Branch">Crime Branch</option>
          <option value="Minor Offense Branch">Minor Offense Branch</option>
          <option value="Traffic Fine Branch">Traffic Fine Branch</option>
        </select>
        <button
          type="submit"
          className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
        >
          Create Officer
        </button>
      </form>
    </div>
  );
};

export default CreateOfficerForm;
