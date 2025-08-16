const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { Slot, PoliceOfficer, SlotOfficer, User, Complaint, Citizen } = require("../models");
const { verifyToken, checkAdminRole } = require("../middleware/auth");
const { Op } = require("sequelize");

/* ==============================
      SLOT MANAGEMENT ROUTES
============================== */

// Create a new slot
router.post("/slots", verifyToken, checkAdminRole, async (req, res) => {
  const { date, time_from, time_to, available_slots } = req.body;
  try {
    const slot = await Slot.create({ date, time_from, time_to, available_slots });
    res.status(201).json(slot);
  } catch (err) {
    res.status(500).json({ message: "Error creating slot", error: err.message });
  }
});

// Get all slots by date with assigned officers
router.get("/slots", verifyToken, checkAdminRole, async (req, res) => {
  const { date } = req.query;
  try {
    const slots = await Slot.findAll({
      where: { date },
      include: [
        {
          model: SlotOfficer,
          include: [{ model: PoliceOfficer }],
        },
      ],
      order: [["time_from", "ASC"]],
    });
    if (slots.length === 0) {
      return res.status(404).json({ message: "No slots found for this date" });
    }
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: "Error fetching slots", error: err.message });
  }
});

// Update a slot
router.put("/slots/:id", verifyToken, checkAdminRole, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
    const slot = await Slot.findByPk(id);
    if (!slot) return res.status(404).json({ message: "Slot not found" });

    await slot.update(updates);
    res.json(slot);
  } catch (err) {
    res.status(500).json({ message: "Error updating slot", error: err.message });
  }
});

// Delete a slot
router.delete("/slots/:id", verifyToken, checkAdminRole, async (req, res) => {
  const { id } = req.params;
  try {
    const slot = await Slot.findByPk(id);
    if (!slot) return res.status(404).json({ message: "Slot not found" });

    await slot.destroy();
    res.json({ message: "Slot deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting slot", error: err.message });
  }
});

// Search police officers by name
router.get("/police-officers/search", verifyToken, checkAdminRole, async (req, res) => {
  const { name } = req.query;
  if (!name) return res.status(400).json({ message: "Name query parameter is required" });

  try {
    const officers = await PoliceOfficer.findAll({
      where: {
        name: {
          [Op.iLike]: `%${name}%`,
        },
      },
      limit: 10,
      order: [["name", "ASC"]],
    });
    res.json(officers);
  } catch (err) {
    res.status(500).json({ message: "Error searching police officers", error: err.message });
  }
});

// Assign police officer to slot
router.post("/slots/:slotId/assign-officer", verifyToken, checkAdminRole, async (req, res) => {
  const { slotId } = req.params;
  const { officerId } = req.body;

  try {
    const slot = await Slot.findByPk(slotId);
    if (!slot) return res.status(404).json({ message: "Slot not found" });

    const officer = await PoliceOfficer.findByPk(officerId);
    if (!officer) return res.status(404).json({ message: "Police officer not found" });

    const existingAssignment = await SlotOfficer.findOne({
      where: { slot_id: slotId, officer_id: officerId },
    });
    if (existingAssignment) {
      return res.status(400).json({ message: "Officer already assigned to this slot" });
    }

    const slotOfficer = await SlotOfficer.create({ slot_id: slotId, officer_id: officerId });
    res.status(201).json(slotOfficer);
  } catch (err) {
    res.status(500).json({ message: "Error assigning officer", error: err.message });
  }
});

// Remove police officer from slot
router.delete(
  "/slots/:slotId/remove-officer/:officerId",
  verifyToken,
  checkAdminRole,
  async (req, res) => {
    const { slotId, officerId } = req.params;

    try {
      const assignment = await SlotOfficer.findOne({
        where: { slot_id: slotId, officer_id: officerId },
      });

      if (!assignment) {
        return res.status(404).json({ message: "Officer assignment not found" });
      }

      await assignment.destroy();
      res.json({ message: "Officer removed from slot" });
    } catch (err) {
      res.status(500).json({ message: "Error removing officer", error: err.message });
    }
  }
);

/* ==============================
      USER MANAGEMENT ROUTES
============================== */

