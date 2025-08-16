import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const PoliceOfficerDashboard = () => {
  const [username, setUsername] = useState("");
  const [branch, setBranch] = useState("");
  const [officerId, setOfficerId] = useState(null);

  const [selectedDate, setSelectedDate] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Complaint modal
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusInput, setStatusInput] = useState("");

  // === Fines management state ===
  const [fines, setFines] = useState([]);
  const [fineSearch, setFineSearch] = useState("");
  const [loadingFines, setLoadingFines] = useState(false);
  const [fineError, setFineError] = useState(null);

  const navigate = useNavigate();

  // ✅ Fetch logged-in officer details
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get("http://localhost:8000/auth/me", {
          withCredentials: true,
        });

        console.log("Officer /auth/me response:", response.data);

        if (response.data?.user) {
          setUsername(response.data.user.username || "");
          setBranch(response.data.user.branch || "");
          // OfficerId will now be sent by backend explicitly
          if (response.data.user.officerId) {
            setOfficerId(response.data.user.officerId);
          }
        } else {
          alert("Session expired. Please log in again.");
          navigate("/police/login");
        }
      } catch (err) {
        console.error("Failed to load officer details:", err?.message);
        alert("Failed to load officer details. Please log in again.");
        navigate("/police/login");
      }
    };
    fetchUser();
  }, [navigate]);

  // === Complaints fetch (non-traffic branch only) ===
  useEffect(() => {
    if (branch && branch !== "Traffic Fine Branch") {
      const fetchComplaints = async () => {
        try {
          setLoading(true);
          setError(null);
          let url = "http://localhost:8000/police/complaints";
          if (selectedDate) {
            url = `http://localhost:8000/police/complaints/by-date?date=${selectedDate}`;
          }
          const response = await axios.get(url, { withCredentials: true });
          setComplaints(response.data.complaints || []);
        } catch (err) {
          console.error("Failed to fetch complaints:", err?.message);
          setError("Failed to fetch complaints");
        } finally {
          setLoading(false);
        }
      };
      fetchComplaints();
    }
  }, [selectedDate, branch]);

  // === Fetch fines for Traffic Fine Branch ===
  const fetchFines = async () => {
    if (branch !== "Traffic Fine Branch" || !officerId) {
      console.warn("Skipping fines fetch — branch or officerId missing");
      return;
    }
    try {
      setLoadingFines(true);
      setFineError(null);
      let url = "http://localhost:8000/fines/officer/my-fines";
      if (fineSearch.trim()) {
        url += `?search=${encodeURIComponent(fineSearch.trim())}`;
      }
      console.log("Fetching fines from:", url);
      const res = await axios.get(url, { withCredentials: true });
      console.log("Fetched fines data:", res.data);
      setFines(res.data.fines || []);
    } catch (err) {
      console.error("Failed to fetch fines:", err?.message);
      setFineError("Failed to load fines");
    } finally {
      setLoadingFines(false);
    }
  };

  useEffect(() => {
    if (branch === "Traffic Fine Branch" && officerId) {
      fetchFines();
    }
  }, [branch, officerId]);

  // Complaint modal open/close
  const openModal = (complaint) => {
    setSelectedComplaint(complaint);
    setStatusInput(complaint.status || "");
  };

  const closeModal = () => {
    setSelectedComplaint(null);
    setStatusInput("");
  };

  const updateStatus = async () => {
    if (!statusInput.trim()) {
      alert("Status cannot be empty");
      return;
    }
    try {
      setLoading(true);
      await axios.put(
        `http://localhost:8000/police/complaints/${selectedComplaint.id}/status`,
        { status: statusInput },
        { withCredentials: true }
      );
      setComplaints((prev) =>
        prev.map((c) =>
          c.id === selectedComplaint.id ? { ...c, status: statusInput } : c
        )
      );
      alert("Status updated");
      closeModal();
    } catch (err) {
      console.error("Failed to update status:", err?.message);
      alert("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:8000/auth/logout", {}, { withCredentials: true });
      navigate("/police/login");
    } catch (err) {
      console.error("Logout failed:", err?.message);
      alert("Logout failed");
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="text-lg font-semibold text-blue-700">
          Logged in as: {username || "Loading..."}{" "}
          <span className="text-gray-500 text-sm">({branch || "..."})</span>
        </div>
        <button
          onClick={handleLogout}
          className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      {/* === Traffic Fine Branch view === */}
      {branch === "Traffic Fine Branch" && (
        <>
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 text-blue-700">Traffic Fine Management</h2>
            <p className="mb-4 text-gray-600">
              You are assigned to the Traffic Fine Branch. You can issue new fines or view fines you’ve issued.
            </p>
            <button
              onClick={() => navigate("/police/issue-fine")}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-lg"
            >
              ➕ Issue New Fine
            </button>
          </div>

          {/* === Fines List with Search === */}
          <div className="bg-white rounded shadow p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">My Issued Fines</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={fineSearch}
                  onChange={(e) => setFineSearch(e.target.value)}
                  placeholder="Filter by NIC/Passport"
                  className="border rounded p-2 text-sm"
                />
                <button
                  onClick={fetchFines}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  Search
                </button>
                {fineSearch && (
                  <button
                    onClick={() => {
                      setFineSearch("");
                      fetchFines();
                    }}
                    className="px-3 py-1 bg-gray-400 text-white rounded hover:bg-gray-500 text-sm"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {loadingFines && <p>Loading fines...</p>}
            {fineError && <p className="text-red-600">{fineError}</p>}
            {!loadingFines && !fineError && fines.length === 0 && (
              <p className="text-gray-500">No fines found.</p>
            )}

            {!loadingFines && fines.length > 0 && (
              <table className="w-full border text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-2 border">ID</th>
                    <th className="p-2 border">Citizen</th>
                    <th className="p-2 border">Identity</th>
                    <th className="p-2 border">Vehicle</th>
                    <th className="p-2 border">Amount</th>
                    <th className="p-2 border">Status</th>
                    <th className="p-2 border">Issued At</th>
                  </tr>
                </thead>
                <tbody>
                  {fines.map((fine) => (
                    <tr key={fine.id} className="hover:bg-gray-50">
                      <td className="p-2 border">{fine.id}</td>
                      <td className="p-2 border">
                        {fine.Citizen
                          ? `${fine.Citizen.first_name} ${fine.Citizen.second_name}`
                          : "-"}
                      </td>
                      <td className="p-2 border">
                        {fine.citizen_identity_type} - {fine.citizen_identity_number}
                      </td>
                      <td className="p-2 border">{fine.vehicle_number || "-"}</td>
                      <td className="p-2 border">{fine.amount}</td>
                      <td className="p-2 border">{fine.status}</td>
                      <td className="p-2 border">
                        {new Date(fine.issued_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* === Complaints view (other branches) === */}
      {branch && branch !== "Traffic Fine Branch" && (
        <>
          <h1 className="text-2xl font-bold mb-6 text-blue-700">
            Your Assigned Complaints
          </h1>
          <div className="mb-6">
            <label htmlFor="date" className="mr-2 font-semibold">
              Filter by Date:
            </label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border rounded p-1"
            />
            {selectedDate && (
              <button
                onClick={() => setSelectedDate("")}
                className="ml-3 text-sm text-red-600 hover:underline"
              >
                Clear
              </button>
            )}
          </div>

          {loading && <div>Loading complaints...</div>}
          {error && <div className="text-red-500">{error}</div>}

          {!loading && !error && complaints.length > 0 ? (
            <ul className="space-y-4">
              {complaints.map((c) => (
                <li
                  key={c.id}
                  className="border p-4 rounded shadow-sm hover:shadow-md cursor-pointer"
                  onClick={() => openModal(c)}
                >
                  <strong>ID:</strong> {c.id} <br />
                  <strong>Type:</strong> {c.incident_type} <br />
                  <strong>Status:</strong> {c.status || "Pending"}
                </li>
              ))}
            </ul>
          ) : (
            !loading &&
            !error && (
              <p className="text-gray-600">
                No complaints available for the selected date.
              </p>
            )
          )}

          {/* Complaint Modal */}
          {selectedComplaint && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded p-6 max-w-lg w-full relative">
                <button
                  onClick={closeModal}
                  className="absolute top-2 right-2 text-gray-700"
                >
                  &times;
                </button>
                <h2 className="text-xl font-bold mb-4">Complaint Details</h2>

                <div className="mb-4 text-sm text-gray-700">
                  <p><strong>ID:</strong> {selectedComplaint.id}</p>
                  <p><strong>Type:</strong> {selectedComplaint.incident_type}</p>
                  <p><strong>Current Status:</strong> {selectedComplaint.status || "Pending"}</p>
                </div>

                <div className="mt-4">
                  <label className="block font-semibold">Update Status:</label>
                  <input
                    type="text"
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="border rounded p-2 w-full"
                    placeholder="Enter new status"
                  />
                </div>
                <div className="flex justify-end mt-4">
                  <button
                    onClick={updateStatus}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Update Status
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PoliceOfficerDashboard;