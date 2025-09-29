import pool from "../config/db.js";

// Get all members
export const getMembers = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM members");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get single member by ID
export const getMemberById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM members WHERE id = ?", [id]);

    if (rows.length === 0) return res.status(404).json({ message: "Member not found" });

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create new member
export const createMember = async (req, res) => {
  try {
    const { name, email, phone, membership_type } = req.body;

    await pool.query(
      "INSERT INTO members (name, email, phone, membership_type) VALUES (?, ?, ?, ?)",
      [name, email, phone, membership_type]
    );

    res.status(201).json({ message: "Member created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update member
export const updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, membership_type } = req.body;

    const [result] = await pool.query(
      "UPDATE members SET name = ?, email = ?, phone = ?, membership_type = ? WHERE id = ?",
      [name, email, phone, membership_type, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Member not found" });

    res.json({ message: "Member updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete member
export const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query("DELETE FROM members WHERE id = ?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ message: "Member not found" });

    res.json({ message: "Member deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
