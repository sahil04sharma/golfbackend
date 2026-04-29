import supabase from "../config/supabase.js";
import { checkActiveSubscription } from "../middleware/authMiddleware.js";

export const addScore = async (req, res) => {
  const { score, date } = req.body;
  const user_id = req.user.id;

  if (score < 1 || score > 45) {
  return res.status(400).json({ error: "Score must be between 1 and 45" });
}

  const sub = await checkActiveSubscription(user_id);

  if (!sub) {
    return res.status(403).json({ error: "Active subscription required" });
  }

  // Check duplicate date
  const { data: existing } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", user_id)
    .eq("date", date);

  if (existing.length > 0) {
    return res.status(400).json({ error: "Score already exists for this date" });
  }

  // Get existing scores
  const { data: scores } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", user_id)
    .order("date", { ascending: true });

  // Delete oldest if 5 exist
  if (scores.length >= 5) {
    await supabase
      .from("scores")
      .delete()
      .eq("id", scores[0].id);
  }

  // Insert new
  const { data, error } = await supabase
    .from("scores")
    .insert([{ user_id, score, date }])
    .select();

  if (error) return res.status(400).json({ error: error.message });

  res.json({ message: "Score added", data });
};