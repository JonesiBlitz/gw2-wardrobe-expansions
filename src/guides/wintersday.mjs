// Hand-written Wintersday guide. Facts verified against the GW2 API (achievements,
// items, Trading Post) and the wiki on 2026-12-11; re-check after each year's update.
//
// The HTML uses small placeholders that web/guides.js fills in at runtime:
//   data-price="ITEM_ID" [data-times="N"] [data-mode="buy|sell"]  Trading Post price (default: instant buy = lowest sell)
//   data-cost="sd:10,gold:5,flake:1000" [data-times="N"]           gold value, Snow Diamond/Snowflake at live TP prices
//   data-countdown="ISO"                                           live time left
//   data-weekly-plan="START_ISO|END_ISO"                           the weekly-reset windows inside the run
//   data-guide-sets / data-guide-minis                             auto tables built from data/festivals.json
//
// Item ids: Snow Diamond 86627, Snowflake 86601, Wintersday Gift 77604, Jolly Wintersday
// Gift 99293, Rimed Verdant Wintersday Gift 92586, Trader's Sugardrift/Plush/Sacred
// Solstice Chest 106864/106848/104132.

export default {
  key: "wintersday",
  live: {
    startAt: "2026-12-08T17:00:00Z",
    endAt: "2027-01-05T20:00:00Z", // Jan 5 noon Pacific, per the 2026-12-08 update notes
    label: "A Very Merry Wintersday 2026",
  },
  html: `
<div class="g-callout g-time">
  <div><strong>A Very Merry Wintersday 2026</strong> &middot; Dec 8, 2026 &rarr; Jan 5, 2027 at noon Pacific</div>
  <div class="g-count" data-countdown="2027-01-05T20:00:00Z"></div>
</div>

<section class="g-section">
  <h2>The short version</h2>
  <ol class="g-steps">
    <li><strong>Every week</strong>, earn 100 points on <em>(Weekly) Wintersday Festivities</em> &rarr; a <strong>Starry Solstice Chest</strong> (this year's set; account-bound, no other way to get it). 200 points also gives a Snow Diamond.</li>
    <li><strong>Once</strong>, finish 4 of the 8 <em>(Annual)</em> achievements for another Starry Solstice Chest, and 7 of 8 for the <strong>Snow Plains Coat</strong>. You can skip the worst one.</li>
    <li><strong>Don't forget the last short week.</strong> The Monday Jan 4 reset gives one more weekly chest, one more weekly achievement and one more weekly vendor purchase before the festival ends the next day.</li>
    <li>The 2023&ndash;2025 sets (Sacred Solstice, Plush, Sugardrift) are limited to <strong>1 chest per set per week at the vendor</strong>, but the chests are <strong>tradable</strong>, so the Trading Post removes the weekly limit for about the same gold. See the comparison below.</li>
    <li>Everything else is <strong>not time-gated at all</strong>, only gold, Snow Diamonds or Karma, and can be left to the final days. Do the weekly and annual things first.</li>
  </ol>
</section>

<section class="g-section">
  <h2>Weekly planner</h2>
  <p>The weekly reset is <strong>Monday 07:30 UTC</strong>. Times below are in your local time. The vendor limits and the weekly achievement both reset then.</p>
  <div data-weekly-plan="2026-12-08T17:00:00Z|2027-01-05T20:00:00Z"></div>
  <div class="g-checklist">
    <h3>Each week</h3>
    <ul>
      <li>Earn <strong>100 points</strong> on (Weekly) Wintersday Festivities, for a Starry Solstice Chest. Another 100 gives a Snow Diamond.</li>
      <li>At the <strong>Wintersday Trader (Weekly)</strong>: buy <strong>one each</strong> of Trader's Sugardrift, Plush and Sacred Solstice Chest (5 gold + 10 Snow Diamond each) if you want to use the vendor route.</li>
      <li>Open each chest and pick the weapon you don't have yet. Each chest is one weapon choice.</li>
    </ul>
  </div>
</section>

<section class="g-section">
  <h2>Time gates</h2>
  <p>What is actually limited, and whether the Trading Post can get around it.</p>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Reward</th><th>Gate</th><th>Max this festival</th><th>Trading Post?</th></tr></thead>
    <tbody>
      <tr><td><strong>Starry Solstice Chest</strong> (2026 set, 17 weapons)</td><td>Weekly achievement (100 pts) every week, plus the annual meta tier 1</td><td><span class="g-chip warn">6 weapons</span> (5 weekly + 1 annual)</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Snow Plains Coat</strong></td><td>(Annual) Wintersday Traditions, tier 2 (7 of 8 annual achievements)</td><td>1</td><td><span class="g-chip bad">Meta reward only</span></td></tr>
      <tr><td><strong>Trader's Sugardrift / Plush / Sacred Solstice Chests</strong></td><td>Wintersday Trader (Weekly): 1 of each per week</td><td><span class="g-chip warn">5 of each</span> at the vendor</td><td><span class="g-chip good">Tradable: no weekly limit</span></td></tr>
      <tr><td><strong>Extravagant Wintersday Gift</strong> (Wrapped set, choice)</td><td>"A Season of Merriment": the Wintersday Cheer daily, 5 times per gift (repeatable)</td><td>About one gift per 5 daily completions</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Jolly Wintersday Gift</strong> (Snowdrift set, chance)</td><td>"Sharing the Wintersday Cheer" daily: 3 gifts a day</td><td>3 per day</td><td><span class="g-chip good">Tradable</span></td></tr>
      <tr><td><strong>Rimed Verdant Wintersday Gift</strong> (choice)</td><td>"Mercy of the Toymaker" (open 1,000 presents), or a rare gift drop</td><td>Not limited</td><td><span class="g-chip good">Tradable</span></td></tr>
      <tr><td><strong>Sparkling Wrapped, 2021 chest weapons, Toy weapons, armor, backpacks, minis</strong></td><td>None, only the festival window</td><td>Unlimited</td><td>Account-bound; buy with Snow Diamonds, gold or Karma</td></tr>
    </tbody>
  </table></div>
</section>

<section class="g-section">
  <h2>Vendor vs Trading Post</h2>
  <p>Prices are live (instant-buy). Snow Diamond is a tradable crafting material, so its price sets the real cost of every vendor route.</p>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Route</th><th>Vendor cost</th><th>Trading Post</th><th>Verdict</th></tr></thead>
    <tbody>
      <tr><td><strong>Snow Diamond</strong> (1)</td><td>1,000 Snowflakes = <span data-cost="flake:1000"></span></td><td><span data-price="86627"></span></td><td>About the same: the Snowflake exchange rarely beats the Trading Post.</td></tr>
      <tr><td><strong>Trader's Sugardrift Chest</strong></td><td><span data-cost="gold:5,sd:10"></span> (1/week)</td><td><span data-price="106864"></span></td><td data-verdict="cost:gold:5,sd:10|price:106864"></td></tr>
      <tr><td><strong>Trader's Plush Chest</strong></td><td><span data-cost="gold:5,sd:10"></span> (1/week)</td><td><span data-price="106848"></span></td><td data-verdict="cost:gold:5,sd:10|price:106848"></td></tr>
      <tr><td><strong>Trader's Sacred Solstice Chest</strong></td><td><span data-cost="gold:5,sd:10"></span> (1/week)</td><td><span data-price="104132"></span></td><td data-verdict="cost:gold:5,sd:10|price:104132"></td></tr>
      <tr><td><strong>Sparkling Wrapped weapon</strong> (16)</td><td><span data-cost="gold:2,sd:4"></span> each, <span data-cost="gold:2,sd:4" data-times="16"></span> for the set</td><td>Account-bound</td><td>Vendor only. No weekly limit.</td></tr>
      <tr><td><strong>2021 Wintersday Weapon Chest weapon</strong> (13)</td><td><span data-cost="gold:4,sd:10"></span> each, <span data-cost="gold:4,sd:10" data-times="13"></span> for the set</td><td>Account-bound</td><td>Vendor only (Sparking Stone). No weekly limit.</td></tr>
      <tr><td><strong>Rimed Verdant Wintersday Gift</strong> (16 weapons)</td><td>Achievement or drop</td><td><span data-price="92586"></span> each, <span data-price="92586" data-times="16"></span> for all 16</td><td><span class="g-chip good">Cheap</span>: buy the gifts, pick one weapon from each. Skip the 1,000-present grind.</td></tr>
      <tr><td><strong>Snowdrift weapons</strong> (17, bought directly)</td><td>Jolly Wintersday Gift (chance), 3 a day free</td><td>Weapons are tradable: <span data-price-sum="snowdrift"></span> for the full set</td><td>Buying the weapons is guaranteed; gifts (<span data-price="99293"></span> each) are a gamble. Use the free daily gifts, then buy what is missing.</td></tr>
      <tr><td><strong>Candy Cane weapons</strong> (16, bought directly)</td><td>Wintersday Gift (chance)</td><td>Weapons are tradable: <span data-price-sum="candycane"></span> for the full set</td><td><span class="g-chip good">Nearly free</span>: buy the weapons, don't gamble on gifts.</td></tr>
      <tr><td><strong>Wintergreen weapons</strong> (16 of 17, bought directly)</td><td>Wintersday Chest (chance), Secret Lair of the Snowmen</td><td>Tradable: <span data-price-sum="wintergreen"></span> for the 16</td><td>The 17th, the <strong>Custom Candy Cane Hammer</strong>, is chest-only. See the note below.</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Cost figures use the lowest current sell price (instant buy) and refresh when you open this page. Buying with a buy order is usually a little cheaper. Set totals multiply today's price, so buying many of one item at once will push the price up; spread large purchases over days.</p>
</section>

<section class="g-section">
  <h2>Set by set</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Set</th><th>Weapons</th><th>How to get it now</th><th>Time gate</th><th>Cost to finish</th></tr></thead>
    <tbody>
      <tr><td><strong>Starry Solstice</strong> (2026)</td><td>17</td><td>Starry Solstice Chest from the weekly and annual achievements</td><td><span class="g-chip bad">Yes: 6 picks max</span></td><td>Free, but only 6 weapons this year. The rest next year via the vendor, if it follows the pattern.</td></tr>
      <tr><td><strong>Sugardrift</strong> (2025)</td><td>17</td><td>Trader's Sugardrift Chest: vendor, or Trading Post</td><td>1/week at the vendor</td><td><span data-price="106864" data-times="17"></span> on the Trading Post</td></tr>
      <tr><td><strong>Plush</strong> (2024)</td><td>17</td><td>Trader's Plush Chest</td><td>1/week at the vendor</td><td><span data-price="106848" data-times="17"></span> on the Trading Post</td></tr>
      <tr><td><strong>Sacred Solstice</strong> (2023)</td><td>17</td><td>Trader's Sacred Solstice Chest</td><td>1/week at the vendor</td><td><span data-price="104132" data-times="17"></span> on the Trading Post</td></tr>
      <tr><td><strong>Snowdrift</strong> (2022)</td><td>17</td><td>Weapons on the Trading Post, or Jolly Wintersday Gifts (chance) from the daily</td><td>None</td><td><span data-price-sum="snowdrift"></span> to buy outright</td></tr>
      <tr><td><strong>Wintersday Weapon Chest</strong> (2021)</td><td>13</td><td>Sparking Stone, 10 Snow Diamond + 4 gold each</td><td>Festival window only</td><td><span data-cost="gold:4,sd:10" data-times="13"></span></td></tr>
      <tr><td><strong>Sparkling Wrapped</strong> (2020)</td><td>16</td><td>Charity Corps Seraph (Wintersday Rewards), 4 Snow Diamond + 2 gold each</td><td>Festival window only</td><td><span data-cost="gold:2,sd:4" data-times="16"></span></td></tr>
      <tr><td><strong>Rimed Verdant</strong> (2019)</td><td>16</td><td>Rimed Verdant Wintersday Gift (choice): Trading Post, or the "Mercy of the Toymaker" achievement</td><td>None</td><td><span data-price="92586" data-times="16"></span> on the Trading Post</td></tr>
      <tr><td><strong>Wintergreen</strong> (2018)</td><td>17</td><td>16 weapons on the Trading Post; the Custom Candy Cane Hammer only from the Wintersday Chest</td><td>Hammer: festival window, chance-based</td><td><span data-price-sum="wintergreen"></span> for the 16, plus chest runs for the hammer</td></tr>
      <tr><td><strong>Candy Cane</strong> (2018)</td><td>16</td><td>Weapons on the Trading Post</td><td>None</td><td><span data-price-sum="candycane"></span> to buy outright</td></tr>
      <tr><td><strong>Wrapped</strong> (2017)</td><td>16</td><td>Extravagant Wintersday Gift (choice) from "A Season of Merriment"</td><td><span class="g-chip bad">Daily-gated, account-bound</span></td><td>Time only</td></tr>
      <tr><td><strong>Toy weapons</strong> (2012)</td><td>8</td><td>Charity Corps Seraph (Wintersday Skins), 504 Karma each</td><td>Festival window only</td><td>Karma</td></tr>
    </tbody>
  </table></div>
  <div class="g-callout g-warn">
    <strong>Wintergreen Custom Candy Cane Hammer:</strong> the other 16 Wintergreen weapons are on the Trading Post, but this hammer is only available from the Wintersday Chest in the Secret Lair of the Snowmen. Its Trading Post listing is not a real way to get the skin, so ignore it. Plan on repeat Snowmen's Lair runs (it counts toward the weekly points, too) until it drops.
  </div>
  <p class="g-fine">The five Black Lion weapon sets tied to Wintersday (Wintersday, Frostforged, Glacial, Orchestral and Winter's) are sold year-round through the Black Lion Weapons Specialist and Black Lion Chests, so they have no festival time gate.</p>
</section>

<section class="g-section">
  <h2>Achievements to tackle</h2>
  <h3>Weekly: (Weekly) Wintersday Festivities</h3>
  <p>100 points = Starry Solstice Chest; 200 points = Snow Diamond. Resets Monday 07:30 UTC. Points are awarded when you finish:</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Activity</th><th>Points</th></tr></thead>
    <tbody>
      <tr><td>Tixx's Infinirarium</td><td>20</td></tr>
      <tr><td>Secret Lair of the Snowmen</td><td>20</td></tr>
      <tr><td>Toypocalypse (final round)</td><td>15</td></tr>
      <tr><td>Winter Wonderland (any path)</td><td>10</td></tr>
      <tr><td>Bell Choir Ensemble</td><td>3 per song</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Snowball Mayhem, the mount race, donating to Ho-Ho-Tron and the gift-wrapping donation drive do <em>not</em> count. A quick 100-point week: Infinirarium (20) + Secret Lair (20) + Toypocalypse (15) + three Winter Wonderland runs (30) + five Bell Choir songs (15).</p>

  <h3>Annual: (Annual) Wintersday Traditions</h3>
  <p>Eight achievements, once per year. <strong>4 of 8</strong> gives a Starry Solstice Chest, <strong>7 of 8</strong> gives the Snow Plains Coat. Each also gives Personalized Wintersday Gifts.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Achievement</th><th>What it takes</th><th>Effort</th></tr></thead>
    <tbody>
      <tr><td>(Annual) Festival Automaton</td><td>Defeat Toxx in Tixx's Infinirarium</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Age of Toypocalypse</td><td>Survive Toypocalypse with at least one gift dolyak alive, 3 times</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Leaping Above the Snow</td><td>Complete the Winter Wonderland jumping puzzle 5 times</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Frozen Footrace</td><td>The Divinity's Reach race in under 5 minutes, without a mount</td><td><span class="g-chip warn">Moderate</span></td></tr>
      <tr><td>(Annual) Snow Drifter</td><td>The same race in under 3 minutes</td><td><span class="g-chip warn">Moderate</span></td></tr>
      <tr><td>(Annual) Season's Generosity</td><td>Donate gold to Ho-Ho-Tron (3 tiers)</td><td><span class="g-chip warn">Costs gold</span></td></tr>
      <tr><td>(Annual) Some Disassembly Required</td><td>Defeat 500 misbehaving toys (in the workshop or around Tyria)</td><td><span class="g-chip warn">A grind</span>; Infinirarium runs help</td></tr>
      <tr><td>(Annual) Holiday Musical</td><td>1,000 correct notes in Bell Choir Ensemble</td><td><span class="g-chip bad">Longest</span>: the usual one to skip</td></tr>
    </tbody>
  </table></div>
  <p><strong>Suggested order:</strong> Festival Automaton, Age of Toypocalypse and Leaping Above the Snow first (they overlap with the weekly points), then a race achievement. That is 4 and the chest. Then Season's Generosity, Some Disassembly Required and the second race for 7 and the Coat. Skip Holiday Musical.</p>

  <h3>Daily and repeatable</h3>
  <ul>
    <li><strong>Wintersday Cheer</strong> (daily, 3 progress) feeds <strong>A Season of Merriment</strong>: every 5 completions gives an Extravagant Wintersday Gift, a pick from the Wrapped set. It is repeatable.</li>
    <li><strong>Sharing the Wintersday Cheer</strong> (daily, 3 tiers) gives <strong>3 Jolly Wintersday Gifts</strong> a day, which are Snowdrift weapon chances.</li>
    <li><strong>Mercy of the Toymaker</strong>: open 1,000 Wintersday presents for a Rimed Verdant Wintersday Gift.</li>
    <li><strong>Collections:</strong> Rimed Verdant Weapons (16 skins) and the Wintersday Toy Weapons Collection (8 Toy weapons at 504 Karma each) are easy to finish. <strong>Toy Tonic Tippler</strong> covers the endless toy tonics.</li>
  </ul>
</section>

<section class="g-section">
  <h2>Armor, backpacks and minis</h2>
  <p>These are all sold at the <strong>Charity Corps Seraph (Wintersday Rewards)</strong> in the Crown Pavilion and have no weekly limit.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Item</th><th>Cost</th></tr></thead>
    <tbody>
      <tr><td>Plush Toxx Backpack, Plush Jorms Backpack</td><td>14,000 Karma + 5 Snow Diamond each</td></tr>
      <tr><td>Winter Mittens, Winter Fur Shoulders, Wintersday Snow Boot, Festive Winter Hood and Festive Sweater boxes</td><td>14,000 Karma + 15 Snow Diamond each</td></tr>
      <tr><td>Winter Snow Goggles (last year's meta reward)</td><td>Now at the festival rewards vendors</td></tr>
      <tr><td>Snow Plains Coat (this year)</td><td>(Annual) Wintersday Traditions, tier 2 only</td></tr>
    </tbody>
  </table></div>
  <p>Minis: most are 21,000 Karma + 10 to 20 Snow Diamond. Some are also tradable, so check the live price column.</p>
  <div data-guide-minis></div>
</section>

<section class="g-section">
  <h2>Caveats</h2>
  <ul>
    <li>This guide is built from the wiki, the achievements API and live Trading Post prices. The wiki lags a new release, so a brand-new set (like this year's Starry Solstice) may be missing some detail for a few days.</li>
    <li>Whether the Starry Solstice set later becomes a weekly Trader's chest is an expectation from the previous years' pattern, not something announced.</li>
    <li>Chance-based containers are shown as gambles, since drop rates are not published.</li>
  </ul>
</section>
`,
};
