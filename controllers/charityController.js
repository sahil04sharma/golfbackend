// controllers/charityController.js

import supabase from "../config/supabase.js";

export const getCharities = async (req, res) => {
  const { data, error } = await supabase
    .from("charities")
    .select("*");

  if (error) return res.status(400).json({ error: error.message });

  res.json(data);
};

export const selectCharity = async (req, res) => {
  const user_id = req.user.id;
  const { charity_id, percentage } = req.body;

  if (percentage < 10) {
    return res.status(400).json({ error: "Minimum 10% required" });
  }

  const { data, error } = await supabase
    .from("user_charity")
    .upsert([
      {
        user_id,
        charity_id,
        percentage
      }
    ]);

  if (error) return res.status(400).json({ error: error.message });

  res.json({ message: "Charity selected", data });
};

export const getUserCharity = async (req, res) => {
  const user_id = req.user.id;

  const { data, error } = await supabase
    .from("user_charity")
    .select("*, charities(*)")
    .eq("user_id", user_id)
    .single();

  if (error) return res.status(400).json({ error: error.message });

  res.json(data);
};