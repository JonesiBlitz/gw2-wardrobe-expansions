// Hand-written Super Adventure Box guide. Facts checked against the GW2 API (achievements,
// items, Trading Post) and the wiki on 2026-12-11, using the 2026 run (Apr 14 - May 5, 2026)
// as the reference. Re-check after each year's update notes.
//
// Item ids: Trader's Generation One Chest 99575, Trader's Golem-Buster Weapons Locker 104633,
// Super Rainbow Cloud Weapons Locker 108959, Super Loot Bag 97982.

export default {
  key: "super-adventure-box",
  live: null,
  html: `
<div class="g-callout g-time">
  <div><strong>Super Adventure Festival 2027</strong> &middot; dates not announced yet</div>
  <div class="g-count">Expected mid April, about three weeks</div>
</div>

<section class="g-section">
  <h2>When it runs</h2>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Year</th><th>Dates</th></tr></thead>
    <tbody>
      <tr><td>2026</td><td>Apr 14 &rarr; May 5</td></tr>
      <tr><td>2025</td><td>Apr 15 &rarr; May 6</td></tr>
      <tr><td>2024</td><td>Apr 16 &rarr; May 7</td></tr>
      <tr><td>2023</td><td>Mar 28 &rarr; Apr 18</td></tr>
      <tr><td>2022</td><td>Mar 29 &rarr; Apr 19</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">The festival starts on a Tuesday and lasts three weeks, so there are 3 or 4 weekly windows (Monday 07:30 UTC reset). Check the update notes for the real dates.</p>
</section>

<section class="g-section">
  <h2>The short version</h2>
  <ol class="g-steps">
    <li><strong>Every week</strong>, do the <em>(Weekly) Super Replay</em>: finish 4 unique zones without Exploration Mode for a <strong>Forged-Light Chest</strong> (the newest set, account-bound). Finishing 7 zones also gives 4 Boxes of Super Adventure Box Goods.</li>
    <li><strong>Once</strong>, finish 4 of the 9 <em>(Annual)</em> achievements for another Forged-Light Chest, and 6 of 9 for the year's armor box (Powered Vest).</li>
    <li><strong>Every day</strong>, open the <strong>Glorious Chests</strong> at the end of each zone: they give Bauble Bubbles, the festival's real time gate (see below).</li>
    <li>The three newest Trader's sets (Super Rainbow Cloud, Golem-Buster, Generation One) are <strong>1 per week at the vendor</strong> but <strong>tradable and cheap</strong>, so buy them on the Trading Post and save your Bauble Bubbles.</li>
    <li>Spend Bauble Bubbles on what the Trading Post can't give you: the Weaponsmith sets, the Retro-Forged weapons and the minis.</li>
  </ol>
</section>

<section class="g-section">
  <h2>The real time gate: Bauble Bubbles</h2>
  <p>Almost every vendor item costs <strong>Bauble Bubbles</strong>, and they are account-bound and untradable. You earn them from:</p>
  <ul>
    <li><strong>Glorious Chests</strong> at the end of each level: 2 Bubbles per zone, <em>once per account per day per zone</em> (4 in World 2 Tribulation Mode, 2 in World 1). This is the main income.</li>
    <li>The annual achievements: 1 to 3 Bubbles each (18 in total for the nine).</li>
    <li>Ooze Herding (8), and 250 loose Baubles exchange for 1 Bubble at Moto or the Trader.</li>
  </ul>
  <p>So the question for each set is whether you can buy it with gold instead. Only the three Weekly Trader chests can; everything else needs Bubbles. Prioritise early days for the Glorious Chests, since a missed day cannot be made up.</p>
</section>

<section class="g-section">
  <h2>Time gates</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Reward</th><th>Gate</th><th>Max in a 3-week run</th><th>Trading Post?</th></tr></thead>
    <tbody>
      <tr><td><strong>Forged-Light Chest</strong> (2026, 17 weapons)</td><td>Weekly achievement (4 zones) + annual tier 1</td><td><span class="g-chip warn">4&ndash;5 weapons</span> (3&ndash;4 weekly + 1 annual)</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Powered Vest Box</strong> (armor)</td><td>(Annual) Nostalgia, tier 2 (6 of 9)</td><td>1</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Super Adventure Weapon Box</strong></td><td>Course Load: complete the Course Work daily 8 times</td><td>About 2 (a daily each, over three weeks)</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Super Rainbow Cloud / Golem-Buster / Generation One</strong></td><td>Weekly Trader: 1 of each per week</td><td>3&ndash;4 of each at the vendor</td><td><span class="g-chip good">Tradable: no weekly limit</span></td></tr>
      <tr><td><strong>Bauble Bubbles</strong></td><td>Glorious Chest once per zone per day</td><td>Depends on how many zones you run daily</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Retro-Forged, Crimson Vanquisher, Glitched Adventure, Super Adventure, Kaiser Snake weapons, minis</strong></td><td>Bubbles and gold, no other gate</td><td>Limited by Bubbles</td><td>Vendor only</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Hardlight weapons (a 2022 set, spear added 2026) drop from <em>Super Loot Bags</em> (chance), and the old Hardlight Coin is discontinued.</p>
</section>

<section class="g-section">
  <h2>Vendor vs Trading Post</h2>
  <p>Prices are live (instant-buy).</p>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Route</th><th>Vendor cost</th><th>Trading Post</th><th>Verdict</th></tr></thead>
    <tbody>
      <tr><td><strong>Super Rainbow Cloud Weapons Locker</strong> (17)</td><td><span data-cost="gold:8"></span> + 16 Bauble Bubbles (1/week)</td><td><span data-price="108959"></span></td><td><span class="g-chip good">Buy on the Trading Post</span>. All 17 for <span data-price="108959" data-times="17"></span>.</td></tr>
      <tr><td><strong>Trader's Golem-Buster Weapons Locker</strong> (16)</td><td><span data-cost="gold:8"></span> + 16 Bauble Bubbles (1/week)</td><td><span data-price="104633"></span></td><td><span class="g-chip good">Buy on the Trading Post</span>. All 16 for <span data-price="104633" data-times="16"></span>.</td></tr>
      <tr><td><strong>Trader's Generation One Chest</strong> (16)</td><td><span data-cost="gold:8"></span> + 16 Bauble Bubbles (1/week)</td><td><span data-price="99575"></span></td><td><span class="g-chip good">Buy on the Trading Post</span>. All 16 for <span data-price="99575" data-times="16"></span>.</td></tr>
      <tr><td><strong>Super Loot Bag</strong> (Hardlight weapons, chance)</td><td>Drops in Super Adventure Box</td><td><span data-price="97982"></span> each</td><td>A gamble. Open the free ones you earn first.</td></tr>
      <tr><td><strong>Retro-Forged weapons</strong> (16)</td><td><span data-cost="gold:4"></span> + 30 Bubbles each at Sparking Stone, <span data-cost="gold:4" data-times="16"></span> + 480 Bubbles for the set</td><td>Account-bound</td><td>Vendor only, no weekly limit.</td></tr>
      <tr><td><strong>Crimson Vanquisher weapons</strong> (16)</td><td><span data-cost="gold:2"></span> + 16 Bubbles each at the Weaponsmith, <span data-cost="gold:2" data-times="16"></span> + 256 Bubbles for the set</td><td>Account-bound</td><td>Vendor only.</td></tr>
      <tr><td><strong>The Super Adventure weapons</strong> (16)</td><td><span data-cost="gold:1"></span> + 35 Bubbles each at the Weaponsmith, 560 Bubbles for the set</td><td>Account-bound</td><td>The Bubble-hungry set. The Course Load weapon boxes can shorten it.</td></tr>
      <tr><td><strong>Glitched Adventure weapons</strong> (16)</td><td>Glitched Weapon Box: <span data-cost="gold:10"></span> + 257 Bubbles, or the Mercy of the Super Adventure achievement (open 32 Glitched Chests)</td><td>Account-bound</td><td>Open Glitched Chests as you meet them: the achievement saves the 257 Bubbles.</td></tr>
    </tbody>
  </table></div>
</section>

<section class="g-section">
  <h2>Set by set</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Set</th><th>Weapons</th><th>How to get it now</th><th>Time gate</th></tr></thead>
    <tbody>
      <tr><td><strong>Forged-Light</strong> (2026)</td><td>17</td><td>Forged-Light Chest from the weekly and annual achievements</td><td><span class="g-chip bad">4&ndash;5 picks per festival</span></td></tr>
      <tr><td><strong>Super Rainbow Cloud</strong> (2025)</td><td>17</td><td>Weekly Trader locker, or Trading Post</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Golem-Buster</strong> (2024)</td><td>16</td><td>Weekly Trader locker, or Trading Post</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Generation One</strong> (2023)</td><td>16</td><td>Weekly Trader chest, or Trading Post</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Hardlight</strong> (2022)</td><td>17</td><td>Super Loot Bag (chance)</td><td>Chance-based</td></tr>
      <tr><td><strong>Retro-Forged</strong> (2022 on)</td><td>16</td><td>Sparking Stone, 30 Bubbles + 4 gold each</td><td>Bubbles, festival window only</td></tr>
      <tr><td><strong>Crimson Vanquisher</strong> (2021)</td><td>16</td><td>Weaponsmith, 16 Bubbles + 2 gold each</td><td>Bubbles, festival window only</td></tr>
      <tr><td><strong>Glitched Adventure</strong> (2020)</td><td>16</td><td>Glitched Weapon Box, or Mercy of the Super Adventure</td><td>Bubbles, festival window only</td></tr>
      <tr><td><strong>Crimson Assassin</strong> (2017)</td><td>16</td><td>Weaponsmith for Crimson Assassin Tokens (8, 12 or 16 each); tokens come from Boxes of Super Adventure Box Goods and Super Adventure Weapon Boxes</td><td>Tokens, festival window only</td></tr>
      <tr><td><strong>Kaiser Snake</strong> (2016)</td><td>16</td><td>The Trader's Moto's Unstable Bauble Infusion: 64 gold + 32 Globs of Ectoplasm + 32 Bubbles</td><td>Festival window only</td></tr>
      <tr><td><strong>The Super Adventure</strong></td><td>16</td><td>Weaponsmith (35 Bubbles + 1 gold each), or Super Adventure Weapon Boxes</td><td>Bubbles, festival window only</td></tr>
      <tr><td><strong>Inquest Mark II</strong></td><td>16</td><td>Black Lion Trading Co.</td><td>None</td></tr>
    </tbody>
  </table></div>
</section>

<section class="g-section">
  <h2>Achievements to tackle</h2>
  <h3>Weekly: (Weekly) Super Replay</h3>
  <p>4 unique zones = Forged-Light Chest; 7 zones = 4 Boxes of Super Adventure Box Goods. Exploration Mode does not count. The seven zones are World 1 zones 1 to 3, World 2 zones 1 to 3, and one World 3 Test Zone. Resets Monday 07:30 UTC.</p>

  <h3>Annual: (Annual) Super Adventure Box Nostalgia</h3>
  <p>Nine achievements, once per year. <strong>4 of 9</strong> gives a Forged-Light Chest, <strong>6 of 9</strong> gives the Powered Vest Box.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Achievement</th><th>What it takes</th><th>Effort</th></tr></thead>
    <tbody>
      <tr><td>(Annual) Zone Runner</td><td>Complete 16 zones (any zone, any mode)</td><td><span class="g-chip warn">A grind</span>, but every other run counts toward it</td></tr>
      <tr><td>(Annual) World 1 / World 2 Warm-Up</td><td>Play the three zones in Exploration Mode</td><td><span class="g-chip good">Easy</span></td></tr>
      <tr><td>(Annual) World 3 Testing</td><td>Complete World 3 Test Zones 1 and 2</td><td><span class="g-chip good">Easy</span></td></tr>
      <tr><td>(Annual) Flight of the Bumble Pugs</td><td>The lobby race or adventure in under 5 minutes</td><td><span class="g-chip warn">Moderate</span></td></tr>
      <tr><td>(Annual) World 1 / World 2 Classic</td><td>The three zones without Exploration Mode (the weekly points overlap)</td><td><span class="g-chip warn">Moderate</span></td></tr>
      <tr><td>(Annual) World 1 / World 2 Challenge</td><td>The three zones in Tribulation Mode</td><td><span class="g-chip bad">Hardest</span></td></tr>
    </tbody>
  </table></div>
  <p><strong>Suggested order:</strong> the two Warm-Ups and World 3 Testing are quick, and Zone Runner fills up on its own as you run zones for the weekly and the Glorious Chests. That covers the 4 for the chest. Add the two Classics (shared with the weekly) and the race for 6 and the armor box. Skip Tribulation unless you enjoy it.</p>

  <h3>Daily and repeatable</h3>
  <ul>
    <li><strong>Course Work</strong> (daily): complete three of the other dailies (each gives 16 Baubles). It gives a Box of Super Adventure Box Goods and counts toward <strong>Course Load</strong>: eight completions give a Super Adventure Weapon Box.</li>
    <li><strong>Mercy of the Super Adventure:</strong> open 32 Glitched Chests across the festival for a Glitched Weapon Box.</li>
    <li><strong>One-time:</strong> Unintended Coursework (destroy all glitches), Ooze Herding (8 Bubbles) and Super Ooze Baker (Mini Super Yellow Ooze).</li>
    <li><strong>Collections:</strong> The Super Adventure, The Crimson Assassin, The Kaiser Snake, The Glitched Adventure, The King Toad, The Storm Wizard and the Inquest Mark II Weapon Collection.</li>
  </ul>
</section>

<section class="g-section">
  <h2>Minis, novelties and the rest</h2>
  <p>The Trader sells the minis for 50 silver + 25 Bubbles each (Moto 20), the Mini Super Adventure Gourdon for 5 gold + 25 Bubbles, and the four Boom Box novelties for 35 Bubbles each. The Weekly Trader also sells weekly-limited extras (Amalgamated Gemstones, Mystic Coins and Draconic Lodestones) for Bubbles, which are worth a look if you have spare.</p>
  <div data-guide-minis></div>
</section>

<section class="g-section">
  <h2>Caveats</h2>
  <ul>
    <li>2027's dates, set and new achievements are unknown; the structure above is the 2026 run, which has been stable for years.</li>
    <li>Bauble Bubbles are the binding constraint on the vendor sets, so rough totals matter: all the Bubble-only sets together cost well over a thousand Bubbles.</li>
    <li>Chance-based containers are shown as gambles; drop rates are not published.</li>
  </ul>
</section>
`,
};
