// src/pages/PayFine.jsx
import React, { useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";

const PayFine = () => {
  const { t } = useTranslation();
  const [identityType, setIdentityType] = useState("NIC");
  const [identityNumber, setIdentityNumber] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Search unpaid fines
  const handleSearch = async () => {
    if (!identityNumber || !vehicleNumber) {
      setErrorMessage(t("payFine.errors.missingDetails"));
      return;
    }
    try {
      setLoading(true);
      setErrorMessage("");
      const res = await axios.get("http://localhost:8000/fines/search", {
        params: {
          identity_type: identityType,
          identity_number: identityNumber,
          vehicle_number: vehicleNumber,
        },
        withCredentials: true,
      });
      setFines(res.data.fines || []);
    } catch (err) {
      console.error("Error searching fines:", err);
      setErrorMessage(t("payFine.errors.searchFailed"));
    } finally {
      setLoading(false);
    }
  };

  // Initiate Stripe payment (redirect)
  const handlePay = async (fineId) => {
    try {
      const res = await axios.post(
        `http://localhost:8000/fines/${fineId}/initiate-payment`,
        {},
        { withCredentials: true }
      );

      if (res.data && res.data.url) {
        window.location.href = res.data.url;
      } else {
        alert(t("payFine.errors.paymentFailed"));
      }
    } catch (err) {
      console.error("Error initiating payment:", err);
      alert(err.response?.data?.message || t("payFine.errors.paymentFailed"));
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-blue-700">
        {t("payFine.title")}
      </h1>

      {/* Search Form */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block font-semibold mb-1">
              {t("payFine.identityType")}
            </label>
            <select
              value={identityType}
              onChange={(e) => setIdentityType(e.target.value)}
              className="border p-2 rounded w-full"
            >
              <option value="NIC">{t("payFine.nic")}</option>
              <option value="Passport">{t("payFine.passport")}</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {t("payFine.identityNumber")}
            </label>
            <input
              type="text"
              value={identityNumber}
              onChange={(e) => setIdentityNumber(e.target.value)}
              className="border p-2 rounded w-full"
              placeholder={t("payFine.identityPlaceholder")}
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {t("payFine.vehicleNumber")}
            </label>
            <input
              type="text"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              className="border p-2 rounded w-full"
              placeholder={t("payFine.vehiclePlaceholder")}
            />
          </div>
        </div>
        {errorMessage && <p className="text-red-500 mb-3">{errorMessage}</p>}
        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? t("payFine.searching") : t("payFine.searchButton")}
        </button>
      </div>

      {/* Unpaid Fines Table */}
      {fines.length > 0 ? (
        <div className="bg-white shadow rounded-lg overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">{t("payFine.table.fineId")}</th>
                <th className="border p-2">{t("payFine.table.description")}</th>
                <th className="border p-2">{t("payFine.table.amount")}</th>
                <th className="border p-2">{t("payFine.table.issuedDate")}</th>
                <th className="border p-2">{t("payFine.table.vehicleNo")}</th>
                <th className="border p-2">{t("payFine.table.violation")}</th>
                <th className="border p-2">{t("payFine.table.court")}</th>
                <th className="border p-2">{t("payFine.table.action")}</th>
              </tr>
            </thead>
            <tbody>
              {fines.map((fine) => (
                <tr key={fine.id} className="text-center">
                  <td className="border p-2">{fine.id}</td>
                  <td className="border p-2">
                    {fine.description || t("payFine.noDescription")}
                  </td>
                  <td className="border p-2">{fine.amount}</td>
                  <td className="border p-2">
                    {new Date(fine.issued_at).toLocaleDateString()}
                  </td>
                  <td className="border p-2">{fine.vehicle_number || "-"}</td>
                  <td className="border p-2">{fine.offense_type || "-"}</td>
                  <td className="border p-2">
                    {fine.court_required ? t("payFine.yes") : t("payFine.no")}
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => handlePay(fine.id)}
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      {t("payFine.payNow")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !loading && <p className="text-gray-500">{t("payFine.noFines")}</p>
      )}
    </div>
  );
};

export default PayFine;