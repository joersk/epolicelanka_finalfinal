import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";

export default function FinePaymentSuccess() {
  const location = useLocation();
  const [status, setStatus] = useState("Processing payment...");

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const fineId = queryParams.get("fineId");

    if (fineId) {
      axios
        .post(`http://localhost:8000/fines/${fineId}/mark-paid`)
        .then(() => {
          setStatus("✅ Payment successful! Your fine has been marked as paid.");
        })
        .catch((err) => {
          console.error(err);
          setStatus("⚠ Payment was processed, but we could not update the system.");
        });
    } else {
      setStatus("❌ No fine ID found in payment response.");
    }
  }, [location.search]);

  return (
    <div>
      <h1>Payment Status</h1>
      <p>{status}</p>
    </div>
  );
}