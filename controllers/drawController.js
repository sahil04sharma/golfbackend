import supabase from "../config/supabase.js";

// 🎯 Generate 5 unique numbers
const generateNumbers = () => {
  const set = new Set();
  while (set.size < 5) {
    set.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(set);
};

export const runDraw = async (req, res) => {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7);

    // ❗ Prevent duplicate draw
    const { data: existingDraw } = await supabase
      .from("draws")
      .select("id")
      .eq("month", currentMonth)
      .maybeSingle();

    if (existingDraw) {
      return res
        .status(400)
        .json({ error: "Draw already exists for this month" });
    }

    // 🎯 Generate numbers
    const numbers = generateNumbers();

    // 👥 Get active subscriptions
    const { data: subs, error: subsError } = await supabase
      .from("subscriptions")
      .select("user_id, amount")
      .eq("status", "active");

    if (subsError) throw subsError;

    if (!subs || subs.length === 0) {
      return res
        .status(400)
        .json({ error: "No active subscriptions" });
    }

    const userIds = subs.map((s) => s.user_id);

    // 💰 Total pool
    const totalPool = subs.reduce(
      (sum, s) => sum + (s.amount || 0),
      0
    );

    // ❤️ System charity (platform-level)
    const charityContribution = totalPool * 0.1;
    const prizePool = totalPool - charityContribution;

    // 🏆 Winner buckets
    const winnersMap = { 3: [], 4: [], 5: [] };

    for (let userId of userIds) {
      const { data: scores, error: scoreError } = await supabase
        .from("scores")
        .select("score")
        .eq("user_id", userId);

      if (scoreError) continue;
      if (!scores || scores.length !== 5) continue;

      const userScores = scores.map((s) => s.score);

      const matchCount = userScores.filter((s) =>
        numbers.includes(s)
      ).length;

      if (matchCount >= 3) {
        winnersMap[matchCount].push(userId);
      }
    }

    // 🔁 Previous jackpot
    const { data: lastDraw } = await supabase
      .from("draws")
      .select("jackpot")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const previousJackpot = lastDraw?.jackpot || 0;

    const jackpotPool = prizePool * 0.4 + previousJackpot;

    const distribution = {
      5: jackpotPool,
      4: prizePool * 0.35,
      3: prizePool * 0.25,
    };

    // 📝 Create draw
    const { data: draw, error: drawError } = await supabase
      .from("draws")
      .insert([
        {
          month: currentMonth,
          numbers,
          status: "published",
          jackpot: 0,
          charity_amount: charityContribution,
        },
      ])
      .select()
      .single();

    if (drawError) throw drawError;

    // 💸 Distribute prizes + handle user charity
    for (let match of [3, 4, 5]) {
      const winners = winnersMap[match];

      if (!winners || winners.length === 0) continue;

      const prizePerUser = distribution[match] / winners.length;

      for (let userId of winners) {
        // 🎯 Get user charity preference
        const { data: userCharity } = await supabase
          .from("user_charity")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle();

        let finalAmount = prizePerUser;
        let donationAmount = 0;

        if (userCharity) {
          donationAmount =
            (prizePerUser * userCharity.percentage) / 100;

          finalAmount = prizePerUser - donationAmount;

          // 💖 Store donation
          await supabase.from("donations").insert([
            {
              user_id: userId,
              charity_id: userCharity.charity_id,
              amount: donationAmount,
            },
          ]);
        }

        // 🏆 Store winner
        await supabase.from("winners").insert([
          {
            user_id: userId,
            draw_id: draw.id,
            match_count: match,
            prize_amount: finalAmount,
            status: "pending",
          },
        ]);
      }
    }

    // 🎰 Jackpot rollover
    if (winnersMap[5].length === 0) {
      await supabase
        .from("draws")
        .update({ jackpot: jackpotPool })
        .eq("id", draw.id);
    }

    res.json({
      message: "Draw completed successfully",
      numbers,
      totalPool,
      prizePool,
      charityContribution,
      winners: winnersMap,
    });
  } catch (err) {
    console.error("DRAW ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};