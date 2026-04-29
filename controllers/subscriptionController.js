// controllers/subscriptionController.js

import supabase from "../config/supabase.js";

export const createSubscription = async (req, res) => {
  const user_id = req.user.id;
  const { plan } = req.body;

  let amount;
  let durationDays;

  if (plan === "monthly") {
    amount = 100;
    durationDays = 30;
  } else if (plan === "yearly") {
    amount = 1000;
    durationDays = 365;
  } else {
    return res.status(400).json({ error: "Invalid plan" });
  }

  const start_date = new Date();
  const end_date = new Date();
  end_date.setDate(start_date.getDate() + durationDays);

  // Insert subscription
  const { data, error } = await supabase
    .from("subscriptions")
    .insert([{
      user_id,
      plan,
      amount,
      status: "active",
      start_date,
      end_date
    }])
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  // Update user status
  await supabase
    .from("users")
    .update({
      subscription_status: "active",
      subscription_plan: plan,
      subscription_end: end_date
    })
    .eq("id", user_id);

  res.json({ message: "Subscription activated", data });
};

export const getMySubscription = async (req, res) => {
  const user_id = req.user.id;

  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error) return res.status(400).json({ error: error.message });

  res.json(data);
};

export const cancelSubscription = async (req, res) => {
  const user_id = req.user.id;

  const { error } = await supabase
    .from("subscriptions")
    .update({ status: "cancelled" })
    .eq("user_id", user_id)
    .eq("status", "active");

  if (error) return res.status(400).json({ error: error.message });

  await supabase
    .from("users")
    .update({ subscription_status: "inactive" })
    .eq("id", user_id);

  res.json({ message: "Subscription cancelled" });
};

export const checkAndExpireSubscription = async (user_id) => {
  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user_id)
    .eq("status", "active")
    .maybeSingle();

  if (!data) return null;

  if (new Date(data.end_date) < new Date()) {
    await supabase
      .from("subscriptions")
      .update({ status: "expired" })
      .eq("id", data.id);

    return null;
  }

  return data;
};