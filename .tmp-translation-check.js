const fs = require("fs");
const keys = [
  "Activity", "Monitored searches", "Company lists", "Monitoring sections",
  "{{count}} update", "{{count}} updates", "Search updates...", "Search updates",
  "Filter by monitor or list", "All monitors and lists", "Filter by category", "All categories",
  "Filter by period", "Last 7 days", "Unread only", "Mark all as read", "Monitoring activity",
  "Today", "Yesterday", "Unread", "No monitoring updates match your filters.", "Activity details",
  "Back to activity", "Close activity details", "Monitoring origins", "View company profile",
  "Mark as unread", "Mark as read", "Detection dates and monitoring activity are simulated for this demonstration.",
  "Monitoring schedules, detections and notifications are simulated for this demonstration.",
  "Legal & administrative", "Technology & digital", "Business relationships", "Contracts & projects",
  "Expansion & investments", "{{count}} monitored search", "{{count}} monitored searches",
  "Search monitored searches...", "Search monitored searches", "New monitor", "Monitored searches results",
  "Weekly digest", "Monthly digest", "{{count}} new match", "{{count}} new matches",
  "No monitored searches match your search.", "Monitored search details", "Back to monitored searches",
  "Close monitored search details", "Active", "Paused", "Original AI query", "Frequency",
  "Email notifications", "Enabled", "Disabled", "Last completed execution", "Next scheduled execution",
  "Edit monitor", "Resume", "Pause", "View results", "Recent runs", "Execution failed",
  "No changes detected", "Monitor name", "Delivery day", "Delivery time", "Monday", "Friday",
  "Send reports when no changes are detected", "Save changes", "Cancel", "Delete monitor",
  "Delete this monitor?", "{{count}} company list", "{{count}} company lists", "Search company lists...",
  "Search company lists", "New list", "Company list results", "{{count}} company", "{{count}} companies",
  "{{count}} new result", "{{count}} new results", "No company lists match your search.",
  "Company list details", "Back to company lists", "Close company list details", "Add companies",
  "Edit list", "Company list sections", "Companies", "Settings", "Open", "Remove {{company}} from list",
  "No activity for this list.", "Search companies...", "Done", "List name", "Immediate critical-risk notifications",
  "Delete list", "Delete this list?", "New company list", "Initial companies (optional)", "Create list",
  "Monitor search", "Manage monitor", "Create monitor", "Add to company lists", "New list name",
];
for (const locale of ["en", "fr", "nl"]) {
  const resources = JSON.parse(fs.readFileSync(`locales/${locale}.json`, "utf8"));
  console.log(`\n${locale}`);
  console.log(keys.filter((key) => !(key in resources)).join("\n"));
}
