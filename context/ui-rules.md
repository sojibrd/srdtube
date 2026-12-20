# UI/UX নিয়ম — srdtube

## লেআউট

- এক কলাম, `max-w-6xl mx-auto px-6`। হেডার (`seam-b`) + `<main>`।
- ফর্ম একটা `surface-panel`; ভেতরে `grid gap-5 md:grid-cols-2`।
  মোবাইলে এক কলাম।
- টেবিল `surface-well`-এর ভেতরে, `overflow-x-auto` + `max-h-[70vh]`
  `overflow-y-auto`। **পেজ কখনো আড়াআড়ি স্ক্রল করবে না** — টেবিল নিজের
  ভেতরে করবে।
- হেডার row `position: sticky` — ৫০+ সারি স্ক্রল করার সময় কলামের নাম
  চোখের সামনে থাকে।

## ফর্ম

- প্রতিটা ইনপুটে `t-label` + `input`, `htmlFor`/`id` মেলানো।
- API key ফিল্ড `type="password"`, `autoComplete="off"` — কাঁধের উপর দিয়ে
  কেউ দেখে ফেলার জিনিস নয়।
- সাবমিট বাটন খালি ইনপুটে বা লোডিং-এ `disabled`।
- বাটনের পাশে একটা `t-caption` — কাজটার দাম কত (quota) বা কী কাজ করবে না
  (private playlist) তা আগেই বলা।

## অবস্থা (state) দেখানো

| অবস্থা | কী দেখাবে |
|---|---|
| `idle` | টেবিলের জায়গায় `t-caption` — "Search for videos to fill this table." |
| `loading` | `t-label` — "Fetching…" (স্পিনার নেই; থিমে কিছু ঘোরে না) |
| `ready` + খালি | "Nothing matched." |
| `more` | "Load 50 more" বাটন `disabled`, লেখা "Loading…" |
| `error` | `callout callout--alert` — `t-label` শিরোনাম + Google-এর নিজের বাক্য |

**Error-এ Google-এর মেসেজ হুবহু দেখান।** "Something went wrong" ইউজারকে
কিছু বলে না; "The request cannot be completed because you have exceeded your
quota" বলে ঠিক কী করতে হবে।

## টেবিল

- **সব কলাম sortable**, হেডারে ক্লিক → asc → desc → `defaultSort`।
  Search-এ defaultSort = Engagement (বেশি আগে); Playlist-এ defaultSort নেই,
  তাই তৃতীয় ক্লিকে API-র নিজের ক্রম ফেরে (ওই ক্রমটাই তথ্য)।
- **`order` সিলেক্ট ≠ টেবিলের sort।** `order` ঠিক করে YouTube **কোন** ৫০টা
  ভিডিও দেবে; টেবিলের sort শুধু হাতে থাকা ৫০টাকে সাজায়। ফর্মে এই পার্থক্যটা
  `t-caption`-এ লেখা আছে — মুছবেন না, এটাই ফিচারটার সবচেয়ে বিভ্রান্তিকর অংশ।
- সংখ্যার কলামে `data-align="end"` — ডানে, mono, `tabular-nums`। অঙ্ক
  না মিললে চোখে তুলনা হয় না।
- **অনুপস্থিত মান `—`, `0` নয়।** uploader likes লুকালে সেটা "শূন্য like"
  নয়। Sort-এ এরা `-1` পায়, তাই সব আসল মানের নিচে থাকে।
- ভিডিওর শিরোনাম `t-link`, নতুন ট্যাবে (`target="_blank" rel="noreferrer"`)।
  channel-এর নাম একই চেহারার button: একই পেজে তার ভিডিও আনে।
- টেবিলের ভেতরে আলাদা পেজিনেশন নেই, global filter নেই — ডেটা আসেই
  "Load more"-এর ধাপে; দুই স্তরের পেজিং বিভ্রান্তিকর। ব্যতিক্রম একটাই:
  Channels আর Categories-এর limit slider। ওটা টেবিলের বাইরে, আর কতগুলোর মধ্যে
  কতগুলো মিলেছে তা সবসময় লেখা থাকে।

## ভাষা

UI ইংরেজিতে। `context/` ডক আর কমিট বাংলায়।
