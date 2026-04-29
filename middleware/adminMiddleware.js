import supabase from "../config/supabase.js";

const adminMiddleware = async (req, res, next) => {
  const user_id = req.user.id;

  const { data } = await supabase
    .from("users")
    .select("role")
    .eq("id", user_id)
    .single();

  if (!data || data.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }

  next();
};

export default adminMiddleware;