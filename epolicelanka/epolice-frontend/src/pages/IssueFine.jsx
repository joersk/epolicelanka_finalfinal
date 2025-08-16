import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const IssueFine = () => {
  const [citizenIdentityType, setCitizenIdentityType] = useState("NIC");
  const [citizenIdentityNumber, setCitizenIdentityNumber] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [fineAmount, setFineAmount] = useState("");
  const [fineDescription, setFineDescription] = useState("");

  // New fields
  const [incidentDate, setIncidentDate] = useState("");
  const [incidentLocation, setIncidentLocation] = useState("");
  const [offenseType, setOffenseType] = useState("");
  const [speedRecorded, setSpeedRecorded] = useState("");
  const [speedLimit, setSpeedLimit] = useState("");
  const [courtRequired, setCourtRequired] = useState("No");

  const [fineMessage, setFineMessage] = useState("");
  const navigate = useNavigate();

  // ✅ Handle fine creation
  const handleCreateFine = async (e) => {
    e.preventDefault();
    setFineMessage("");
    try {
      await axios.post(
        "http://localhost:8000/fines",
        {
          citizen_identity_type: citizenIdentityType,
          citizen_identity_number: citizenIdentityNumber,
          vehicle_number: vehicleNumber,
          amount: fineAmount,
          description: fineDescription,

          // New fields
          incident_date: incidentDate,
          incident_location: incidentLocation,
          offense_type: offenseType,
          speed_recorded:
            speedRecorded === "" || speedRecorded === null
              ? null
              : Number(speedRecorded),
          speed_limit:
            speedLimit === "" || speedLimit === null
              ? null
              : Number(speedLimit),
          court_required: courtRequired === "Yes",
        },
        { withCredentials: true }
      );
      setFineMessage("✅ Fine issued successfully!");

      // Reset form
      setCitizenIdentityNumber("");
      setVehicleNumber("");
      setFineAmount("");
      setFineDescription("");
      setIncidentDate("");
      setIncidentLocation("");
      setOffenseType("");
      setSpeedRecorded("");
      setSpeedLimit("");
      setCourtRequired("No");
    } catch (err) {
      setFineMessage(
        "❌ Failed to issue fine. " + (err.response?.data?.message || "")
      );
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-blue-700">Issue New Fine</h1>

      <form
        onSubmit={handleCreateFine}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-6 rounded shadow"
      >
        {/* Citizen Details */}
        <div>
          <label className="block font-semibold">Identity Type:</label>
          <select
            value={citizenIdentityType}
            onChange={(e) => setCitizenIdentityType(e.target.value)}
            className="border rounded p-2 w-full"
          >
            <option value="NIC">NIC</option>
            <option value="Passport">Passport</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold">Identity Number:</label>
          <input
            type="text"
            value={citizenIdentityNumber}
            onChange={(e) => setCitizenIdentityNumber(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
        </div>

        <div>
          <label className="block font-semibold">Vehicle Number:</label>
          <input
            type="text"
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
        </div>

        <div>
          <label className="block font-semibold">Amount (LKR):</label>
          <input
            type="number"
            value={fineAmount}
            onChange={(e) => setFineAmount(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
        </div>

        {/* Incident Details */}
        <div>
          <label className="block font-semibold">Incident Date:</label>
          <input
            type="date"
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
        </div>

        <div>
          <label className="block font-semibold">Incident Location:</label>
          <input
            type="text"
            value={incidentLocation}
            onChange={(e) => setIncidentLocation(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
        </div>

        <div>
          <label className="block font-semibold">Offense Type:</label>
          <select
            value={offenseType}
            onChange={(e) => setOffenseType(e.target.value)}
            className="border rounded p-2 w-full"
            required
          >
            <option value="">Select offense</option>
            <option value="Speeding">Speeding</option>
            <option value="Illegal Parking">Illegal Parking</option>
            <option value="Reckless Driving">Reckless Driving</option>
            <option value="Signal Violation">Signal Violation</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Optional fields */}
        <div>
          <label className="block font-semibold">
            Speed Recorded (km/h) <span className="text-gray-500">(Optional)</span>
          </label>
          <input
            type="number"
            value={speedRecorded}
            onChange={(e) => setSpeedRecorded(e.target.value)}
            className="border rounded p-2 w-full"
            placeholder="Leave blank if not applicable"
          />
        </div>

        <div>
          <label className="block font-semibold">
            Speed Limit (km/h) <span className="text-gray-500">(Optional)</span>
          </label>
          <input
            type="number"
            value={speedLimit}
            onChange={(e) => setSpeedLimit(e.target.value)}
            className="border rounded p-2 w-full"
            placeholder="Leave blank if not applicable"
          />
        </div>

        <div>
          <label className="block font-semibold">Court Required:</label>
          <select
            value={courtRequired}
            onChange={(e) => setCourtRequired(e.target.value)}
            className="border rounded p-2 w-full"
            required
          >
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block font-semibold">Description:</label>
          <textarea
            value={fineDescription}
            onChange={(e) => setFineDescription(e.target.value)}
            className="border rounded p-2 w-full"
          />
        </div>

        {/* Buttons */}
        <div className="md:col-span-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/police/dashboard")}
            className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Issue Fine
          </button>
        </div>
      </form>

      {fineMessage && (
        <p
          className={`mt-4 text-sm ${
            fineMessage.startsWith("✅") ? "text-green-600" : "text-red-600"
          }`}
        >
          {fineMessage}
        </p>
      )}
    </div>
  );
};

export default IssueFine;