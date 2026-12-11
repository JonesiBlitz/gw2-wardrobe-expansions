// Hand-written Halloween (Shadow of the Mad King) guide. Facts checked against the GW2 API
// (achievements, items, Trading Post) and the wiki on 2026-12-11, using the 2026 run
// (Oct 13 - Nov 3, 2026) as the reference. Re-check after each year's update notes.
//
// Item ids: Candy Corn Cob 47909, Trader's Unchained Chest 110259, Trader's Candy Core Chest
// 105376, Trader's Grim Machine Chest 103702, Royal Flame Weapon Coffer 92128,
// Halloween Prize Bag 99106, Trick-or-Treat Bag 36038.

export default {
  key: "halloween",
  live: null,
  html: `
<div class="g-callout g-time">
  <div><strong>Halloween 2027</strong> &middot; dates not announced yet</div>
  <div class="g-count">Expected mid October to early November</div>
</div>

<section class="g-section">
  <h2>When it runs</h2>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Year</th><th>Dates</th></tr></thead>
    <tbody>
      <tr><td>2026</td><td>Oct 13 &rarr; Nov 3</td></tr>
      <tr><td>2025</td><td>Oct 7 &rarr; Nov 4</td></tr>
      <tr><td>2024</td><td>Oct 15 &rarr; Nov 5</td></tr>
      <tr><td>2023</td><td>Oct 17 &rarr; Nov 7</td></tr>
      <tr><td>2022</td><td>Oct 18 &rarr; Nov 8</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Shadow of the Mad King starts on a Tuesday and lasts three weeks (four in 2025), so there are 3 to 5 weekly windows (Monday 07:30 UTC reset). Check the update notes for the real dates.</p>
</section>

<section class="g-section">
  <h2>The short version</h2>
  <ol class="g-steps">
    <li><strong>Every week</strong>, earn 100 points on <em>(Weekly) Halloween Festivities</em> for a <strong>Fog Machine Chest</strong> (the newest set, 17 weapons; account-bound). 200 points also gives a Candy Corn Cob.</li>
    <li><strong>Once</strong>, finish 5 of the 10 <em>(Annual)</em> Halloween Rituals for another Fog Machine Chest, and 9 of 10 for the <strong>Primeval King's Wrappings</strong> (an armor choice).</li>
    <li><strong>Every day</strong>, do the <em>Halloween Fright</em> daily (three of the other dailies). Five of them give a <strong>Mad King's Gift</strong>: a pick from the Haunted weapons. This repeats.</li>
    <li>The three Trader's sets (Unchained, Candy Core, Grim Machine) are 1 per week at the vendor for 5 gold + 10 <strong>Candy Corn Cobs</strong>, and the chests are <strong>tradable</strong>. Cobs are tradable too, so compare the two routes below.</li>
    <li>The Royal Flame, Chained and Demon-Haunted sets have no weekly limit at all, so leave them for the end.</li>
  </ol>
</section>

<section class="g-section">
  <h2>Time gates</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Reward</th><th>Gate</th><th>Max in a 3-week run</th><th>Trading Post?</th></tr></thead>
    <tbody>
      <tr><td><strong>Fog Machine Chest</strong> (2026, 17 weapons)</td><td>Weekly achievement (100 pts) + annual tier 1</td><td><span class="g-chip warn">4&ndash;5 weapons</span> (3&ndash;4 weekly + 1 annual)</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Primeval King's Wrappings</strong> (armor)</td><td>(Annual) Halloween Rituals, tier 2 (9 of 10)</td><td>1</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Mad King's Gift</strong> (Haunted weapons)</td><td>Eve of the Mad King: the Halloween Fright daily, 5 times</td><td>About 4</td><td><span class="g-chip bad">Account-bound</span></td></tr>
      <tr><td><strong>Trader's Unchained / Candy Core / Grim Machine Chests</strong></td><td>Candy Corn Vendor (Weekly): 1 of each per week</td><td>3&ndash;5 of each at the vendor</td><td><span class="g-chip good">Tradable: no weekly limit</span></td></tr>
      <tr><td><strong>Royal Flame Weapon Coffer</strong> (16)</td><td>Chance from Trick-or-Treat Bags, or the Mercy of the Mad King achievement (open 1,000 bags)</td><td>Unlimited</td><td><span class="g-chip good">Tradable</span></td></tr>
      <tr><td><strong>Demon-Haunted weapons</strong> (16)</td><td>None</td><td>Unlimited</td><td>Vendor only (Lunatic Weaponsmith Markham)</td></tr>
      <tr><td><strong>Courtly Weapon Chest weapons</strong> (12)</td><td>None</td><td>Unlimited</td><td>Vendor only (Sparking Stone)</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Chained weapons (2022's set) drop from <em>Halloween Prize Bags</em> (chance, and tradable). The original Chained Chest is discontinued.</p>
</section>

<section class="g-section">
  <h2>Vendor vs Trading Post</h2>
  <p>Prices are live (instant-buy), and <strong>Candy Corn Cob</strong> is priced at its Trading Post sell price.</p>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Route</th><th>Vendor cost</th><th>Trading Post</th><th>Verdict</th></tr></thead>
    <tbody>
      <tr><td><strong>Candy Corn Cob</strong> (1)</td><td>Weekly reward, achievements, vendors</td><td><span data-price="47909"></span></td><td>The currency behind every vendor set.</td></tr>
      <tr><td><strong>Trader's Unchained Chest</strong> (17)</td><td><span data-cost="gold:5,cob:10"></span> (1/week)</td><td><span data-price="110259"></span></td><td data-verdict="cost:gold:5,cob:10|price:110259"></td></tr>
      <tr><td><strong>Trader's Candy Core Chest</strong> (17)</td><td><span data-cost="gold:5,cob:10"></span> (1/week)</td><td><span data-price="105376"></span></td><td data-verdict="cost:gold:5,cob:10|price:105376"></td></tr>
      <tr><td><strong>Trader's Grim Machine Chest</strong> (17)</td><td><span data-cost="gold:5,cob:10"></span> (1/week)</td><td><span data-price="103702"></span></td><td data-verdict="cost:gold:5,cob:10|price:103702"></td></tr>
      <tr><td><strong>Royal Flame Weapon Coffer</strong> (16)</td><td>Chance from Trick-or-Treat Bags</td><td><span data-price="92128"></span> each, <span data-price="92128" data-times="16"></span> for all 16</td><td>Buy it directly: a Trick-or-Treat Bag costs <span data-price="36038"></span> but the odds are long.</td></tr>
      <tr><td><strong>Halloween Prize Bag</strong> (Chained weapons, chance)</td><td>Drops during the festival</td><td><span data-price="99106"></span> each</td><td>A gamble across 17 weapons.</td></tr>
      <tr><td><strong>Demon-Haunted weapons</strong> (16)</td><td><span data-cost="gold:2,cob:4"></span> each (2 gold + 4 Cobs), <span data-cost="gold:2,cob:4" data-times="16"></span> for the set</td><td>Account-bound</td><td>Vendor only, no weekly limit.</td></tr>
      <tr><td><strong>Courtly Weapon Chest weapons</strong> (12)</td><td><span data-cost="gold:4,cob:15"></span> each (4 gold + 15 Cobs), <span data-cost="gold:4,cob:15" data-times="12"></span> for all 12</td><td>Account-bound</td><td>The costliest route; vendor only.</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">Set totals multiply today's price, so buying many of one item at once will push the price up; spread large purchases over days.</p>
</section>

<section class="g-section">
  <h2>Set by set</h2>
  <div class="g-table-wrap"><table class="g-table">
    <thead><tr><th>Set</th><th>Weapons</th><th>How to get it now</th><th>Time gate</th></tr></thead>
    <tbody>
      <tr><td><strong>Fog Machine</strong> (2026)</td><td>17</td><td>Fog Machine Chest from the weekly and annual achievements</td><td><span class="g-chip bad">4&ndash;5 picks per festival</span></td></tr>
      <tr><td><strong>Unchained</strong> (2025)</td><td>17</td><td>Trader's chest from the vendor or Trading Post</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Candy Core</strong> (2024)</td><td>17</td><td>Trader's chest</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Grim Machine</strong> (2023)</td><td>17</td><td>Trader's chest</td><td>1/week at the vendor</td></tr>
      <tr><td><strong>Chained</strong> (2022)</td><td>17</td><td>Halloween Prize Bag (chance)</td><td>Chance-based</td></tr>
      <tr><td><strong>Demon-Haunted</strong> (2020)</td><td>16</td><td>Lunatic Weaponsmith Markham, 4 Cobs + 2 gold each</td><td>Festival window only</td></tr>
      <tr><td><strong>Royal Flame</strong> (2019)</td><td>16</td><td>Royal Flame Weapon Coffer: Trading Post, or Trick-or-Treat Bags</td><td>None</td></tr>
      <tr><td><strong>Haunted</strong> (2017)</td><td>16</td><td>Mad King's Gift (choice) from Eve of the Mad King</td><td><span class="g-chip bad">Daily-gated</span></td></tr>
      <tr><td><strong>Courtly Weapon Chest weapons</strong> (Sanguine, Executioner, Barbed Refuge and others)</td><td>12</td><td>Sparking Stone, 15 Cobs + 4 gold each</td><td>Festival window only</td></tr>
      <tr><td><strong>Trick-or-Treat named weapons</strong></td><td>10</td><td>Chance from Trick-or-Treat Bags (Grim Pact, Jailbroken, Nest, Nightwing, Onus and others)</td><td>Chance-based</td></tr>
      <tr><td><strong>Mystic Forge</strong></td><td>6</td><td>Arachnophobia, The Crossing, The Mad Moon, Antonina, Sikandar and Touch of Fog are Mystic Forge recipes</td><td>None</td></tr>
      <tr><td><strong>Black Lion sets</strong> (Seven Reapers, Mad Realm, Gargoyle and others)</td><td>16 to 17 each</td><td>Black Lion Trading Co. and the matching weapon collections</td><td>None</td></tr>
    </tbody>
  </table></div>
</section>

<section class="g-section">
  <h2>Achievements to tackle</h2>
  <h3>Weekly: (Weekly) Halloween Festivities</h3>
  <p>100 points = Fog Machine Chest; 200 points = a Candy Corn Cob. Resets Monday 07:30 UTC.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Activity</th><th>Points</th></tr></thead>
    <tbody>
      <tr><td>Open the final chest in the Mad King's Clock Tower</td><td>10</td></tr>
      <tr><td>Open the final chest in the Stopped Clock Tower</td><td>5</td></tr>
      <tr><td>Complete a race lap or a Time Trial adventure</td><td>5</td></tr>
      <tr><td>Complete Mad King Says</td><td>5</td></tr>
      <tr><td>Defeat Mad King Thorn in Ascent to Madness</td><td>5</td></tr>
      <tr><td>Defeat a Labyrinth boss (Grand High Viscount, Harrower Veltan, Hollowed Gourdbinder, Labyrinthine Horror, Skeletal Lich)</td><td>3 each</td></tr>
      <tr><td>Haunted Door events (open world or the Labyrinth's green doors)</td><td>1 each</td></tr>
    </tbody>
  </table></div>
  <p class="g-fine">The fastest route is repeating Time Trial adventures on the raceway, and the Clock Tower can be repeated on the same day.</p>

  <h3>Annual: (Annual) Halloween Rituals</h3>
  <p>Ten achievements, once per year. <strong>5 of 10</strong> gives a Fog Machine Chest, <strong>9 of 10</strong> gives the armor choice.</p>
  <div class="g-table-wrap"><table class="g-table g-compact">
    <thead><tr><th>Achievement</th><th>What it takes</th><th>Effort</th></tr></thead>
    <tbody>
      <tr><td>(Annual) Mad King's Clock Tower</td><td>Complete the Clock Tower or Stopped Clock Tower</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) A Royal Tradition</td><td>Impress Mad King Thorn in a round of Mad King Says</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Ascent to Madness</td><td>Survive the Ascent to Madness mission</td><td><span class="g-chip good">Easy</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Lunatic Racer</td><td>The Labyrinth race event in under two minutes</td><td><span class="g-chip warn">Moderate</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Masters of the Labyrinth</td><td>Defeat all 5 Labyrinth champions</td><td><span class="g-chip warn">Moderate</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Raceway Regular</td><td>Complete laps on the raceway (gold medals add more)</td><td><span class="g-chip warn">Moderate</span> and counts for the weekly</td></tr>
      <tr><td>(Annual) Courtly Service</td><td>Tithe gold for the Labyrinth's services</td><td><span class="g-chip warn">Costs gold</span></td></tr>
      <tr><td>(Annual) Pumpkin Carving</td><td>Carve 100 pumpkins around Tyria</td><td><span class="g-chip warn">A grind</span></td></tr>
      <tr><td>(Annual) Ancient Grudge</td><td>Defeat 100 of Palawa Joko's minions</td><td><span class="g-chip warn">A grind</span></td></tr>
      <tr><td>(Annual) Arguably Foodlike</td><td>Eat 300 pieces of candy corn</td><td><span class="g-chip bad">Longest</span>: the usual one to skip</td></tr>
    </tbody>
  </table></div>
  <p><strong>Suggested order:</strong> Clock Tower, Mad King Says, Ascent to Madness, Masters of the Labyrinth and the race achievements overlap the weekly points and give the 5 for the chest. Add Courtly Service, Pumpkin Carving and Ancient Grudge for 9 and the armor. Skip Arguably Foodlike unless you have spare candy corn.</p>

  <h3>Daily and repeatable</h3>
  <ul>
    <li><strong>Halloween Fright</strong> (daily): complete three of the other dailies (Terror of the Labyrinth, Festive Feud, Royal Racer, Reaper's Return, Craving Quaggan). It gives 3 Personalized Trick-or-Treat Bags and counts toward <strong>Eve of the Mad King</strong>: five completions give a Mad King's Gift.</li>
    <li><strong>Mercy of the Mad King:</strong> open 1,000 Trick-or-Treat Bags for a Royal Flame Weapon Coffer. Bags are cheap, but the Coffer is also tradable, so buying it is the cheaper route.</li>
    <li><strong>Repeatable bag rewards:</strong> Carving Across Tyria, Champion of the Labyrinth, Clocktower's Champion, Knock Down the Doors and the race achievements give Trick-or-Treat Bags.</li>
    <li><strong>Collections:</strong> Lunatic Court's Finery, Royal Flame Weapons, Seven Reapers, Mad Realm and Gargoyle Weapon Collections, Mad Armory, and the Tricks and Treats collection.</li>
  </ul>
</section>

<section class="g-section">
  <h2>Minis and the rest</h2>
  <p>Most Halloween minis are sold by the Candy Corn Vendor for 4 to 40 Candy Corn Cobs (Mini Husk-o-Lantern 4, the black cats 15, Mini Altosius the Flame Raven 40, Mini Gwynefyrdd 110), so at today's price a 15-Cob mini is about <span data-cost="cob:15"></span>.</p>
  <div data-guide-minis></div>
</section>

<section class="g-section">
  <h2>Caveats</h2>
  <ul>
    <li>2027's dates, set and new achievements are unknown. The structure above is the 2026 run.</li>
    <li>Candy Corn Cob prices move during the festival, so re-check the vendor-versus-Trading-Post rows on the day you buy.</li>
    <li>Chance-based containers are shown as gambles; drop rates are not published.</li>
  </ul>
</section>
`,
};
