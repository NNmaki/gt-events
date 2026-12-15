// Settings that are the same for every race. Edit the values here.
// The race-specific Regulation Settings (category, tires) come from the database.
export const STATIC_SETTINGS = [
  {
    title: "Room Settings",
    items: [
      { label: "Room Mode", value: "Practice/Qualifier/Race" },
      { label: "Room Privacy", value: "Friends Only" },
    ],
  },
  {
    title: "Race Settings",
    items: [
      { label: "No. of Laps", value: "5" },
      { label: "Grid Order", value: "Fastest First" },
      { label: "Start Type", value: "Rolling Start" },
      { label: "BoP/Tuning Forbidden", value: "ON" },
    ],
  },
  {
    title: "Qualifier Settings",
    items: [{ label: "Time Limit", value: "8min" }],
  },
  {
    title: "Penalty Settings",
    items: [
      { label: "Shortcut Penalty", value: "Weak" },
      { label: "Car Collision Penalty", value: "On" },
    ],
  },
];
