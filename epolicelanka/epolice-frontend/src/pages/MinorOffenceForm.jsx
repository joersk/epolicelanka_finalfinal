import React, { useState, useEffect } from "react";
import axios from "../api/axios";
import { useTranslation } from "react-i18next";

const MinorOffenceForm = () => {
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    full_name: "",
    age: "",
    gender: "",
    home_address: "",
    id_number: "",
    phone_number: "",
    religion: "",
    nationality: "",
    occupation: "",
    work_address: "",
    marital_status: "",
    grama_division: "",
    what_happened: "",
    when: "",
    where: "",
    how_occurred: "",
    damage_value: "",
    evidence: "",
    complaint_type: "Minor Offence",
    incident_type: "",
    slot_id: "",
  });

  const [selectedDate, setSelectedDate] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [attachmentFile, setAttachmentFile] = useState(null);

  useEffect(() => {
    if (!selectedDate) {
      setAvailableSlots([]);
      setFormData((prev) => ({ ...prev, slot_id: "" }));
      return;
    }

    axios
      .get(`/slots/public?date=${selectedDate}&branch=Minor Offense Branch`)
      .then((res) => {
        setAvailableSlots(res.data || []);
        setFormData((prev) => ({ ...prev, slot_id: "" }));
      })
      .catch((err) => {
        console.error("Error fetching slots:", err);
        setAvailableSlots([]);
      });
  }, [selectedDate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setAttachmentFile(e.target.files?.[0] || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.slot_id) {
      alert(t("form.select_slot_alert"));
      return;
    }

    try {
      const submission = new FormData();
      for (const key in formData) {
        if (formData[key]) submission.append(key, formData[key]);
      }
      if (attachmentFile) submission.append("attachment_file", attachmentFile);

      const res = await axios.post("/complaints/minor-offense", submission, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert(t("minor_form.submit_success"));
      console.log(res.data);

      setFormData({
        full_name: "",
        age: "",
        gender: "",
        home_address: "",
        id_number: "",
        phone_number: "",
        religion: "",
        nationality: "",
        occupation: "",
        work_address: "",
        marital_status: "",
        grama_division: "",
        what_happened: "",
        when: "",
        where: "",
        how_occurred: "",
        damage_value: "",
        evidence: "",
        complaint_type: "Minor Offence",
        incident_type: "",
        slot_id: "",
      });
      setSelectedDate("");
      setAvailableSlots([]);
      setAttachmentFile(null);
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(t("minor_form.submit_error"));
    }
  };

  const getTodayDateStr = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  const formatTime = (timeStr) => timeStr?.slice(0, 5);

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white shadow-lg rounded-xl mt-6">
      <h1 className="text-2xl font-bold mb-6 text-blue-700">
        {t("minor_form.title")}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input name="full_name" value={formData.full_name} onChange={handleChange} placeholder={t("form.full_name")} className="input" />
        <input name="age" type="number" value={formData.age} onChange={handleChange} placeholder={t("form.age")} className="input" />
        <select name="gender" value={formData.gender} onChange={handleChange} className="input">
          <option value="">{t("form.gender")}</option>
          <option>{t("form.male")}</option>
          <option>{t("form.female")}</option>
          <option>{t("form.other")}</option>
        </select>
        <input name="home_address" value={formData.home_address} onChange={handleChange} placeholder={t("form.home_address")} className="input" />
        <input name="id_number" value={formData.id_number} onChange={handleChange} placeholder={t("form.id_number")} className="input" />
        <input name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder={t("form.phone_number")} className="input" />
        <input name="religion" value={formData.religion} onChange={handleChange} placeholder={t("form.religion")} className="input" />
        <input name="nationality" value={formData.nationality} onChange={handleChange} placeholder={t("form.nationality")} className="input" />
        <input name="occupation" value={formData.occupation} onChange={handleChange} placeholder={t("form.occupation")} className="input" />
        <input name="work_address" value={formData.work_address} onChange={handleChange} placeholder={t("form.work_address")} className="input" />
        <select name="marital_status" value={formData.marital_status} onChange={handleChange} className="input">
          <option value="">{t("form.marital_status")}</option>
          <option>{t("form.married")}</option>
          <option>{t("form.single")}</option>
        </select>
        <input name="grama_division" value={formData.grama_division} onChange={handleChange} placeholder={t("form.grama_division")} className="input" />

        <textarea name="what_happened" value={formData.what_happened} onChange={handleChange} placeholder={t("form.what_happened")} className="input col-span-2" />

        <div className="col-span-2">
          <label htmlFor="when" className="block font-semibold mb-1">{t("form.date_of_incident")}</label>
          <input id="when" name="when" type="datetime-local" value={formData.when} onChange={handleChange} className="input" />
        </div>

        <input name="where" value={formData.where} onChange={handleChange} placeholder={t("form.where")} className="input" />
        <input name="how_occurred" value={formData.how_occurred} onChange={handleChange} placeholder={t("form.how_occurred")} className="input" />
        <input name="damage_value" type="number" value={formData.damage_value} onChange={handleChange} placeholder={t("form.damage_value")} className="input" />
        <textarea name="evidence" value={formData.evidence} onChange={handleChange} placeholder={t("form.evidence")} className="input col-span-2" />

        <select name="incident_type" value={formData.incident_type} onChange={handleChange} className="input col-span-2">
          <option value="">{t("minor_form.select_type")}</option>
          <option>{t("minor_form.land_disputes")}</option>
          <option>{t("minor_form.financial_disputes")}</option>
          <option>{t("minor_form.family_disputes")}</option>
          <option>{t("minor_form.domestic_violence")}</option>
          <option>{t("minor_form.elder_abuse")}</option>
          <option>{t("minor_form.worker_conflicts")}</option>
        </select>

        <div className="col-span-2">
          <label className="block font-semibold mb-1">{t("form.select_date")}</label>
          <input type="date" min={getTodayDateStr()} value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="input" />
        </div>

        <div className="col-span-2">
          <label className="block font-semibold mb-1">{t("form.select_slot")}</label>
          <select name="slot_id" value={formData.slot_id} onChange={handleChange} className="input" disabled={!availableSlots.length}>
            <option value="">{t("form.select_slot_option")}</option>
            {availableSlots.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {formatTime(slot.time_from)} - {formatTime(slot.time_to)} ({slot.available_slots} {t("form.slots_left")})
              </option>
            ))}
          </select>
          {!availableSlots.length && selectedDate && (
            <p className="text-sm text-red-600 mt-1">{t("form.no_slots")}</p>
          )}
        </div>

        <div className="col-span-2">
          <label className="block font-semibold mb-1">{t("form.upload_evidence")}</label>
          <input type="file" accept="image/*,application/pdf" onChange={handleFileChange} className="input" />
        </div>

        <button type="submit" className="bg-blue-600 text-white rounded-lg px-6 py-2 col-span-2 mt-4 hover:bg-blue-700">
          {t("minor_form.submit_button")}
        </button>
      </form>
    </div>
  );
};

export default MinorOffenceForm;
