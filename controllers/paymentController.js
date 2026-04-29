import razorpay from "../config/razorpay.js";
import crypto from "crypto";
import supabase from "../config/supabase.js";

// ✅ CREATE ORDER
export const createOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100, // ₹ to paise
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      user_id,
    } = req.body;

    // 🔐 Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: "Invalid signature" });
    }

    // ✅ Insert subscription
    const { error: subError } = await supabase
      .from("subscriptions")
      .insert([
        {
          user_id,
          amount: 100,
          status: "active",
        },
      ]);

    if (subError) {
      console.log("SUB ERROR:", subError);
      return res.status(500).json({ error: subError.message });
    }

    // ✅ Update user table
    const { error: userError } = await supabase
      .from("users")
      .update({ subscription_status: "active" })
      .eq("id", user_id);

    if (userError) {
      console.log("USER UPDATE ERROR:", userError);
      return res.status(500).json({ error: userError.message });
    }

    console.log("✅ USER UPDATED");

    return res.json({ success: true });

  } catch (err) {
    console.log("VERIFY ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};