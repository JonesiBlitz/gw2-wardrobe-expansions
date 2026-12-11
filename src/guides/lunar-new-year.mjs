// Hand-written Lunar New Year guide. Facts checked against the GW2 API (achievements, items,
// Trading Post) and the wiki on 2026-12-11, using the 2026 festival (Feb 3-24, 2026) as the
// reference run. Re-check after each year's update notes.
//
// Item ids: Trader's Lantern Chest 106991, Trader's Fortunate Chest 104195,
// Divine Lucky Envelope 68646, Lucky Great Horse Lantern 107222.

export default {
  key: "lunar-new-year",
  live: null, // set { startAt, endAt, label } once the next dates are announced
  html: `
<div class="g-callout g-time">
  <div><strong>Lunar New Year 2027</strong> &middot; dates not announced yet</div>
  <div class="g-count">Expected late January to mid February</div>
</div>

<section class="g-section">
  <h2>When it runs</h2>
  <p>Lunar New Year has run for about three weeks every year, always in the Crown Pavilion in Divinity's Reach. The first Tuesday of the festival is the update day.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Year</th><th>Dates</th></tr></thead>
    <tbody>
      <tr><td>2026 (Year of the Horse)</td><td>Feb 3 &rarr; Feb 24</td></tr>
      <tr><td>2025 (Snake)</td><td>Jan 28 &rarr; Feb 18</td></tr>
      <tr><td>2024 (Dragon)</td><td>Jan 30 &rarr; Feb 20</td></tr>
      <tr><td>2023 (Rabbit)</td><td>Jan 10 &rarr; Jan 31</td></tr>
      <tr><td>2022 (Tiger)</td><td>Jan 25 &rarr; Feb 15</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Chinese New Year 2027 falls on Feb 6, so expect the festival to start in late January or early February. Weekly resets are Monday 07:30 UTC, so a three-week run has 3 or 4 weekly windows. Check the in-game announcement or the update notes for the real dates.</p>
</section>

<section class="g-section">
  <h2>The short version</h2>
  <ol class="g-steps">
    <li><strong>Every week</strong>, earn 100 points on <em>(Weekly) Lunar Festivities</em> for a <strong>Celestial's Firework Chest</strong> (the newest set, 17 weapons; account-bound). 200 points also gives 8 Legendary Essence of Luck.</li>
    <li><strong>Once</strong>, finish 3 of the 6 <em>(Annual)</em> Lunar New Year achievements for another Celestial's Firework Chest, and 5 of 6 for the year's outfit box (Hoofed Shoes in 2026).</li>
    <li><strong>Every day</strong>, do the <em>New Year's Fortune</em> daily (three of the daily achievements). Five of those gives a <strong>Shining Aureate Weapon Chest</strong>, and that is repeatable.</li>
    <li>The <strong>Lantern</strong> and <strong>Fortunate</strong> sets come from Trader's chests that are <strong>1 per week at the vendor but cheap and tradable</strong>: buy them on the Trading Post and skip the weekly limit.</li>
    <li>Everything else is gold plus Essences of Luck, with no time gate beyond the festival window.</li>
  </ol>
</section>

<section class="g-section">
  <h2>Time gates</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Reward</th><th>Gate</th><th>Max in a 3-week run</th><th>Trading Post?</th></tr></thead>
    <tbody>
      <tr><td><strong>Celestial's Firework Chest</strong> (newest set, 17 weapons)</td><td>Weekly achievement (100 pts) + annual achievement tier 1</td><td><span class="g-chip warn">4&ndash;5 weapons</span> (3&ndash;4 weekly + 1 annual)</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Hoofed Shoes Box</strong> (2026 outfit)</td><td>(Annual) Lunar New Year Customs, tier 2 (5 of 6)</td><td>1</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Shining Aureate Weapon Chest</strong> (16 weapons)</td><td>Repeatable: 5 completions of the New Year's Fortune daily</td><td>About 4</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Trader's Lantern Chest</strong> (17 weapons)</td><td>New Year Rewards (Weekly): 1 per week</td><td>3&ndash;4 at the vendor</td><td><span class="g-chip good">Tradable</span></td></tr>
      <tr><td><strong>Trader's Fortunate Chest</strong> (16 weapons)</td><td>New Year Rewards (Weekly): 1 per week</td><td>3&ndash;4 at the vendor</td><td><span class="g-chip good">Tradable</span></td></tr>
      <tr><td><strong>Fortune-Shining Aureate, Refitted Aureate</strong> (16 each)</td><td>None, but you must have the matching Shining Aureate weapon unlocked first</td><td>Unlimited</td><td>Vendor only</td></tr>
      <tr><td><strong>New Year's Weapon Chest weapons</strong> (12)</td><td>None</td><td>Unlimited</td><td>Vendor only (Sparking Stone)</td></tr>
      <tr><td><strong>Minis and the Mini Essence of Luck</strong></td><td>None, only the festival window</td><td>Unlimited</td><td>Vendor only</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">The Firework weapons (2023's set) are no longer sold: they come only from <em>Lunar Gift Boxes</em>, a chance reward of the <em>Tyria's New Year</em> daily (open the Celestial Challenge chest or kill champions).</p>
</section>

<section class="g-section">
  <h2>Vendor vs Trading Post</h2>
  <p>Prices are live (instant-buy). Exotic Essence of Luck is account-bound, so vendor costs are in essences you earn from chests and envelopes, plus gold.</p>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Route</th><th>Vendor cost</th><th>Trading Post</th><th>Verdict</th></tr></thead>
    <tbody>
      <tr><td><strong>Trader's Lantern Chest</strong></td><td><span data-cost="gold:5"></span> + 8 Exotic Essence of Luck (1/week)</td><td><span data-price="106991"></span></td><td><span class="g-chip good">Buy on the Trading Post</span>: no weekly limit, no essences. All 17 for <span data-price="106991" data-times="17"></span>.</td></tr>
      <tr><td><strong>Trader's Fortunate Chest</strong></td><td><span data-cost="gold:5"></span> + 8 Exotic Essence of Luck (1/week)</td><td><span data-price="104195"></span></td><td><span class="g-chip good">Buy on the Trading Post</span>. All 16 for <span data-price="104195" data-times="16"></span>.</td></tr>
      <tr><td><strong>Fortune-Shining Aureate</strong> (16)</td><td><span data-cost="gold:2"></span> + 8 Exotic Essence each, <span data-cost="gold:2" data-times="16"></span> + 128 essences for the set</td><td>Account-bound</td><td>Vendor only. Needs the Shining Aureate weapon first.</td></tr>
      <tr><td><strong>Refitted Aureate</strong> (16)</td><td>20 silver + 1 Exotic Essence each</td><td>Account-bound</td><td>The cheapest set: vendor only, needs the Shining Aureate weapon first.</td></tr>
      <tr><td><strong>New Year's Weapon Chest weapons</strong> (12)</td><td><span data-cost="gold:8"></span> + 88 Exotic Essence each (Sparking Stone)</td><td>Account-bound</td><td>The expensive one: 96 gold and 1,056 essences for all 12.</td></tr>
      <tr><td><strong>Divine Lucky Envelope</strong></td><td>Phaedra, for gold (8 a day, 8 more with tokens)</td><td><span data-price="68646"></span></td><td>Gamble for essences, lanterns and food.</td></tr>
    </tbody>
  </table></div>
</section>

<section class="g-section">
  <h2>Set by set</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Set</th><th>Weapons</th><th>How to get it now</th><th>Time gate</th></tr></thead>
    <tbody>
      <tr><td><strong>Celestial's Firework</strong> (2026)</td><td>17</td><td>Celestial's Firework Chest from the weekly and annual achievements</td><td><span class="g-chip bad">Yes: 4&ndash;5 picks per festival</span></td></tr>
      <tr><td><strong>Firework</strong> (2023)</td><td>17</td><td>Lunar Gift Box (chance) from the Tyria's New Year daily</td><td>Chance-based, daily</td></tr>
      <tr><td><strong>Lantern</strong> (2025)</td><td>17</td><td>Trader's Lantern Chest, from the vendor or Trading Post</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Fortunate</strong> (2024)</td><td>16</td><td>Trader's Fortunate Chest</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Shining Aureate</strong> (2020)</td><td>16</td><td>Shining Aureate Weapon Chest (choice) from Best Wishes for the New Year</td><td><span class="g-chip bad">Daily-gated</span></td></tr>
      <tr><td><strong>Fortune-Shining Aureate</strong> (2021)</td><td>16</td><td>New Year Weapons vendor</td><td>Needs the Shining Aureate weapon</td></tr>
      <tr><td><strong>Refitted Aureate</strong> (2021)</td><td>16</td><td>New Year Weapons vendor</td><td>Needs the Shining Aureate weapon</td></tr>
      <tr><td><strong>New Year's Weapon Chest</strong> (2022 on)</td><td>12</td><td>Sparking Stone vendor, 8 gold + 88 Exotic Essence each</td><td>Festival window only</td></tr>
      <tr><td><strong>Alchemist weapons</strong></td><td>16</td><td>Black Lion Trading Co. and the Alchemist Weapon Collection</td><td>None</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Plan the order: because the two Aureate vendor sets need the Shining Aureate weapon unlocked first, use your Shining Aureate Weapon Chests early and pick weapon types you want in all three Aureate styles.</p>
</section>

<section class="g-section">
  <h2>Achievements to tackle</h2>
  <h3>Weekly: (Weekly) Lunar Festivities</h3>
  <p>100 points = Celestial's Firework Chest; 200 points = 8 Legendary Essence of Luck. Resets Monday 07:30 UTC.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Activity</th><th>Points</th></tr></thead>
    <tbody>
      <tr><td>Celestial Challenge: open the Chest of the New Year</td><td>10</td></tr>
      <tr><td>Celestial Challenge: open small Chests of Fortune</td><td>3 each</td></tr>
      <tr><td>Mount race event</td><td>5</td></tr>
      <tr><td>Race adventure (time trial)</td><td>5 (the race and the time trial together give only 5)</td></tr>
      <tr><td>Firecracker Lighting</td><td>5</td></tr>
      <tr><td>Firecracker Lighting 2</td><td>5</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">The Dragon Ball Arena gives no progress. A full Celestial Challenge is the best earner, usually 25 points or more for about 7 to 20 minutes.</p>

  <h3>Annual: (Annual) Lunar New Year Customs</h3>
  <p>Six achievements, once per year. <strong>3 of 6</strong> gives a Celestial's Firework Chest, <strong>5 of 6</strong> gives the outfit box.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Achievement</th><th>What it takes</th><th>Effort</th></tr></thead>
    <tbody>
      <tr><td>(Annual) Celestial Challenger</td><td>Open the final chest of the Celestial Challenge</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Golden Firestarter</td><td>Gold medal in the Firecracker Lighting adventure</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Firecracker Finder</td><td>Light all 10 firecrackers in the Crown Pavilion</td><td><span class="g-chip good">Easy</span></td></tr>
      <tr><td>(Annual) New Year's Resolution</td><td>Race event or time trial in under 5:30</td><td><span class="g-chip warn">Moderate</span> (the achievement has extra rules; read it in game)</td></tr>
      <tr><td>(Annual) Celestial Racer</td><td>Race event or time trial in under 3:30</td><td><span class="g-chip warn">Moderate</span></td></tr>
      <tr><td>(Annual) Light Up the Sky</td><td>Set off 100 Lunar New Year fireworks</td><td><span class="g-chip warn">Costs fireworks</span></td></tr>
    </tbody>
  </table></div>
  <p><strong>Suggested order:</strong> Celestial Challenger, Golden Firestarter and Firecracker Finder first (that is 3 and the chest, all overlapping the weekly points), then the two race achievements (they come together) for 5 and the outfit.</p>

  <h3>Daily and repeatable</h3>
  <ul>
    <li><strong>New Year's Fortune</strong> (daily): complete three of the other daily Lunar New Year achievements. It gives a Token of the Celestial Champion and counts toward <strong>Best Wishes for the New Year</strong>: five completions give a Shining Aureate Weapon Chest, and this repeats.</li>
    <li><strong>Tyria's New Year</strong> (daily, 3 tiers): open the Chest of the New Year or kill champions. Each tier gives a Lunar Gift Box, which is the only source of the older Firework set.</li>
    <li><strong>One-time permanent achievements:</strong> Light Up the Sky (88 fireworks) gives the Mini Lunar Shepherd, and the permanent Celestial Racer (under 3:30) gives the Mini Lunar Gourdog.</li>
    <li><strong>Collections:</strong> the Alchemist Weapon Collection (Black Lion set) and the Goldclaw Holiday Collection.</li>
  </ul>
</section>

<section class="g-section">
  <h2>Minis, lanterns and the rest</h2>
  <ul>
    <li><strong>Mini Essence of Luck</strong> and the zodiac minis (Lunar Rat, Tiger, "Horse") are sold by the New Year Vendor and Phaedra for gold, and several others cost 8 gold + 8 Legendary Essence of Luck.</li>
    <li>The <strong>Lucky Lantern</strong> and <strong>Lucky Great Lantern</strong> backpacks come from Lucky Envelopes and are tradable. The Great Horse Lantern is <span data-price="107222"></span> now.</li>
    <li>A year-round <strong>Lunar New Year Vendor</strong> in Lion's Arch sells previous years' items.</li>
  </ul>
  <div data-guide-minis></div>
</section>

<section class="g-section">
  <h2>Caveats</h2>
  <ul>
    <li>2027's set, dates and any new achievements are unknown. The structure above is the 2026 run, which has been stable for several years.</li>
    <li>Essences of Luck drop widely (most chests), so the essence costs are usually covered by normal play.</li>
    <li>Chance-based items are shown as gambles; drop rates are not published.</li>
  </ul>
</section>
`,
};
