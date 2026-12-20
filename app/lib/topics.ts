/**
 * YouTube's topics: 7 categories and the 55 sub categories under them.
 *
 * Written out by hand because no API call returns this list. The current docs
 * no longer print it either; the ids come from an archived copy of the
 * `search.list` page (June 2023). If a topic ever stops returning results,
 * its id here is the first thing to suspect.
 *
 * These are NOT YouTube's "video categories" (Education, Howto & Style…).
 * Those belong to videos only and have no levels; a topic applies to videos
 * and channels alike. See `docs/context/glossary.md`.
 */

export type Topic = { id: string; label: string };
export type Category = Topic & { subCategories: Topic[] };

export const CATEGORIES: Category[] = [
  {
    id: "/m/04rlf",
    label: "Music",
    subCategories: [
      { id: "/m/02mscn", label: "Christian music" },
      { id: "/m/0ggq0m", label: "Classical music" },
      { id: "/m/01lyv", label: "Country" },
      { id: "/m/02lkt", label: "Electronic music" },
      { id: "/m/0glt670", label: "Hip hop music" },
      { id: "/m/05rwpb", label: "Independent music" },
      { id: "/m/03_d0", label: "Jazz" },
      { id: "/m/028sqc", label: "Music of Asia" },
      { id: "/m/0g293", label: "Music of Latin America" },
      { id: "/m/064t9", label: "Pop music" },
      { id: "/m/06cqb", label: "Reggae" },
      { id: "/m/06j6l", label: "Rhythm and blues" },
      { id: "/m/06by7", label: "Rock music" },
      { id: "/m/0gywn", label: "Soul music" },
    ],
  },
  {
    id: "/m/0bzvm2",
    label: "Gaming",
    subCategories: [
      { id: "/m/025zzc", label: "Action game" },
      { id: "/m/02ntfj", label: "Action-adventure game" },
      { id: "/m/0b1vjn", label: "Casual game" },
      { id: "/m/02hygl", label: "Music video game" },
      { id: "/m/04q1x3q", label: "Puzzle video game" },
      { id: "/m/01sjng", label: "Racing video game" },
      { id: "/m/0403l3g", label: "Role-playing video game" },
      { id: "/m/021bp2", label: "Simulation video game" },
      { id: "/m/022dc6", label: "Sports game" },
      { id: "/m/03hf_rm", label: "Strategy video game" },
    ],
  },
  {
    id: "/m/06ntj",
    label: "Sports",
    subCategories: [
      { id: "/m/0jm_", label: "American football" },
      { id: "/m/018jz", label: "Baseball" },
      { id: "/m/018w8", label: "Basketball" },
      { id: "/m/01cgz", label: "Boxing" },
      { id: "/m/09xp_", label: "Cricket" },
      { id: "/m/02vx4", label: "Football" },
      { id: "/m/037hz", label: "Golf" },
      { id: "/m/03tmr", label: "Ice hockey" },
      { id: "/m/01h7lh", label: "Mixed martial arts" },
      { id: "/m/0410tth", label: "Motorsport" },
      { id: "/m/07bs0", label: "Tennis" },
      { id: "/m/07_53", label: "Volleyball" },
    ],
  },
  {
    id: "/m/02jjt",
    label: "Entertainment",
    subCategories: [
      { id: "/m/09kqc", label: "Humor" },
      { id: "/m/02vxn", label: "Movies" },
      { id: "/m/05qjc", label: "Performing arts" },
      { id: "/m/066wd", label: "Professional wrestling" },
      { id: "/m/0f2f9", label: "TV shows" },
    ],
  },
  {
    id: "/m/019_rr",
    label: "Lifestyle",
    subCategories: [
      { id: "/m/032tl", label: "Fashion" },
      { id: "/m/027x7n", label: "Fitness" },
      { id: "/m/02wbm", label: "Food" },
      { id: "/m/03glg", label: "Hobby" },
      { id: "/m/068hy", label: "Pets" },
      // Google's own name for it: "Physical attractiveness [Beauty]".
      { id: "/m/041xxh", label: "Beauty" },
      { id: "/m/07c1v", label: "Technology" },
      { id: "/m/07bxq", label: "Tourism" },
      { id: "/m/07yv9", label: "Vehicles" },
    ],
  },
  {
    id: "/m/098wr",
    label: "Society",
    subCategories: [
      { id: "/m/09s1f", label: "Business" },
      { id: "/m/0kt51", label: "Health" },
      { id: "/m/01h6rj", label: "Military" },
      { id: "/m/05qt0", label: "Politics" },
      { id: "/m/06bvp", label: "Religion" },
    ],
  },
  // Google files this under "Other topics", with nothing beneath it.
  { id: "/m/01k8wb", label: "Knowledge", subCategories: [] },
];
