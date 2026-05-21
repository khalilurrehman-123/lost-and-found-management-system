import Item from "../models/item.model.js";
import Notification from "../models/notification.model.js";

// ─── Step 1A: Extract keywords from title + description ────────────────────
const extractKeywords = (title = "", description = "") => {
  const stopWords = new Set([
    "a",
    "an",
    "the",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
    "from",
    "is",
    "was",
    "are",
    "were",
    "it",
    "its",
    "this",
    "that",
    "my",
    "i",
    "we",
    "he",
    "she",
    "they",
    "lost",
    "found",
    "near",
    "please",
    "help",
    "looking",
  ]);

  const text = `${title} ${description}`.toLowerCase();
  const words = text.match(/\b[a-z]{3,}\b/g) || [];
  return [...new Set(words.filter((w) => !stopWords.has(w)))];
};

// ─── Step 1B: Score keyword similarity between two items (0–100) ───────────
const keywordScore = (itemA, itemB) => {
  const keywordsA = extractKeywords(itemA.title, itemA.description);
  const keywordsB = extractKeywords(itemB.title, itemB.description);

  if (!keywordsA.length || !keywordsB.length) return 0;

  const matched = keywordsA.filter((w) => keywordsB.includes(w));
  return Math.round(
    (matched.length / Math.max(keywordsA.length, keywordsB.length)) * 100
  );
};

// ─── Step 1C: Main matching function ──────────────────────────────────────
export const findMatches = async (newItem) => {
  try {
    // Rule: opposite status only
    const oppositeStatus = newItem.status === "lost" ? "found" : "lost";

    // Time window: last 30 days
    const timeWindow = new Date();
    timeWindow.setDate(timeWindow.getDate() - 30);

    // ── Build MongoDB query ────────────────────────────────────────────────
    const query = {
      status: oppositeStatus, // opposite status rule
      category: newItem.category, // same category only
      createdAt: { $gte: timeWindow }, // within last 30 days
      _id: { $ne: newItem._id }, // exclude self
    };

    // ── Location proximity filter (only if item has coordinates) ──────────
    if (newItem.location?.coordinates) {
      query.location = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: newItem.location.coordinates, // [lng, lat]
          },
          $maxDistance: 10000, // 10km radius
        },
      };
    }

    // ── Fetch candidates from DB ───────────────────────────────────────────
    const candidates = await Item.find(query)
      .populate("user", "username email")
      .limit(20);

    if (!candidates.length) {
      console.log(`No candidates found for: "${newItem.title}"`);
      return;
    }

    // ── Keyword similarity scoring ─────────────────────────────────────────
    const matches = candidates
      .map((candidate) => ({
        candidate,
        score: keywordScore(newItem, candidate),
      }))
      .filter((m) => m.score >= 20) // minimum 20% similarity
      .sort((a, b) => b.score - a.score); // highest score first

    if (!matches.length) {
      return;
    }

    // ── Send notifications ─────────────────────────────────────────────────
    await sendMatchNotifications(newItem, matches);
  } catch (err) {
    console.error("findMatches error:", err.message);
  }
};

// ─── Step 1D: Send notifications to both parties ──────────────────────────
const sendMatchNotifications = async (newItem, matches) => {
  try {
    // Notify each matched item's owner
    const notifyMatchedOwners = matches.map(({ candidate, score }) =>
      Notification.create({
        recipient: candidate.user._id,
        type: "Match Found",
        title: "Potential Match Found ",
        message: `Your ${candidate.status} item "${candidate.title}" may match a ${newItem.status} item "${newItem.title}" with ${score}% similarity.`,
        item: candidate._id,
      })
    );

    // Notify the new item's owner about the top match
    const { candidate: topMatch, score: topScore } = matches[0];
    const notifyNewOwner = Notification.create({
      recipient: newItem.user,
      type: "Match Found",
      title: "Potential Match Found ",
      message: `Your ${newItem.status} item "${newItem.title}" may match a ${topMatch.status} item "${topMatch.title}" with ${topScore}% similarity.`,
      item: newItem._id,
    });

    await Promise.all([...notifyMatchedOwners, notifyNewOwner]);
    console.log(` Notifications sent for "${newItem.title}"`);
  } catch (err) {
    console.error("sendMatchNotifications error:", err.message);
  }
};