// Get all users
router.get("/users", verifyToken, checkAdminRole, async (req, res) => {
  try {
    const users = await User.findAll({
      include: [
        {
          model: PoliceOfficer,
          attributes: ["id", "name", "badge_number", "rank", "branch", "user_id"],
        },
      ],
      attributes: ["id", "username", "role"],
      order: [["id", "ASC"]],
    });

    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get individual user details
router.get("/users/:id", verifyToken, checkAdminRole, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [
        {
          model: PoliceOfficer,
          attributes: ["id", "name", "badge_number", "rank", "branch", "user_id"],
        },
      ],
      attributes: ["id", "username", "role"],
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get citizen's current & past complaints (fixed)
router.get("/users/:id/complaints", verifyToken, checkAdminRole, async (req, res) => {
  try {
    const { id } = req.params;

    const citizen = await Citizen.findOne({ where: { user_id: id } });
    if (!citizen) {
      return res.json({ current: [], past: [] });
    }

    const currentComplaints = await Complaint.findAll({
      where: {
        citizen_id: citizen.id,
        status: { [Op.in]: ["pending", "in_progress"] },
      },
      order: [["submitted_at", "DESC"]],
    });

    const pastComplaints = await Complaint.findAll({
      where: {
        citizen_id: citizen.id,
        status: { [Op.in]: ["resolved", "closed"] },
      },
      order: [["submitted_at", "DESC"]],
    });

    res.json({ current: currentComplaints, past: pastComplaints });
  } catch (err) {
    console.error("Error fetching citizen complaints:", err);
    res.status(500).json({ message: "Failed to fetch citizen complaints" });
  }
});

// Get officer's assigned complaints (summary only)
router.get("/users/:id/assigned-complaints", verifyToken, checkAdminRole, async (req, res) => {
  try {
    const { id } = req.params;

    const officer = await PoliceOfficer.findOne({ where: { user_id: id } });
    if (!officer) {
      return res.json([]);
    }

    const assignedComplaints = await Complaint.findAll({
      where: { officer_id: officer.id },
      attributes: ["id", "incident_type", "status", "submitted_at"],
      order: [["submitted_at", "DESC"]],
    });

    res.json(assignedComplaints);
  } catch (err) {
    console.error("Error fetching officer complaints:", err);
    res.status(500).json({ message: "Failed to fetch assigned complaints" });
  }
});

// Get full complaint details by ID (alias-safe include)
router.get("/complaints/:id", verifyToken, checkAdminRole, async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findByPk(id, {
      include: [{ all: true, nested: true }],
    });

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(complaint);
  } catch (err) {
    console.error("Error fetching complaint details:", err);
    res.status(500).json({ message: "Failed to fetch complaint details" });
  }
});

// Delete a user
router.delete("/users/:id", verifyToken, checkAdminRole, async (req, res) => {
  try {
    const userId = req.params.id;

    await PoliceOfficer.destroy({ where: { user_id: userId } });

    const deletedUser = await User.destroy({ where: { id: userId } });

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User and linked officer deleted successfully (if existed)" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Create a new police officer account
router.post("/users/create-officer", verifyToken, checkAdminRole, async (req, res) => {
  try {
    const { username, password, name, badge_number, rank, branch } = req.body;

    if (!username || !password || !name || !badge_number || !branch) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const validBranches = [
      "Traffic Branch",
      "Crime Branch",
      "Minor Offense Branch",
      "Traffic Fine Branch",
    ];
    if (!validBranches.includes(branch)) {
      return res.status(400).json({ message: "Invalid branch selected" });
    }

    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ message: "Username already taken" });
    }

    const existingBadge = await PoliceOfficer.findOne({ where: { badge_number } });
    if (existingBadge) {
      return res.status(400).json({ message: "Badge number already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      password: hashedPassword,
      role: "police_officer",
    });

    const newOfficer = await PoliceOfficer.create({
      user_id: newUser.id,
      name,
      badge_number,
      rank,
      branch,
    });

    res.status(201).json({
      message: "Police officer account created successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
      },
      officer: newOfficer,
    });
  } catch (err) {
    console.error("Error creating police officer account:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;