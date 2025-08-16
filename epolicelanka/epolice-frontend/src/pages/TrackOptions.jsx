// src/pages/citizen/TrackOptions.jsx
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const TrackOptions = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="p-6 max-w-lg mx-auto text-center">
      <h1 className="text-2xl font-bold mb-6 text-blue-700">
        {t("trackOptions.title")}
      </h1>
      <div className="flex flex-col gap-4">
        {/* Track Complaint */}
        <button
          onClick={() => navigate("/track-complaint")}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          {t("trackOptions.trackComplaint")}
        </button>

        {/* Track Fine Payments */}
        <button
          onClick={() => navigate("/track-fine")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {t("trackOptions.trackFine")}
        </button>
      </div>
    </div>
  );
};

export default TrackOptions;