// Hand-written Dragon Bash guide. Facts checked against the GW2 API (achievements, items,
// Trading Post) and the wiki on 2026-12-11, using the 2026 run (Jun 2 - Jun 23, 2026) as the
// reference. Re-check after each year's update notes.
//
// Item ids: Jorbreaker 43320, Trader's Sacred Raven's Chest 109815, Trader's Sacred Crystal
// Chest 104836, Trader's Dragonrender Chest 102002, Dragon Coffer 43357,
// Dragon Bash Prize Coffer 98175.

export default {
  key: "dragon-bash",
  live: null,
  html: `
<div class="g-callout g-time">
  <div><strong>Dragon Bash 2027</strong> &middot; dates not announced yet</div>
  <div class="g-count">Expected early to mid June, about three weeks</div>
</div>

<section class="g-section">
  <h2>When it runs</h2>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Year</th><th>Dates</th></tr></thead>
    <tbody>
      <tr><td>2026</td><td>Jun 2 &rarr; Jun 23</td></tr>
      <tr><td>2025</td><td>Jun 17 &rarr; Jul 8</td></tr>
      <tr><td>2024</td><td>Jun 4 &rarr; Jun 25</td></tr>
      <tr><td>2023</td><td>Jun 6 &rarr; Jun 27</td></tr>
      <tr><td>2022</td><td>Jun 7 &rarr; Jun 28</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">The festival is in Hoelbrak, starts on a Tuesday and lasts three weeks, so there are 3 or 4 weekly windows (Monday 07:30 UTC reset). Check the update notes for the real dates.</p>
</section>

<section class="g-section">
  <h2>The short version</h2>
  <ol class="g-steps">
    <li><strong>Every week</strong>, earn 100 points on <em>(Weekly) Dragon Bash Festivities</em> for an <strong>Icebone Chest</strong> (the newest set, account-bound). 200 points also gives 1 Jorbreaker.</li>
    <li><strong>Once</strong>, finish 4 of the 9 <em>(Annual)</em> Dragon Bash Feats for another Icebone Chest, and 7 of 9 for the year's armor box (Bear-Blessed Visage in 2026).</li>
    <li><strong>Every day</strong>, do the <em>Dragon Basher</em> daily (three of the other dailies). Five of them give a <strong>Dragon Bash Victory Coffer</strong>: a Holographic weapon or 5 Jorbreakers. This repeats.</li>
    <li>The three Trader's sets (Sacred Raven's, Sacred Crystal, Dragonrender) are 1 per week at the vendor. They are tradable but <strong>expensive</strong>: roughly 60 to 75 gold each, because the vendor cost is 10 Jorbreakers and Jorbreakers sell for about 6 gold each. Compare before you buy.</li>
    <li><strong>Jorbreaker is tradable</strong> and sets the price of everything at the vendor. Every Dragon Coffer you open is a chance at more of them.</li>
  </ol>
</section>

<section class="g-section">
  <h2>Time gates</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Reward</th><th>Gate</th><th>Max in a 3-week run</th><th>Trading Post?</th></tr></thead>
    <tbody>
      <tr><td><strong>Icebone Chest</strong> (2026, 17 weapons)</td><td>Weekly achievement (100 pts) + annual tier 1</td><td><span class="g-chip warn">4&ndash;5 weapons</span> (3&ndash;4 weekly + 1 annual)</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Bear-Blessed Visage Box</strong> (armor)</td><td>(Annual) Dragon Bash Feats, tier 2 (7 of 9)</td><td>1</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Dragon Bash Victory Coffer</strong> (Holographic weapon or 5 Jorbreakers)</td><td>Party Commander: Dragon Basher daily, 5 times</td><td>About 4</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Trader's Sacred Raven's / Sacred Crystal / Dragonrender Chests</strong></td><td>Dragon Bash Merchant (Weekly): 1 of each per week</td><td>3&ndash;4 of each at the vendor</td><td><span class="g-chip good">Tradable: no weekly limit</span></td></tr>
      <tr><td><strong>Dragon Bash Weapon Chest weapons</strong> (16)</td><td>None</td><td>Unlimited</td><td>Vendor only (Sparking Stone)</td></tr>
      <tr><td><strong>Imbued Holographic weapons</strong> (16)</td><td>None, but you need the matching Holographic weapon first</td><td>Unlimited</td><td>Vendor only</td></tr>
      <tr><td><strong>Minis and armor</strong></td><td>None</td><td>Unlimited</td><td>Vendor only</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Dragonbone weapons (2022's set) drop from <em>Dragon Bash Prize Coffers</em> (chance, and tradable). The original Dragonbone Chest is discontinued.</p>
</section>

<section class="g-section">
  <h2>Vendor vs Trading Post</h2>
  <p>Prices are live (instant-buy), and <strong>Jorbreaker</strong> is priced at its Trading Post sell price.</p>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Route</th><th>Vendor cost</th><th>Trading Post</th><th>Verdict</th></tr></thead>
    <tbody>
      <tr><td><strong>Jorbreaker</strong> (1)</td><td>1,000 Pieces of Zhaitaffy</td><td><span data-price="43320"></span></td><td>Zhaitaffy is plentiful from piñatas and dailies, so gold is not the only way to get them.</td></tr>
      <tr><td><strong>Trader's Sacred Raven's Chest</strong> (17)</td><td><span data-cost="gold:5,jorb:10"></span> (1/week)</td><td><span data-price="109815"></span></td><td data-verdict="cost:gold:5,jorb:10|price:109815"></td></tr>
      <tr><td><strong>Trader's Sacred Crystal Chest</strong> (17)</td><td><span data-cost="gold:5,jorb:10"></span> (1/week)</td><td><span data-price="104836"></span></td><td data-verdict="cost:gold:5,jorb:10|price:104836"></td></tr>
      <tr><td><strong>Trader's Dragonrender Chest</strong> (16)</td><td><span data-cost="gold:5,jorb:10"></span> (1/week)</td><td><span data-price="102002"></span></td><td data-verdict="cost:gold:5,jorb:10|price:102002"></td></tr>
      <tr><td><strong>Dragon Bash Weapon Chest weapons</strong> (16)</td><td><span data-cost="gold:4,jorb:20"></span> each (4 gold + 20 Jorbreakers), <span data-cost="gold:4,jorb:20" data-times="16"></span> for the set</td><td>Account-bound</td><td>The costliest set, vendor only. Use Jorbreakers from coffers and chests rather than buying them.</td></tr>
      <tr><td><strong>Imbued Holographic weapons</strong> (16)</td><td><span data-cost="gold:2,jorb:3"></span> each (2 gold + 3 Jorbreakers), <span data-cost="gold:2,jorb:3" data-times="16"></span> for the set</td><td>Account-bound</td><td>Cheap upgrades, but you first need the Holographic weapon from a Victory Coffer.</td></tr>
      <tr><td><strong>Dragon Bash Prize Coffer</strong> (Dragonbone weapons, chance)</td><td>Drops during the festival</td><td><span data-price="98175"></span> each</td><td>A gamble across 17 weapons. Buy only if you are willing to open a lot of them.</td></tr>
      <tr><td><strong>Dragon Coffer</strong></td><td>Daily and achievement rewards (about 3 each)</td><td><span data-price="43357"></span></td><td>Chance at Jorbreakers and other loot.</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Set totals multiply today's price, so buying many of one item at once will push the price up; spread large purchases over days.</p>
</section>

<section class="g-section">
  <h2>Set by set</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Set</th><th>Weapons</th><th>How to get it now</th><th>Time gate</th></tr></thead>
    <tbody>
      <tr><td><strong>Icebone</strong> (2026)</td><td>17</td><td>Icebone Chest from the weekly and annual achievements</td><td><span class="g-chip bad">4&ndash;5 picks per festival</span></td></tr>
      <tr><td><strong>Sacred Raven's</strong> (2025)</td><td>17</td><td>Trader's chest from the vendor or Trading Post</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Sacred Crystal</strong> (2024)</td><td>17</td><td>Trader's chest</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Dragonrender</strong> (2023)</td><td>16</td><td>Trader's chest</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Dragonbone</strong> (2022)</td><td>17</td><td>Dragon Bash Prize Coffer (chance)</td><td>Chance-based</td></tr>
      <tr><td><strong>Dragon Bash Weapon Chest</strong> (2021)</td><td>16</td><td>Sparking Stone, 4 gold + 20 Jorbreakers each</td><td>Festival window only</td></tr>
      <tr><td><strong>Imbued Holographic</strong> (2020)</td><td>16</td><td>Dragon Bash Merchant (Weapons), 2 gold + 3 Jorbreakers each</td><td>Needs the Holographic weapon</td></tr>
      <tr><td><strong>Holographic</strong> (2019)</td><td>16</td><td>Dragon Bash Victory Coffer (choice), from Party Commander</td><td><span class="g-chip bad">Daily-gated</span></td></tr>
      <tr><td><strong>Maguuma weapons</strong></td><td>16</td><td>Black Lion Trading Co. and the Maguuma Weapon Collection</td><td>None</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Because the Imbued Holographic vendor sets need the Holographic weapon, plan your Victory Coffer picks to cover the weapon types you want imbued, or buy the imbued ones as you pick them up.</p>
</section>

<section class="g-section">
  <h2>Achievements to tackle</h2>
  <h3>Weekly: (Weekly) Dragon Bash Festivities</h3>
  <p>100 points = Icebone Chest; 200 points = 1 Jorbreaker. Resets Monday 07:30 UTC.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Activity</th><th>Points</th></tr></thead>
    <tbody>
      <tr><td>Hologram Stampede: complete the final round</td><td>10</td></tr>
      <tr><td>Dragon Arena (and Private): per champion phase</td><td>5 (the minion phase gives none)</td></tr>
      <tr><td>Time Trial: Dragon Bash Rally</td><td>5</td></tr>
      <tr><td>Dragon Bash Rally: reach the finish line</td><td>5 (re-entering the same event adds more)</td></tr>
      <tr><td>Moa Racing</td><td>5, only if you bet on the winner</td></tr>
      <tr><td>Piñata Bashing</td><td>None</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">The points are small, so a 100-point week takes many activities. Hologram Stampede (every 15 minutes) and the Time Trial are the quickest per minute.</p>

  <h3>Annual: (Annual) Dragon Bash Feats</h3>
  <p>Nine achievements, once per year. <strong>4 of 9</strong> gives an Icebone Chest, <strong>7 of 9</strong> gives the armor box.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Achievement</th><th>What it takes</th><th>Effort</th></tr></thead>
    <tbody>
      <tr><td>(Annual) Hologram Herder</td><td>Take part in 5 Hologram Stampedes</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Winner's Circle</td><td>Pick the winner in 5 moa races</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Piñata Pummeler</td><td>Silver medal in the Piñata Bashing adventure</td><td><span class="g-chip good">Easy</span></td></tr>
      <tr><td>(Annual) Masters of the Arena</td><td>Defeat all 6 holographic champions in the Dragon Arena</td><td><span class="g-chip warn">Moderate</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Going the Distance</td><td>Complete 15 laps in the mount race (event or adventure)</td><td><span class="g-chip warn">Moderate</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Color the Sky</td><td>Set off 100 fireworks in Hoelbrak</td><td><span class="g-chip warn">Costs fireworks</span></td></tr>
      <tr><td>(Annual) Paper Dragon</td><td>Break 150 piñatas in Hoelbrak</td><td><span class="g-chip warn">A grind</span>, but piñatas also give Zhaitaffy</td></tr>
      <tr><td>(Annual) So Lifelike</td><td>Defeat 300 holographic minions</td><td><span class="g-chip warn">A grind</span>, Stampede and Arena runs help</td></tr>
      <tr><td>(Annual) Zhaitasty</td><td>Consume 1,000 Pieces of Zhaitaffy</td><td><span class="g-chip bad">Longest</span>: the usual one to skip</td></tr>
    </tbody>
  </table></div>
  <p><strong>Suggested order:</strong> Hologram Herder, Winner's Circle, Piñata Pummeler and one more (Masters of the Arena or Going the Distance, both of which overlap the weekly) for 4 and the chest. Add So Lifelike, Paper Dragon and Color the Sky for 7 and the armor box. Skip Zhaitasty.</p>

  <h3>Daily and repeatable</h3>
  <ul>
    <li><strong>Dragon Basher</strong> (daily): complete three of the other dailies (Holo Wrangler, Aim for the Sky, Elder Taffy, Moa Master, Minion Masher). It gives 3 Dragon Coffers and counts toward <strong>Party Commander</strong>: five completions give a Dragon Bash Victory Coffer.</li>
    <li><strong>Arena Slayer</strong> (repeatable, 5 completions of the first 5 champions) and <strong>Stampede Survivor</strong> (round 3) each give 3 Dragon Coffers.</li>
    <li><strong>One-time:</strong> Saltspray Survived (Mini Mystical Blue Orb), The Dragon Bash Experience (a wings back item) and Burn Them All (30 Zhaitaffy).</li>
    <li><strong>Collections:</strong> the Maguuma Weapon Collection and the Goldclaw Holiday Collection: Smash the Dragon.</li>
  </ul>
</section>

<section class="g-section">
  <h2>Minis and the rest</h2>
  <p>Most minis (cats, dogs and the Dragon Gourdon) cost 10 Jorbreakers at the Prizes vendor, so at today's price each is about <span data-cost="jorb:10"></span>. The Mini Helmed Moa Racer costs 25. Mini Mystical Blue Orb is the Saltspray Survived reward, and the Holographic Dragon armor pieces are 10 Jorbreakers each.</p>
  <div data-guide-minis></div>
</section>

<section class="g-section">
  <h2>Caveats</h2>
  <ul>
    <li>2027's dates, set and new achievements are unknown. The structure above is the 2026 run.</li>
    <li>The Jorbreaker price moves, so re-check the vendor-versus-Trading-Post rows on the day you buy.</li>
    <li>Chance-based containers are shown as gambles; drop rates are not published.</li>
  </ul>
</section>
`,
};
