// The dashboard already scoped and privacy-checked this checkout's reports.
// Card filters never narrow this summary.
function lessonPatterns(items) {
  const groups = new Map();
  for (const { operation, symptom } of items) {
    const key = operation + "/" + symptom;
    const group = groups.get(key) || { operation, symptom, count: 0 };
    group.count++;
    groups.set(key, group);
  }
  const repeated = [...groups.values()].filter(({ count }) => count > 1);
  if (!repeated.length)
    return '<p class="lesson-single">No repeated categories among reports that passed privacy checks.</p>';
  const rows = repeated.map(
    ({ operation, symptom, count }) =>
      `<li>${lessonLabel(operation)} · ${lessonLabel(symptom)} <strong>${count} reports</strong></li>`,
  );
  return `<section class="lesson-patterns">
    <h2>Repeated categories</h2>
    <ul>${rows.join("")}</ul>
    <p>Counts cover this checkout before filtering and exclude withheld reports. Causes and fixes may differ.</p>
  </section>`;
}
