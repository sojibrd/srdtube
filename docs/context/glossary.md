# Glossary

Words that mean one thing across the whole project — agreed with the developer
once, so nobody asks again. `/my-align-with-language` reads this first and adds to it.

**What goes here:** a term whose meaning holds for every task. A meaning agreed
for one task only stays in that chat. **Format:** `term` — meaning (source,
date). **Changing a meaning:** strike the old line through and add the new one
beside it, dated; never delete — why a meaning changed is worth keeping. Keep
the file under 50 lines; split by topic past that.

## Category

- `category` — YouTube-এর parent topic, মোট ৭টা: Music, Gaming, Sports,
  Entertainment, Lifestyle, Society, Knowledge। channel আর ভিডিও দুটোতেই বসে।
  YouTube-এর "video category" (Education, Howto & Style…) নয় — ওটা শুধু
  ভিডিওতে বসে আর ওর ভেতরে ভাগ নেই (developer, 2026-12-20)।
- `sub category` — একটা category-র ভেতরের topic, মোট ৫৫টা; যেমন Lifestyle →
  Food, Tourism। Knowledge-এর কোনো sub category নেই (YouTube API ডকের ২০২৩-এর
  archive কপি; এখনকার ডকে তালিকাটা নেই, 2026-12-20)।

## Filter

- `limit` ~~(1M / 2M / 3M)~~ (Categories like 1M–10M; Search like 100K–10M; subscriber 20M–100M; view 50M, 100M, 500M, 1B — developer, 2026-12-20, 2026-12-22) —
  বাছাই করা সংখ্যার সমান বা বেশি। channel-এ বসে
  subscriber-এর উপর, ভিডিওতে view বা like-এর উপর। চলে শুধু লোড হওয়া সারির
  উপর; "YouTube-এর সব 1M+" নয়, API তা দেয় না (developer, 2026-12-20)।
