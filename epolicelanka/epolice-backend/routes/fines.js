const express = require("express");
const router = express.Router();
const Stripe = require("stripe");
const { Fine, PoliceOfficer, Citizen } = require("../models");
const { Op } = require("sequelize");

// ====== Stripe Config ======
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// ==============================
// Middleware: Require logged-in police officer
// ==============================
function policeOfficerAuth(req, res, next) {
  if (req.session && req.session.username && req.session.role === "police_officer") {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

// ==============================
// CREATE A NEW FINE (Police)
// ==============================
router.post("/", policeOfficerAuth, async (req, res) => {
  try {
    const {
      citizen_identity_type,
      citizen_identity_number,
      vehicle_number,
      amount,
      description,
      incident_date,
      incident_location,
      offense_type,
      speed_recorded,
      speed_limit,
      court_required
    } = req.body;

    // ✅ Required fields validation
    if (
      !citizen_identity_type ||
      !citizen_identity_number ||
      !amount ||
      court_required === undefined
    ) {
      return res.status(400).json({
        message:
          "Identity type, identity number, amount, and court_required are required",
      });
    }

    if (!["NIC", "Passport"].includes(citizen_identity_type)) {
      return res.status(400).json({ message: "Invalid identity type" });
    }

    // ✅ Ensure officer exists
    const officer = await PoliceOfficer.findOne({
      where: { user_id: req.session.userId },
    });
    if (!officer) {
      return res.status(404).json({ message: "Officer record not found" });
    }

    // ✅ Try to find citizen — but it's now optional
    let citizen = await Citizen.findOne({
      where: {
        identity_type: citizen_identity_type,
        identity_number: citizen_identity_number,
      },
    });

    // ✅ citizen_id is NULL if citizen is not registered
    const fine = await Fine.create({
      officer_id: officer.id,
      citizen_id: citizen ? citizen.id : null,
      citizen_identity_type,
      citizen_identity_number,
      vehicle_number: vehicle_number || null,
      amount,
      description: description || null,
      incident_date: incident_date || null,
      incident_location: incident_location || null,
      offense_type: offense_type || null,
      speed_recorded: speed_recorded || null,
      speed_limit: speed_limit || null,
      court_required: court_required,
      status: "unpaid",
      issued_at: new Date(),
    });

    res.status(201).json({ message: "Fine created successfully", fine });
  } catch (err) {
    console.error("Error creating fine:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ==========================================
// SEARCH FINES (Citizen, Unpaid Only)
// ==========================================
router.get("/search", async (req, res) => {
  try {
    const { identity_type, identity_number, vehicle_number } = req.query;

    if (!identity_type || !identity_number) {
      return res.status(400).json({
        message: "identity_type and identity_number are required",
      });
    }

    const searchConditions = {
      citizen_identity_type: identity_type,
      citizen_identity_number: identity_number,
      status: "unpaid",
    };

    if (vehicle_number) {
      searchConditions.vehicle_number = vehicle_number;
    }

    const fines = await Fine.findAll({
      where: searchConditions,
      order: [["issued_at", "DESC"]],
      attributes: [
        "id",
        "description",
        "amount",
        "issued_at",
        "vehicle_number",
        "offense_type",
        "court_required",
        "status"
      ]
    });

    res.json({ fines });
  } catch (err) {
    console.error("Error searching fines:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ==========================================
// INITIATE STRIPE PAYMENT
// ==========================================
router.post("/:id/initiate-payment", async (req, res) => {
  try {
    const { id } = req.params;
    const fine = await Fine.findByPk(id);

    if (!fine) return res.status(404).json({ message: "Fine not found" });
    if (fine.status === "paid")
      return res.status(400).json({ message: "Fine already paid" });

    const successUrl = process.env.STRIPE_SUCCESS_URL.replace("{FINE_ID}", fine.id);
    const cancelUrl = process.env.STRIPE_CANCEL_URL;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "lkr",
            product_data: {
              name: fine.description || "Traffic Fine Payment",
            },
            unit_amount: Math.round(parseFloat(fine.amount) * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        fine_id: fine.id.toString(),
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Error initiating Stripe payment:", err);
    res.status(500).json({ message: "Payment initiation failed", error: err.message });
  }
});

// ==========================================
// MARK FINE AS PAID
// ==========================================
router.post("/:id/mark-paid", async (req, res) => {
  try {
    const { id } = req.params;

    const fine = await Fine.findByPk(id);
    if (!fine) return res.status(404).json({ message: "Fine not found" });

    if (fine.status !== "paid") {
      fine.status = "paid";
      fine.paid_at = new Date();
      fine.payment_reference = "STRIPE_CHECKOUT";
      await fine.save();
    }

    res.json({ message: "Fine marked as paid", fine });
  } catch (err) {
    console.error("Error marking fine as paid:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ==============================
// MANUAL PAY (Fallback)
// ==============================
router.post("/:id/pay", async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_reference } = req.body;

    const fine = await Fine.findByPk(id);
    if (!fine) return res.status(404).json({ message: "Fine not found" });
    if (fine.status === "paid")
      return res.status(400).json({ message: "Fine already paid" });

    fine.status = "paid";
    fine.paid_at = new Date();
    fine.payment_reference = payment_reference || "MANUAL_UPDATE";
    await fine.save();

    res.json({ message: "Fine marked as paid", fine });
  } catch (err) {
    console.error("Error paying fine:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ==============================
// View All Fines by Officer
// ==============================
router.get("/officer/my-fines", policeOfficerAuth, async (req, res) => {
  try {
    const fines = await Fine.findAll({
      include: [
        {
          model: PoliceOfficer,
          attributes: ["id", "username", "branch"],
          where: { username: req.session.username },
        },
        {
          model: Citizen,
          attributes: ["first_name", "second_name", "identity_type", "identity_number"],
          required: false // ✅ Include fines with NULL citizen_id
        },
      ],
      order: [["issued_at", "DESC"]],
    });

    res.json({ fines });
  } catch (err) {
    console.error("Error fetching officer fines:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ==============================
// Payment History for Logged-in Citizen
// ==============================
router.get("/history", async (req, res) => {
  try {
    if (!req.session || !req.session.username || req.session.role !== "citizen") {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const citizen = await Citizen.findOne({
      where: { user_id: req.session.userId },
    });

    if (!citizen) {
      return res.status(404).json({ message: "Citizen not found" });
    }

    const fines = await Fine.findAll({
      where: {
        citizen_id: citizen.id,
        status: "paid",
      },
      order: [["paid_at", "DESC"]],
    });

    res.json({ fines });
  } catch (err) {
    console.error("Error fetching payment history:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;