import supabase from "../config/supabase.js";

// Upload proof
export const uploadProof = async (req, res) => {
  const user_id = req.user.id;
  const { winner_id, proof_url } = req.body;

  const { data: winner } = await supabase
    .from("winners")
    .select("*")
    .eq("id", winner_id)
    .single();

  if (!winner || winner.user_id !== user_id) {
    return res.status(403).json({ error: "Not authorized" });
  }

  const { error } = await supabase
    .from("winners")
    .update({
      proof_url,
      status: "submitted"
    })
    .eq("id", winner_id);

  if (error) return res.status(400).json({ error: error.message });

  res.json({ message: "Proof uploaded" });
};

// Get my winnings
export const getMyWinnings = async (req, res) => {
  const user_id = req.user.id;

  const { data, error } = await supabase
    .from("winners")
    .select("*")
    .eq("user_id", user_id);

  if (error) return res.status(400).json({ error: error.message });

  res.json(data);
};