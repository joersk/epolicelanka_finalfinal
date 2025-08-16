// src/pages/TrackFine.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";

const TrackFine = () => {
  const { t } = useTranslation();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get("http://localhost:8000/fines/history", {
          withCredentials: true,
        });
        setHistory(res.data.fines || []);
      } catch (err) {
        console.error("Error fetching fine history:", err);
        setErrorMessage(t("payFine.errors.historyFailed"));
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [t]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-blue-700">
        {t("trackFine.title", "Past Fine Payments")}
      </h1>

      {loading ? (
        <p>{t("payFine.loadingHistory")}</p>
      ) : errorMessage ? (
        <p className="text-red-500">{errorMessage}</p>
      ) : history.length === 0 ? (
        <p className="text-gray-500">{t("trackFine.noHistory", "No past fine payments found.")}</p>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">{t("payFine.table.fineId")}</th>
                <th className="border p-2">{t("payFine.table.description")}</th>
                <th className="border p-2">{t("payFine.table.amount")}</th>
                <th className="border p-2">{t("payFine.table.paidDate")}</th>
                <th className="border p-2">{t("payFine.table.paymentRef")}</th>
              </tr>
            </thead>
            <tbody>
              {history.map((fine) => (
                <tr key={fine.id} className="text-center">
                  <td className="border p-2">{fine.id}</td>
                  <td className="border p-2">
                    {fine.description || t("payFine.noDescription")}
                  </td>
                  <td className="border p-2">{fine.amount}</td>
                  <td className="border p-2">
                    {fine.paid_at
                      ? new Date(fine.paid_at).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="border p-2">{fine.payment_reference || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TrackFine;