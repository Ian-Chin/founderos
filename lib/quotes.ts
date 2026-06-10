export const QUOTES = [
  "Progress compounds.",
  "Momentum beats motivation.",
  "Ship something today.",
  "Execution creates clarity.",
  "Small inputs. Large outputs.",
  "Build in public. Win in private.",
  "Discipline is freedom.",
  "Do the boring thing well.",
  "The work is the reward.",
  "Reps over results.",
  "Direction over speed.",
  "Founders ship.",
];

export function quoteOfTheDay() {
  const d = new Date();
  const seed = d.getFullYear() * 1000 + (d.getMonth() + 1) * 50 + d.getDate();
  return QUOTES[seed % QUOTES.length];
}
