/**
 * Loads something from a library as its rules ask: one at a time, with a name, and it waits as long as it is told to. Some,
 * such as Wikimedia, want to know how its user can be reached: an address of a page or a mail in `CONTACT`.
 * Nothing about the user is sent without that.
 */
export async function politely(address, { tries = 6, ...how } = {}) {
  const { CONTACT } = process.env;
  const headers = { ...how.headers, 'User-Agent': `sound-finder/0.1${CONTACT ? ` (${CONTACT})` : ''}` };
  for (let left = tries; ; left--) {
    const answer = await fetch(address, { ...how, headers });
    if (answer.ok) return answer;
    if (![429, 503].includes(answer.status) || left <= 1) throw new Error(`${answer.status} from ${address}`);
    const seconds = Number(answer.headers.get('retry-after')) || 10;
    // Whoever says an hour does not want to be asked again today.
    if (seconds > 120) throw new Error(`${address} asks to come back in ${Math.round(seconds / 60)} minutes`);
    await new Promise((done) => setTimeout(done, (seconds + 1) * 1000));
  }
}
