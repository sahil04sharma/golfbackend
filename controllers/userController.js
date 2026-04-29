import supabase from "../config/supabase.js";

export const getDashboard = async (req, res) => {
  const user_id = req.user.id;

  const { data: scores } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", user_id);

  const { data: winnings } = await supabase
    .from("winners")
    .select("*")
    .eq("user_id", user_id);

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: charity } = await supabase
    .from("user_charity")
    .select("*, charities(*)")
    .eq("user_id", user_id)
    .maybeSingle();

  res.json({
    scores,
    winnings,
    subscription,
    charity
  });
};