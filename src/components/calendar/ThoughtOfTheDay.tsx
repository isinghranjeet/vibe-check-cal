import React, { useMemo } from "react";
import { Sparkles } from "lucide-react";

const THOUGHTS: readonly string[] = [
  "The secret of getting ahead is getting started. — Mark Twain",
  "It always seems impossible until it's done. — Nelson Mandela",
  "Act as if what you do makes a difference. It does. — William James",
  "Success is not final, failure is not fatal: it is the courage to continue that counts. — Winston Churchill",
  "Believe you can and you're halfway there. — Theodore Roosevelt",
  "The only way to do great work is to love what you do. — Steve Jobs",
  "In the middle of every difficulty lies opportunity. — Albert Einstein",
  "What you get by achieving your goals is not as important as what you become by achieving your goals. — Zig Ziglar",
  "Start where you are. Use what you have. Do what you can. — Arthur Ashe",
  "Your limitation—it's only your imagination.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Dream it. Wish it. Do it.",
  "Don't stop when you're tired. Stop when you're done.",
  "Wake up with determination. Go to bed with satisfaction.",
  "Do something today that your future self will thank you for.",
  "Little things make big days.",
  "It's going to be hard, but hard does not mean impossible.",
  "Don't wait for opportunity. Create it.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "You don't have to be great to start, but you have to start to be great. — Zig Ziglar",
  "Everything you've ever wanted is on the other side of fear. — George Addair",
  "Hardships often prepare ordinary people for an extraordinary destiny. — C.S. Lewis",
  "The future belongs to those who believe in the beauty of their dreams. — Eleanor Roosevelt",
  "It is during our darkest moments that we must focus to see the light. — Aristotle",
  "Happiness is not something ready-made. It comes from your own actions. — Dalai Lama",
  "Be yourself; everyone else is already taken. — Oscar Wilde",
  "Life is what happens when you're busy making other plans. — John Lennon",
  "You miss 100% of the shots you don't take. — Wayne Gretzky",
  "Whether you think you can or you think you can't, you're right. — Henry Ford",
  "The mind is everything. What you think you become. — Buddha",
];

const ThoughtOfTheDay = React.memo(() => {
  const thought = useMemo(() => {
    const today = new Date();
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
    );
    return THOUGHTS[dayOfYear % THOUGHTS.length];
  }, []);

  return (
    <div className="mt-4 rounded-xl bg-calendar-paper calendar-shadow px-5 py-4 flex items-start gap-3">
      <Sparkles className="h-5 w-5 text-calendar-accent shrink-0 mt-0.5" />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          Thought of the Day
        </p>
        <p className="text-sm text-foreground leading-relaxed italic">"{thought}"</p>
      </div>
    </div>
  );
});

ThoughtOfTheDay.displayName = "ThoughtOfTheDay";

export default ThoughtOfTheDay;
