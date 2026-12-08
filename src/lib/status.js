// Maps database status values to the labels shown in the UI
const labels = {
  planned: "UPCOMING",
  active: "ONGOING",
  finished: "FINISHED",
};

export function statusLabel(status) {
  return labels[status] ?? status;
}
