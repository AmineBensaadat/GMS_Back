import pool from "../config/db.js";

// Get all subscriptions with member and plan details
export const getSubscriptions = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.*,
        m.firstName as member_name,
        m.email as member_email,
        sp.name as plan_name,
        sp.color as plan_color,
        sp.price as plan_price
      FROM subscriptions s
      JOIN members m ON s.member_id = m.id
      JOIN subscription_plans sp ON s.plan_id = sp.id
      ORDER BY s.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get single subscription by ID with details
export const getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        s.*,
        m.firstName as member_name,
        m.email as member_email,
        sp.name as plan_name,
        sp.color as plan_color,
        sp.price as plan_price
      FROM subscriptions s
      JOIN members m ON s.member_id = m.id
      JOIN subscription_plans sp ON s.plan_id = sp.id
      WHERE s.id = ?
    `, [id]);

    if (rows.length === 0) return res.status(404).json({ message: "Subscription not found" });

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get subscriptions by member ID
export const getSubscriptionsByMemberId = async (req, res) => {
  try {
    const { memberId } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        s.*,
        sp.name as plan_name,
        sp.color as plan_color,
        sp.price as plan_price
      FROM subscriptions s
      JOIN subscription_plans sp ON s.plan_id = sp.id
      WHERE s.member_id = ?
      ORDER BY s.start_date DESC
    `, [memberId]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create new subscription
export const createSubscription = async (req, res) => {
  try {
    const { member_id, plan_id, start_date, end_date, status = 'active' } = req.body;

    // Validate required fields
    if (!member_id || !plan_id || !start_date || !end_date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if member exists
    const [memberRows] = await pool.query("SELECT id FROM members WHERE id = ?", [member_id]);
    if (memberRows.length === 0) return res.status(404).json({ message: "Member not found" });

    // Check if plan exists
    const [planRows] = await pool.query("SELECT id FROM subscription_plans WHERE id = ?", [plan_id]);
    if (planRows.length === 0) return res.status(404).json({ message: "Subscription plan not found" });

    await pool.query(
      "INSERT INTO subscriptions (member_id, plan_id, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)",
      [member_id, plan_id, start_date, end_date, status]
    );

    res.status(201).json({ message: "Subscription created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create subscription with automatic end date calculation
export const createSubscriptionAuto = async (req, res) => {
  try {
    const { member_id, plan_id, start_date = new Date(), status = 'active' } = req.body;

    if (!member_id || !plan_id) {
      return res.status(400).json({ message: "Member ID and Plan ID are required" });
    }

    // Get plan duration
    const [planRows] = await pool.query("SELECT duration_days FROM subscription_plans WHERE id = ?", [plan_id]);
    if (planRows.length === 0) return res.status(404).json({ message: "Subscription plan not found" });

    const durationDays = planRows[0].duration_days;
    const startDate = new Date(start_date);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + durationDays);

    await pool.query(
      "INSERT INTO subscriptions (member_id, plan_id, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)",
      [member_id, plan_id, startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0], status]
    );

    res.status(201).json({ 
      message: "Subscription created successfully",
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update subscription
export const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const { member_id, plan_id, start_date, end_date, status } = req.body;

    const [result] = await pool.query(
      "UPDATE subscriptions SET member_id = ?, plan_id = ?, start_date = ?, end_date = ?, status = ? WHERE id = ?",
      [member_id, plan_id, start_date, end_date, status, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Subscription not found" });

    res.json({ message: "Subscription updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete subscription
export const deleteSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query("DELETE FROM subscriptions WHERE id = ?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ message: "Subscription not found" });

    res.json({ message: "Subscription deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get active subscriptions
export const getActiveSubscriptions = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.*,
        m.firstName as member_name,
        m.email as member_email,
        sp.name as plan_name,
        sp.color as plan_color,
        sp.price as plan_price
      FROM subscriptions s
      JOIN members m ON s.member_id = m.id
      JOIN subscription_plans sp ON s.plan_id = sp.id
      WHERE s.status = 'active' AND s.end_date >= CURDATE()
      ORDER BY s.end_date ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get expiring subscriptions (within next 7 days)
export const getExpiringSubscriptions = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.*,
        m.firstName as member_name,
        m.email as member_email,
        sp.name as plan_name,
        DATEDIFF(s.end_date, CURDATE()) as days_until_expiry
      FROM subscriptions s
      JOIN members m ON s.member_id = m.id
      JOIN subscription_plans sp ON s.plan_id = sp.id
      WHERE s.status = 'active' 
        AND s.end_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
      ORDER BY s.end_date ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Renew subscription (extend end date)
export const renewSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const { extend_days = 30 } = req.body;

    const [result] = await pool.query(
      "UPDATE subscriptions SET end_date = DATE_ADD(end_date, INTERVAL ? DAY), status = 'active' WHERE id = ?",
      [extend_days, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Subscription not found" });

    res.json({ message: "Subscription renewed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};