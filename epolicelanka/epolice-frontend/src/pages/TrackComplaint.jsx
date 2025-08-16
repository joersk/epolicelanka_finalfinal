import { useEffect, useState } from "react";
import axios from "../api/axios";
import { useTranslation } from "react-i18next";

const TrackComplaint = () => {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await axios.get("/complaints/my-complaints", {
          withCredentials: true,
        });
        if (response.data.length > 0) {
          setComplaints(response.data);
          setNotFound(false);
        } else {
          setNotFound(true);
        }
      } catch (err) {
        console.error("Failed to fetch complaints", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  if (loading) {
    return (
      <div className="text-center text-blue-700 font-semibold">
        {t("trackComplaint.loading")}
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="text-center text-red-600 font-semibold">
        {t("trackComplaint.notFound")}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-blue-700 mb-6 text-center">
        {t("trackComplaint.title")}
      </h1>
      {complaints.map((c, index) => (
        <div
          key={index}
          className="bg-white border border-gray-200 rounded-xl p-5 shadow mb-6"
        >
          {/* Complaint Type */}
          <h2 className="text-lg font-semibold text-blue-800 mb-2">
            {c.complaint_type} {t("trackComplaint.complaint")}
          </h2>

          {/* Status Badge */}
          <div className="inline-block mb-4 px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-lg font-medium">
            Status: {c.status}
          </div>

          {/* Complaint Details */}
          <div className="space-y-1 text-sm">
            <p><strong>{t("form.full_name")}:</strong> {c.full_name}</p>
            <p><strong>{t("form.age")}:</strong> {c.age}</p>
            <p><strong>{t("form.gender")}:</strong> {c.gender}</p>
            <p><strong>{t("form.home_address")}:</strong> {c.home_address}</p>
            <p><strong>{t("form.id_number")}:</strong> {c.id_number}</p>
            <p><strong>{t("form.phone_number")}:</strong> {c.phone_number}</p>
            <p><strong>{t("form.religion")}:</strong> {c.religion}</p>
            <p><strong>{t("form.nationality")}:</strong> {c.nationality}</p>
            <p><strong>{t("form.occupation")}:</strong> {c.occupation}</p>
            <p><strong>{t("form.work_address")}:</strong> {c.work_address}</p>
            <p><strong>{t("form.marital_status")}:</strong> {c.marital_status}</p>
            <p><strong>{t("form.grama_division")}:</strong> {c.grama_division}</p>
            <p><strong>Incident Type:</strong> {c.incident_type}</p>
            <p><strong>{t("form.what_happened")}:</strong> {c.what_happened}</p>
            <p><strong>{t("form.where")}:</strong> {c.where}</p>
            <p><strong>{t("form.when")}:</strong> {new Date(c.when).toLocaleString()}</p>
            <p><strong>{t("form.how_occurred")}:</strong> {c.how_occurred}</p>
            <p><strong>{t("form.damage_value")}:</strong> {c.damage_value}</p>
            <p><strong>{t("trackComplaint.submittedAt")}:</strong> {new Date(c.submitted_at).toLocaleString()}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TrackComplaint;