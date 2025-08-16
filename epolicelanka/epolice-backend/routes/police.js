const express = require("express");
const router = express.Router();
const { Complaint, PoliceOfficer, Slot } = require("../models");
const { Op } = require("sequelize");

// Middleware to check if police officer is logged in
function policeOfficerAuth(req, res, next) {
  if (req.session && req.session.username && req.session.role === "police_officer") {
    next();
  } else {
    res.status(401).json({ message: "Unauthorized" });
  }
}

// Helper to get officer ID by username (name)
async function getOfficerIdByUsername(username) {
  const officer = await PoliceOfficer.findOne({
    where: { name: username },
  });
  return officer ? officer.id : null;
}

// ==============================
//      COMPLAINTS ROUTES
// ==============================

// Get all complaints assigned to this police officer
router.get("/complaints", policeOfficerAuth, async (req, res) => {
  try {
    const username = req.session.username;
    const officerId = await getOfficerIdByUsername(username);
    if (!officerId) return res.status(404).json({ message: "Officer not found" });

    const complaints = await Complaint.findAll({
      where: { officer_id: officerId },
      order: [["id", "DESC"]],
    });

    res.json({ complaints });
  } catch (err) {
    console.error("Error fetching complaints:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get complaints assigned to this officer filtered by appointment date (slot.date)
// GET /police/complaints/by-date?date=YYYY-MM-DD
router.get("/complaints/by-date", policeOfficerAuth, async (req, res) => {
  try {
    const username = req.session.username;
    const officerId = await getOfficerIdByUsername(username);
    if (!officerId) return res.status(404).json({ message: "Officer not found" });

    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: "Date query parameter is required" });
    }

    const complaints = await Complaint.findAll({
      where: {
        officer_id: officerId,
      },
      include: [
        {
          model: Slot,
          as: "slot",
          where: {
            date: date,
          },
          required: true,
        },
      ],
      order: [["when", "ASC"]],
    });

    res.json({ complaints });
  } catch (error) {
    console.error("Error fetching complaints by date:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get single complaint by ID (only if assigned to this officer)
router.get("/complaints/:id", policeOfficerAuth, async (req, res) => {
  try {
    const username = req.session.username;
    const officerId = await getOfficerIdByUsername(username);
    if (!officerId) return res.status(404).json({ message: "Officer not found" });

    const complaint = await Complaint.findOne({
      where: {
        id: req.params.id,
        officer_id: officerId,
      },
    });

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json({ complaint });
  } catch (err) {
    console.error("Error fetching complaint:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Update complaint status (only if assigned to this officer)
router.put("/complaints/:id/status", policeOfficerAuth, async (req, res) => {
  try {
    const username = req.session.username;
    const officerId = await getOfficerIdByUsername(username);
    if (!officerId) return res.status(404).json({ message: "Officer not found" });

    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const complaint = await Complaint.findOne({
      where: {
        id: req.params.id,
        officer_id: officerId,
      },
    });

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.status = status;
    await complaint.save();

    res.json({ message: "Status updated", complaint });
  } catch (err) {
    console.error("Error updating complaint status:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ==============================
//      OFFICER SEARCH ROUTE
// ==============================
// GET /police/officers?branch=Traffic%20Branch&name=John
router.get("/officers", async (req, res) => {
  try {
    const { branch, name } = req.query;
    let whereCondition = {};

    // Filter by branch if provided
    if (branch && branch !== "All") {
      whereCondition.branch = branch;
    }

    // Filter by name if provided
    if (name && name.trim() !== "") {
      whereCondition.name = { [Op.iLike]: `%${name}%` }; // case-insensitive search
    }

    const officers = await PoliceOfficer.findAll({
      where: whereCondition,
      order: [["name", "ASC"]],
    });

    // ✅ Allow officers without branch value to still be returned
    const formatted = officers.map((officer) => ({
      id: officer.id,
      name: officer.name,
      branch: officer.branch || "Unassigned",
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching officers:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
