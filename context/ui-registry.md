# UI Registry — srdtube

বিদ্যমান কম্পোনেন্ট। নতুন কিছু বানানোর আগে এখানে দেখুন — একই কাজের দ্বিতীয়
কম্পোনেন্ট বানাবেন না।

## হেডার wordmark — `app/layout.tsx`

"srdtube" + সাবটাইটেল একটা `<Link href="/">`, role class `.brand`
(hover-এ ম্লান হয়, জ্বলে না — খোদাই করা লেখা তো জ্বলে না)। বাড়ি মানে
Video Search; আলাদা ল্যান্ডিং পেজ নেই।

## `NavTabs` — `app/components/NavTabs.tsx`

চার টুলের মাঝে সুইচ। `usePathname()` দিয়ে কোনটা নির্বাচিত ঠিক করে,
`aria-selected` বসায়। `trailingSlash: true` চালু, তাই তুলনার আগে দুই পাশের
স্ল্যাশ ছেঁটে নেওয়া হয়। **নতুন টুল যোগ করলে `TABS` অ্যারেতে একটা সারি।**

## `ApiKeyField` — `app/components/ApiKeyField.tsx`

Controlled password ইনপুট + নিচে একটা `t-caption` যা বলে এখন shared key
চলছে না ইউজারের নিজেরটা। state নিজে রাখে না — `useApiKey()` রাখে।

## `ResultsTable<T>` — `app/components/ResultsTable.tsx`

Generic sortable টেবিল। **প্রজেক্টের একমাত্র টেবিল** — নতুন টেবিল বানাবেন না,
নতুন `Column<T>` দিন।

```ts
type Column<T> = {
  key: string;
  label: string;
  cell: (row: T) => React.ReactNode;   // যা দেখা যায়
  sortValue?: (row: T) => number | string;  // যা দিয়ে sort হয়; নেই = unsortable
  align?: "start" | "end";
};
```

Sort state ভেতরেই থাকে: asc → desc → `defaultSort`। `defaultSort` prop টেবিল
কোন ক্রমে খুলবে তা বলে — Search-এ `{ key: "engagement", direction: "desc" }`,
Playlist-এ কিছু নয় (playlist-এর নিজের ক্রমটাই তথ্য)। rows খালি হলে
`emptyLabel`।

## `videoColumns` — `app/components/videoColumns.tsx`

`VideoRow`-এর কলাম শেলফ। রপ্তানি: `VIDEO_COLUMNS` (search) ও
`PLAYLIST_COLUMNS` (playlist — সাথে Comments)। **কোনো কলামের চেহারা
বদলাতে হলে এখানে, দুই ভিউয়ে নয়।** `countColumn()` helper তিনটে count
কলামই বানায়।

**`engagement` কলাম** = `likes ÷ views`, শতাংশে। দুই তালিকাতেই আছে।
হিসাব করা না গেলে (likes লুকানো, বা views শূন্য) `—`, আর sort-এ `-1` —
"অজানা" আর "০%" এক জিনিস নয়।

## `ResultsPanel` — `app/components/ResultsPanel.tsx`

ফর্মের নিচের পুরো অংশ: error callout / "Fetching…" / count line + টেবিল +
"Load 50 more"। সব ভিউ এটাই ব্যবহার করে, তাই লোডিং-এরর-খালি অবস্থার
চেহারা এক জায়গায়। Generic: ভিডিও বা channel দুটোর সারিই নেয়, `rowKey` দিতে
হয়। filter থাকলে `loadedCount`-ও দিন (filter-এর আগে কয়টা ছিল) — তখন লেখা হয়
"13 of 50 loaded", আর কিছু না মিললে "None of the 50 loaded reach this limit."

## `LimitSlider` — `app/components/LimitSlider.tsx`

কমপক্ষে কত, তার range slider। ধাপ `lib/limits.ts`-এ: `LIMITS` = Any, 1M–10M
(Categories-এ like), `LIKE_LIMITS` = 100K–10M (Search-এ like; `LIKE_NAMED_LIMITS` সহ),
`SUBSCRIBER_LIMITS` = তার পরে 20M–100M (subscriber; `SUBSCRIBER_NAMED_LIMITS` সহ),
`VIEW_LIMITS` = তার পরে 50M, 100M, 500M, 1B (view; `limits` prop দিয়ে)। নাম
লেখা থাকে শুধু `NAMED_LIMITS` (বা `namedLimits`)-এর ধাপে, বাকিগুলোয় ফোঁটা; `lg`-এর
ছোট পর্দায় ফোঁটা লুকানো, নইলে নামের সাথে জড়িয়ে যায়।
role class `.slider` আর `.slider-scale`।

## `channelColumns(onPick)` — `app/components/channelColumns.tsx`

`ChannelRow`-এর কলাম: নাম, Subscribers, Total views, Videos, YouTube link।
নামটা একটা button (`button.t-link`) — channel বাছে; YouTube-এ যাওয়ার link আলাদা
কলামে।

## `ChannelVideos` — `app/components/ChannelVideos.tsx`

বাছা channel-এর ভিডিওর টেবিল আর "Back to channels"। তালিকাটা `hidden` থাকে,
মোছা হয় না, তাই ফিরলে limit আর sort আগের মতোই।

## `TopicPicker` — `app/components/TopicPicker.tsx`

৭টা category, প্রতিটার পাশে তার sub category। সব `.row` button, বাছাটায়
`aria-current="true"`।

## `SearchView` / `PlaylistView` / `ChannelsView` / `CategoriesView` — `app/components/`

প্রতিটা টুলের ফর্ম + wiring। আকার এক:
`useApiKey()` → ফর্ম state → `useResults(fetchPage)` → `ResultsPanel`।
সাবমিটের সময় মানগুলো একটা `useRef`-এ জমা হয়, যাতে সার্চের পর ফর্মে টাইপ
করলে "Load more" আগের প্রশ্নটাই চালিয়ে যায়।

## হুক

| হুক | কাজ |
|---|---|
| `useApiKey()` — `app/lib/useApiKey.ts` | `localStorage`-এ key, `useSyncExternalStore` দিয়ে (hydration-safe, cross-tab)। দেয় `apiKey`, `setApiKey`, `effectiveKey`, `usingFallback`। |
| `useChannelVideos(apiKey)` — `app/lib/useChannelVideos.ts` | বাছা channel আর তার upload করা ভিডিও: `channel`, `results`, `pick`, `clear`। |
| `useResults(fetchPage)` — `app/lib/useResults.ts` | paged results: `rows`, `status`, `error`, `hasMore`, `load`, `loadMore`, `reset`। পুরনো in-flight রিকোয়েস্ট নতুনটাকে চাপা দিতে পারে না (runId)। |

## `not-found` — `app/not-found.tsx`

থিমে আঁকা 404। **এই ফাইলটা না থাকলে** Next তার নিজের 404 দেয়, যেটা একটা
inline `body { background: #fff }` পাঠায় এবং `surface-app`-এর উপর দিয়ে
সাদা রং চড়িয়ে দেয় — হেডার গাঢ়, নিচের সব সাদা। মুছবেন না।

## এখনো নেই

modal/overlay, toast, skeleton, chart, ভিডিও প্রিভিউ। দরকার হলে আগে
`ui-tokens.md`-এ টোকেন, তারপর role class, তারপর কম্পোনেন্ট।
