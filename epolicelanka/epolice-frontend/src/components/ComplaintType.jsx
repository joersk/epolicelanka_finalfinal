import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import CrimeImg from "../assets/Complaint_Types/Crime_Complaints.png";
import TrafficImg from "../assets/Complaint_Types/Traffic_Complaints.png";
import MinorOffenseImg from "../assets/Complaint_Types/Minor_Offense.png";

const ComplaintType = () => {
  const { t } = useTranslation();

  const complaintTypes = [
    {
      title: t("complaintType.traffic.title"),
      description: t("complaintType.traffic.description"),
      image: TrafficImg,
      route: "/complaints/traffic",
    },
    {
      title: t("complaintType.crime.title"),
      description: t("complaintType.crime.description"),
      image: CrimeImg,
      route: "/complaints/crime",
    },
    {
      title: t("complaintType.minor.title"),
      description: t("complaintType.minor.description"),
      image: MinorOffenseImg,
      route: "/complaints/minor-offence",
    },
  ];

  return (
    <div className="p-4 min-h-screen bg-gray-100">
      <h1 className="text-3xl font-bold text-center mb-8 text-blue-800">
        {t("complaintType.pageTitle")}
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {complaintTypes.map((type) => (
          <Link to={type.route} key={type.title}>
            <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl cursor-pointer transition">
              <img
                src={type.image}
                alt={type.title}
                className="w-full h-40 object-cover"
              />
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-2 text-gray-800">
                  {type.title}
                </h2>
                <p className="text-gray-600">{type.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ComplaintType;
