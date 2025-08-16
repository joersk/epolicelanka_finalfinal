import { useState, useRef, useEffect } from "react";
import Webcam from "react-webcam";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const CitizenSignup = () => {
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const idCamRef = useRef(null);

  const [formData, setFormData] = useState({
    first_name: "",
    second_name: "",
    date_of_birth: "",
    username: "",
    password: "",
    email: "",
    mobile_number: "",
    identity_type: "NIC",
    identity_number: "",
    address: "",
    marital_status: "Single",
  });

  const [identityPhotoFront, setIdentityPhotoFront] = useState(null);
  const [identityPhotoBack, setIdentityPhotoBack] = useState(null);
  const [userPhoto, setUserPhoto] = useState(null);

  const [capturingIDFront, setCapturingIDFront] = useState(false);
  const [capturingIDBack, setCapturingIDBack] = useState(false);
  const [capturingUser, setCapturingUser] = useState(false);

  useEffect(() => {
    if (formData.identity_type === "Passport") {
      setIdentityPhotoBack(null);
    }
  }, [formData.identity_type]);

  const handleIdentityNumberChange = (e) => {
    const val = e.target.value;
    if (formData.identity_type === "NIC" && val.length > 12) return;
    setFormData((prev) => ({ ...prev, identity_number: val }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "identity_number") return handleIdentityNumberChange(e);
    if (name === "mobile_number" && value.length > 12) return;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const captureImage = async (ref) => {
    const imageSrc = ref.current.getScreenshot();
    const blob = await fetch(imageSrc).then(res => res.blob());
    return blob;
  };

  const captureIDFront = async () => {
    const blob = await captureImage(idCamRef);
    setIdentityPhotoFront(new File([blob], "identity_front.jpg", { type: "image/jpeg" }));
    setCapturingIDFront(false);
  };

  const captureIDBack = async () => {
    const blob = await captureImage(idCamRef);
    setIdentityPhotoBack(new File([blob], "identity_back.jpg", { type: "image/jpeg" }));
    setCapturingIDBack(false);
  };

  const captureUser = async () => {
    const blob = await captureImage(webcamRef);
    setUserPhoto(new File([blob], "user.jpg", { type: "image/jpeg" }));
    setCapturingUser(false);
    alert("Photo captured successfully.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const required = [
      "first_name", "second_name", "date_of_birth", "username",
      "password", "email", "mobile_number", "identity_type",
      "identity_number", "address", "marital_status"
    ];

    for (const key of required) {
      if (!formData[key]?.trim()) {
        return alert("Please fill in all required fields.");
      }
    }

    if (!/^\+94\d{9}$/.test(formData.mobile_number)) {
      return alert("Phone number must be in the format +94777777777");
    }

    if (
      formData.identity_type === "Passport" &&
      !/^[A-Za-z0-9]+$/.test(formData.identity_number)
    ) {
      return alert("Passport number must not contain symbols.");
    }

    if (!identityPhotoFront) return alert("Upload or capture identity front photo.");
    if (formData.identity_type === "NIC" && !identityPhotoBack)
      return alert("Upload or capture identity back photo.");
    if (!userPhoto) return alert("You must capture a live photo.");

    const data = new FormData();
    for (const [key, value] of Object.entries(formData)) {
      data.append(key, value);
    }
    data.append("identity_photo_front", identityPhotoFront);
    if (formData.identity_type === "NIC") {
      data.append("identity_photo_back", identityPhotoBack);
    }
    data.append("live_photo", userPhoto);

    try {
      await axios.post("http://localhost:8000/auth/signup-citizen", data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Signup successful.");
      navigate("/login");
    } catch (err) {
      console.error(err);
      alert("Signup failed.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow mt-10">
      <h2 className="text-2xl font-bold text-blue-800 mb-4">Citizen Signup</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input type="text" name="first_name" placeholder="First Name" value={formData.first_name} onChange={handleChange} required className="border p-2 rounded" />
        <input type="text" name="second_name" placeholder="Second Name" value={formData.second_name} onChange={handleChange} required className="border p-2 rounded" />

       
        <div>
          <label className="block text-sm text-gray-700 mb-1">Date of Birth</label>
          <input type="date" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} required className="border p-2 rounded w-full" />
        </div>

        <input type="text" name="username" placeholder="Username" value={formData.username} onChange={handleChange} required className="border p-2 rounded" />
        <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required className="border p-2 rounded" />
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required className="border p-2 rounded" />
        <input type="tel" name="mobile_number" placeholder="+94777777777" value={formData.mobile_number} onChange={handleChange} required pattern="^\+94\d{9}$" maxLength={12} className="border p-2 rounded" />

        <div className="col-span-2">
          <label className="font-semibold mr-4">Identity Type:</label>
          <label className="mr-4">
            <input type="radio" name="identity_type" value="NIC" checked={formData.identity_type === "NIC"} onChange={handleChange} /> NIC
          </label>
          <label>
            <input type="radio" name="identity_type" value="Passport" checked={formData.identity_type === "Passport"} onChange={handleChange} /> Passport
          </label>
        </div>

        <input type="text" name="identity_number" placeholder={`${formData.identity_type} Number`} value={formData.identity_number} onChange={handleChange} required pattern={formData.identity_type === "Passport" ? "^[A-Za-z0-9]+$" : undefined} maxLength={formData.identity_type === "NIC" ? 12 : undefined} className="border p-2 rounded col-span-2" />

        <div className="col-span-2">
          <p className="font-medium">{formData.identity_type} Photo Front</p>
          {!capturingIDFront ? (
            <>
              <input type="file" accept="image/*" onChange={(e) => setIdentityPhotoFront(e.target.files[0])} className="mt-1 mb-2" required={!identityPhotoFront} key={identityPhotoFront ? "filled" : "empty"} />
              <button type="button" onClick={() => setCapturingIDFront(true)} className="bg-blue-600 text-white px-3 py-1 rounded">Or Capture Photo</button>
            </>
          ) : (
            <div className="my-2">
              <Webcam ref={idCamRef} screenshotFormat="image/jpeg" className="rounded border" />
              <button type="button" onClick={captureIDFront} className="bg-green-600 text-white px-4 py-2 rounded mt-2 mr-2">Capture</button>
              <button type="button" onClick={() => setCapturingIDFront(false)} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
            </div>
          )}
        </div>

        {formData.identity_type === "NIC" && (
          <div className="col-span-2">
            <p className="font-medium">NIC Photo Back</p>
            {!capturingIDBack ? (
              <>
                <input type="file" accept="image/*" onChange={(e) => setIdentityPhotoBack(e.target.files[0])} className="mt-1 mb-2" required={!identityPhotoBack} key={identityPhotoBack ? "filled" : "empty"} />
                <button type="button" onClick={() => setCapturingIDBack(true)} className="bg-blue-600 text-white px-3 py-1 rounded">Or Capture Photo</button>
              </>
            ) : (
              <div className="my-2">
                <Webcam ref={idCamRef} screenshotFormat="image/jpeg" className="rounded border" />
                <button type="button" onClick={captureIDBack} className="bg-green-600 text-white px-4 py-2 rounded mt-2 mr-2">Capture</button>
                <button type="button" onClick={() => setCapturingIDBack(false)} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
              </div>
            )}
          </div>
        )}

        <div className="col-span-2">
          <p className="font-medium">Live Photo (Only via Camera)</p>
          {!capturingUser ? (
            <button type="button" onClick={() => setCapturingUser(true)} className="bg-blue-600 text-white px-4 py-2 rounded">Capture Live Photo</button>
          ) : (
            <div className="my-2">
              <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="rounded border" />
              <button type="button" onClick={captureUser} className="bg-green-600 text-white px-4 py-2 rounded mt-2 mr-2">Capture</button>
              <button type="button" onClick={() => setCapturingUser(false)} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
            </div>
          )}
        </div>

        <textarea name="address" placeholder="Home Address" value={formData.address} onChange={handleChange} required className="border p-2 rounded col-span-2" />
        <select name="marital_status" onChange={handleChange} required className="border p-2 rounded col-span-2" value={formData.marital_status}>
          <option value="Single">Single</option>
          <option value="Married">Married</option>
          <option value="Divorced">Divorced</option>
          <option value="Widowed">Widowed</option>
        </select>

        <button type="submit" className="bg-blue-700 text-white px-6 py-2 rounded col-span-2 mt-4">Submit</button>
      </form>
    </div>
  );
};

export default CitizenSignup;
