// Git and SQLite both interpret a zero timeout specially. Never round an
// exhausted interactive reservation down to an unbounded subprocess wait.
export function reservationTimeout(deadline?: number, limit = 3000) {
  if (deadline === undefined) return limit;
  const remaining = Math.floor(deadline - performance.now());
  if (!Number.isSafeInteger(remaining) || remaining < 1)
    throw Error("Reservation expired");
  return Math.min(limit, remaining);
}
