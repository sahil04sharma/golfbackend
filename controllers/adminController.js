import supabase from "../config/supabase.js";
import { runDraw } from "./drawController.js";

// 🔹 Run Draw (admin only)
export const runDrawAdmin = async (req, res) => {
  return runDraw(req, res);
};

// 🔹 Get all users
export const getAllUsers = async (req, res) => {
  const { data, error } = await supabase.from("users").select("*");

  if (error) return res.status(400).json({ error: error.message });

  res.json(data);
};

// 🔹 Get all winners
export const getAllWinners = async (req, res) => {
  const { data, error } = await supabase
    .from("winners")
    .select("*");

  if (error) return res.status(400).json({ error: error.message });

  res.json(data);
};

// 🔹 Verify winner
export const verifyWinner = async (req, res) => {
  const { winner_id, status } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const { error } = await supabase
    .from("winners")
    .update({ status })
    .eq("id", winner_id);

  if (error) return res.status(400).json({ error: error.message });

  res.json({ message: "Winner updated" });
};

// 🔹 Manage charities
export const createCharity = async (req, res) => {
  const { name, description, image } = req.body;

  const { data, error } = await supabase
    .from("charities")
    .insert([{ name, description, image }]);

  if (error) return res.status(400).json({ error: error.message });

  res.json(data);
};

export const getDonations = async (req, res) => {
  const { data, error } = await supabase
    .from("donations")
    .select(`
      amount,
      created_at,
      user_id,
      charities(name)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  res.json(data);
};