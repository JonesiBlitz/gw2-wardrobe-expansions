// Hand-written Festival of the Four Winds guide. Facts checked against the GW2 API
// (achievements, items, Trading Post) and the wiki on 2026-12-11, using the 2026 run
// (Aug 11 - Sep 1, 2026) as the reference. Re-check after each year's update notes.
//
// Item ids: Trader's Leviathan Bone Chest 109888, Trader's Sandswept Chest 105086,
// Trader's Sun-Grown Chest 102175, Four Winds Prize Bag 98586.

export default {
  key: "four-winds",
  live: null,
  html: `
<div class="g-callout g-time">
  <div><strong>Festival of the Four Winds 2027</strong> &middot; dates not announced yet</div>
  <div class="g-count">Expected late July to mid August, about three weeks</div>
</div>

<section class="g-section">
  <h2>When it runs</h2>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Year</th><th>Dates</th></tr></thead>
    <tbody>
      <tr><td>2026</td><td>Aug 11 &rarr; Sep 1</td></tr>
      <tr><td>2025</td><td>Aug 5 &rarr; Aug 26</td></tr>
      <tr><td>2024</td><td>Jul 30 &rarr; Aug 20</td></tr>
      <tr><td>2023</td><td>Jul 18 &rarr; Aug 8</td></tr>
      <tr><td>2022</td><td>Aug 2 &rarr; Aug 23</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">The festival is in the Labyrinthine Cliffs and the Crown Pavilion, starts on a Tuesday and lasts three weeks, so there are 3 or 4 weekly windows (Monday 07:30 UTC reset). Check the update notes for the real dates.</p>
</section>

<section class="g-section">
  <h2>The short version</h2>
  <ol class="g-steps">
    <li><strong>Every week</strong>, earn 100 points on <em>(Weekly) Four Winds Festivities</em> for a <strong>Spellwork Chest</strong> (the newest set, account-bound). 200 points also gives a Favor of the Festival.</li>
    <li><strong>Once</strong>, finish 9 of the 23 <em>(Annual)</em> Four Winds Customs for another Spellwork Chest, and 18 of 23 for the year's armor box (Cloud Pteruges in 2026). Each one also gives a Zephyrite Supply Box.</li>
    <li><strong>Every day</strong>, do the <em>Four Winds Zephyr</em> daily (three of the other dailies). Five of them give a <strong>Blessing of the Four Winds</strong>: a choice from the Zephyrite set. This repeats.</li>
    <li>The three Trader's sets are 1 per week at the vendor but cost <strong>5,000 Festival Tokens</strong> each there. They are <strong>tradable</strong>, so buying them on the Trading Post is usually the better trade.</li>
    <li>Save your <strong>Festival Tokens</strong> for the sets only the vendors sell: Bazaar-Traded and Sun-Blessed Zephyrite, plus the minis.</li>
  </ol>
</section>

<section class="g-section">
  <h2>Time gates</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Reward</th><th>Gate</th><th>Max in a 3-week run</th><th>Trading Post?</th></tr></thead>
    <tbody>
      <tr><td><strong>Spellwork Chest</strong> (2026, 17 weapons)</td><td>Weekly achievement (100 pts) + annual tier 1</td><td><span class="g-chip warn">4&ndash;5 weapons</span> (3&ndash;4 weekly + 1 annual)</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Cloud Pteruges</strong> (armor)</td><td>(Annual) Four Winds Customs, tier 2 (18 of 23)</td><td>1</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Blessing of the Four Winds</strong> (Zephyrite weapons)</td><td>Four Winds Gale: the Four Winds Zephyr daily, 5 times</td><td>About 4</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Trader's Leviathan Bone / Sandswept / Sun-Grown Chests</strong></td><td>Festival Rewards Vendor (Weekly): 1 of each per week</td><td>3&ndash;4 of each at the vendor</td><td><span class="g-chip good">Tradable: no weekly limit</span></td></tr>
      <tr><td><strong>Bazaar-Traded, Sun-Blessed Zephyrite weapons</strong></td><td>Festival Tokens only</td><td>Limited by tokens</td><td>Vendor only</td></tr>
      <tr><td><strong>Sovereign and Divine Sovereign weapons</strong></td><td>Favors of the Festival and gold; you need each Sovereign weapon first</td><td>Limited by Favors</td><td>Vendor only</td></tr>
      <tr><td><strong>Minis and tonics</strong></td><td>Festival Tokens (some also a Favor)</td><td>Limited by tokens</td><td>Vendor only</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Watchwork weapons (2022's set) drop from <em>Four Winds Prize Bags</em> (chance, and tradable). The original Watchwork Chest is discontinued.</p>
</section>

<section class="g-section">
  <h2>Vendor vs Trading Post</h2>
  <p>Prices are live (instant-buy). Festival Tokens and Favors are account-bound, so vendor costs are in tokens you earn by playing.</p>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Route</th><th>Vendor cost</th><th>Trading Post</th><th>Verdict</th></tr></thead>
    <tbody>
      <tr><td><strong>Trader's Leviathan Bone Chest</strong> (17)</td><td><span data-cost="gold:5"></span> + 5,000 Festival Tokens (1/week)</td><td><span data-price="109888"></span></td><td><span class="g-chip good">Buy on the Trading Post</span> unless you have spare tokens. All 17 for <span data-price="109888" data-times="17"></span>.</td></tr>
      <tr><td><strong>Trader's Sandswept Chest</strong> (17)</td><td><span data-cost="gold:5"></span> + 5,000 Festival Tokens (1/week)</td><td><span data-price="105086"></span></td><td><span class="g-chip good">Buy on the Trading Post</span>. All 17 for <span data-price="105086" data-times="17"></span>.</td></tr>
      <tr><td><strong>Trader's Sun-Grown Chest</strong> (16)</td><td><span data-cost="gold:5"></span> + 5,000 Festival Tokens (1/week)</td><td><span data-price="102175"></span></td><td><span class="g-chip good">Buy on the Trading Post</span>. All 16 for <span data-price="102175" data-times="16"></span>.</td></tr>
      <tr><td><strong>Four Winds Prize Bag</strong> (Watchwork weapons, chance)</td><td>Drops during the festival</td><td><span data-price="98586"></span> each</td><td>A gamble across 17 weapons.</td></tr>
      <tr><td><strong>Bazaar-Traded weapons</strong> (16)</td><td><span data-cost="gold:4"></span> + 1,000 Tokens each at Sparking Stone, 16,000 Tokens for the set</td><td>Account-bound</td><td>Vendor only.</td></tr>
      <tr><td><strong>Sun-Blessed Zephyrite weapons</strong> (16)</td><td><span data-cost="gold:2"></span> + 1,600 Tokens each at the Zephyrite Weapon Enchanter, 25,600 Tokens for the set</td><td>Account-bound</td><td>The token-hungry set. Needs the Zephyrite weapon first.</td></tr>
      <tr><td><strong>Sovereign / Divine Sovereign weapons</strong></td><td>1 Favor + 5 to 10 gold for each Sovereign weapon, then 3 Favors + the same gold for the Divine version</td><td>Account-bound</td><td>Favors are the gate; the weekly 200-point reward gives one.</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Set totals multiply today's price, so buying many of one item at once will push the price up; spread large purchases over days.</p>
</section>

<section class="g-section">
  <h2>Set by set</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Set</th><th>Weapons</th><th>How to get it now</th><th>Time gate</th></tr></thead>
    <tbody>
      <tr><td><strong>Spellwork</strong> (2026)</td><td>17</td><td>Spellwork Chest from the weekly and annual achievements</td><td><span class="g-chip bad">4&ndash;5 picks per festival</span></td></tr>
      <tr><td><strong>Leviathan Bone</strong> (2025)</td><td>17</td><td>Trader's chest from the vendor or Trading Post</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Sandswept</strong> (2024)</td><td>17</td><td>Trader's chest</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Sun-Grown</strong> (2023)</td><td>16</td><td>Trader's chest</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Watchwork</strong> (2022)</td><td>17</td><td>Four Winds Prize Bag (chance)</td><td>Chance-based</td></tr>
      <tr><td><strong>Bazaar-Traded</strong> (2021)</td><td>16</td><td>Sparking Stone, 1,000 Tokens + 4 gold each</td><td>Tokens, festival window only</td></tr>
      <tr><td><strong>Sun-Blessed Zephyrite</strong> (2020)</td><td>16</td><td>Zephyrite Weapon Enchanter, 1,600 Tokens + 2 gold each</td><td>Tokens, needs the Zephyrite weapon</td></tr>
      <tr><td><strong>Zephyrite</strong> (2018)</td><td>16</td><td>Blessing of the Four Winds (choice) from Four Winds Gale</td><td><span class="g-chip bad">Daily-gated</span></td></tr>
      <tr><td><strong>Divine Sovereign</strong> (2018)</td><td>16</td><td>Sovereign Weapon Vendor, Favors + gold</td><td>Favors; each needs its Sovereign weapon</td></tr>
    </tbody>
  </table></div>
</section>

<section class="g-section">
  <h2>Achievements to tackle</h2>
  <h3>Weekly: (Weekly) Four Winds Festivities</h3>
  <p>100 points = Spellwork Chest; 200 points = a Favor of the Festival. Resets Monday 07:30 UTC.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Activity</th><th>Points</th></tr></thead>
    <tbody>
      <tr><td>Boss Blitz meta event (Crown Pavilion)</td><td>10 per successful blitz</td></tr>
      <tr><td>Treasure Hunt (Labyrinthine Cliffs)</td><td>5 per round (the effigy bonus round gives none)</td></tr>
      <tr><td>Queen's Gauntlet</td><td>3 per boss encounter (up to about 10 per run)</td></tr>
      <tr><td>Mount races: Skimmer Slalom, Pavilion Pursuit, Flying Dolyak, Labyrinthine Skiffs</td><td>3 each for reaching the finish line</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Boss Blitz is the best earner: ten successful blitzes fill the week.</p>

  <h3>Annual: (Annual) Four Winds Customs</h3>
  <p>23 achievements, once per year. <strong>9 of 23</strong> gives a Spellwork Chest, <strong>18 of 23</strong> gives the armor box. Each one also gives a Zephyrite Supply Box. They sort into groups:</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Group</th><th>Achievements</th><th>Effort</th></tr></thead>
    <tbody>
      <tr><td>Boss Blitz bosses (6)</td><td>Boom-Boom, Kuraii, Pyroxis, Sparcus, Hablion, Wiggin (one each, during blitz events)</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>Boss Blitz and Queen's Gauntlet (2)</td><td>Complete a Boss Blitz; defeat a Queen's Gauntlet boss</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>Races (4)</td><td>Practiced Pursuit, Formidable Flier, Slalom Specialist, Skiff Sailor (one lap each)</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>Kill counts (7)</td><td>In the Crown Pavilion: 50 kills each of bandits, centaurs, destroyers, White Mantle, pirates and Flame Legion, plus 3 ogres</td><td><span class="g-chip warn">A grind</span>, mostly done during Boss Blitz</td></tr>
      <tr><td>Labyrinthine Cliffs (4)</td><td>Effigy Extinguisher, Zephyrite Lost and Found (30 kite baskets), Bundle Plunderer (250 bundles), Commodities Trader (20 supply boxes)</td><td><span class="g-chip warn">Moderate</span></td></tr>
    </tbody>
  </table></div>
  <p><strong>Suggested order:</strong> the six Boss Blitz bosses, the races and the Gauntlet are quick and overlap the weekly, so they give the 9 for the chest. Add the Crown Pavilion kill counts while the blitz is running, then the Cliffs ones, for 18 and the armor box.</p>

  <h3>Daily and repeatable</h3>
  <ul>
    <li><strong>Four Winds Zephyr</strong> (daily): complete three of the other dailies (Watchknight Wrecker, Faster than Four Winds, Blitz Breaker, Day Trader). It counts toward <strong>Four Winds Gale</strong>: five completions give a Blessing of the Four Winds.</li>
    <li>The dailies and repeatable achievements pay out <strong>Festival Tokens</strong> (20 each for Boss of Bosses, Master of Markets, Ace Racer and the daily races). These are the budget for the vendor-only sets.</li>
    <li><strong>One-time:</strong> Lessons from the Sky (Zephyr Sanctum Model), Balloon Tower Tourist (Hot Air Balloon Souvenir), Luminary of Kryta (Flames of Kryta) and Queen's Jubilee Completionist (Mini Watchknight).</li>
  </ul>
</section>

<section class="g-section">
  <h2>Minis, novelties and the rest</h2>
  <p>Most minis (Mini Prisca, Panda, Pack Bull and others) cost 800 Tokens, often with a Favor of the Festival; the Mini Panda and Mini Watchknight Mk II are 1,600. The kites cost 200 Bundles of Loot at the Treasure Hunt Reward Vendor, and the Mini Beach Gourdon is 1,000 Bundles.</p>
  <div data-guide-minis></div>
</section>

<section class="g-section">
  <h2>Caveats</h2>
  <ul>
    <li>2027's dates, set and new achievements are unknown. The structure above is the 2026 run.</li>
    <li>Festival Token income per hour is not published. Plan on buying the three Trader's sets with gold and spending tokens only on the vendor-only sets.</li>
    <li>Chance-based containers are shown as gambles; drop rates are not published.</li>
  </ul>
</section>
`,
};
