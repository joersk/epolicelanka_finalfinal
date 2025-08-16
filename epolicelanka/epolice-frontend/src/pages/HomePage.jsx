import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { useTranslation } from "react-i18next";
import AuthModal from "../components/AuthModal";

// Image imports
import LodgeComplaintImg from "../assets/Hompage/Lodge_a_complaint.png";
import TrackComplaintImg from "../assets/Hompage/Track_Complaint.png";
import PayFineImg from "../assets/Hompage/Pay_Fine.png";
import ClearanceImg from "../assets/Hompage/Clearance_Certificate.png";
import Logo from "../assets/logo/Epolice_Lanka_Log.png";

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const [intendedPath, setIntendedPath] = useState(null);

  const handleProtectedNav = (path) => {
    if (isAuthenticated) {
      navigate(path);
    } else {
      setIntendedPath(path);
      setShowModal(true);
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="bg-blue-50 py-16 text-center px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-blue-800 mb-4">
            {t("homepage.welcome")}
          </h1>
          <p className="text-lg text-gray-700 mb-6">
            {t("homepage.subtitle")}
          </p>
          <img
            src={Logo}
            alt="EPolice Logo"
            className="mx-auto w-20 h-20 object-contain"
          />
        </div>
      </section>

      {/* Services Section */}
      <section className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Lodge a Complaint */}
        <div
          onClick={() => handleProtectedNav("/complaint")}
          className="cursor-pointer bg-white shadow rounded-xl hover:bg-blue-100 transition overflow-hidden"
        >
          <img
            src={LodgeComplaintImg}
            alt={t("homepage.lodgeComplaint.title")}
            className="w-full h-40 object-cover"
          />
          <div className="p-6">
            <h2 className="text-xl font-bold mb-2">
              {t("homepage.lodgeComplaint.title")}
            </h2>
            <p>{t("homepage.lodgeComplaint.desc")}</p>
          </div>
        </div>

        {/* Track Complaint / Traffic Fine */}
        <div
          onClick={() => handleProtectedNav("/track")}
          className="cursor-pointer bg-white shadow rounded-xl hover:bg-blue-100 transition overflow-hidden"
        >
          <img
            src={TrackComplaintImg}
            alt={`${t("homepage.trackComplaint.title")} / Traffic Fine`}
            className="w-full h-40 object-cover"
          />
          <div className="p-6">
            <h2 className="text-xl font-bold mb-2">
              {t("homepage.trackComplaint.title")}
            </h2>
            <p>
              {t("homepage.trackComplaint.desc")}
            </p>
          </div>
        </div>

        {/* Pay Fine */}
        <div
          onClick={() => handleProtectedNav("/pay-fine")}
          className="cursor-pointer bg-white shadow rounded-xl hover:bg-blue-100 transition overflow-hidden"
        >
          <img
            src={PayFineImg}
            alt={t("homepage.payFine.title")}
            className="w-full h-40 object-cover"
          />
          <div className="p-6">
            <h2 className="text-xl font-bold mb-2">
              {t("homepage.payFine.title")}
            </h2>
            <p>{t("homepage.payFine.desc")}</p>
          </div>
        </div>

        {/* Clearance Certificate */}
        <div
          onClick={() => handleProtectedNav("/clearance")}
          className="cursor-pointer bg-white shadow rounded-xl hover:bg-blue-100 transition overflow-hidden"
        >
          <img
            src={ClearanceImg}
            alt={t("homepage.clearance.title")}
            className="w-full h-40 object-cover"
          />
          <div className="p-6">
            <h2 className="text-xl font-bold mb-2">
              {t("homepage.clearance.title")}
            </h2>
            <p>{t("homepage.clearance.desc")}</p>
          </div>
        </div>
      </section>

      {/* Auth Modal */}
      {showModal && (
        <AuthModal
          onClose={() => setShowModal(false)}
          intendedPath={intendedPath}
        />
      )}
    </>
  );
};

export default HomePage;