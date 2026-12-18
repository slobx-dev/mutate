// "What's new" list. To announce a release, add an entry at the TOP of NEWS (newest first): the version and a few
// short lines, each with an icon name from the IP list in main.ts (gift, trophy, bell, bolt, shield, up, lab, star, globe, dna, target, ...).
// The popup shows once on the first start after an update (nothing for a brand new player), with the newest entries the player has not seen.
export type News={v:string,items:[string,string][]};
export const NEWS:News[]=[
 {v:'0.43.0',items:[['vial','New Vial icon that stands out on every button'],['shield','Crash reports are sent anonymously, so bugs get fixed faster'],
  ['up','Behind the scenes: anonymous game stats to help tune the pace of each era']]},
 {v:'0.42.0',items:[['lab','Petri auto merge now merges a pair every 2 seconds, not only when the dish is full'],
  ['bell','Reminders ring on time: Petri dish full counts the Auto stirrer, Colony at capacity matches your real offline limit'],
  ['bell','The daily New missions reminder stays at 9:00 when you travel to another time zone'],
  ['gift','Vials and Vial unlocks are now kept in your Cloud save']]},
 {v:'0.41.0',items:[['globe','New after your 3rd Big Bang: Beyond eras. Finish Cosmic mind, then go deeper to Beyond I, II, III and on'],
  ['up','Each depth replays the Cosmic parts about 10% slower and adds +3% Cosmic points to your next Big Bang'],
  ['restart','Reset every ready era with one button, from your 3rd Big Bang'],
  ['star','Rankings show how deep each player has gone']]},
 {v:'0.40.0',items:[['up','Speed of light now gives x1.5 per level, up to level 20. Points for levels above 20 come back to you'],
  ['star','Bigger numbers get names up to Vg (1e63) before switching to scientific form'],
  ['globe','New after your 2nd Big Bang: Dark Matter. It builds up in every era, even offline, and buys 3 endless upgrades'],
  ['skull','Dark Matter also opens Auto Extinction: your species goes extinct by itself once it would double your Echo bonus']]},
 {v:'0.39.0',items:[['globe','New: Universe rules. Every Big Bang, pick 1 of 3 rules for the new universe, each with a plus and a minus'],
  ['restart','One free reroll of the rules each Big Bang, more for 5 Vials'],
  ['star','Each of the first 10 Big Bangs opens something new. The menu and the Big Bang screen show what comes next'],
  ['bones','Aquatic, Plant and Crystal lineages now stay unlocked through Big Bangs'],
  ['gift','+30 Vials when a Big Bang opens something new']]},
 {v:'0.38.0',items:[['vial','New: Vials. Earn them from ads, mission chests, achievements and every reset'],
  ['bolt','Spend Vials on time: x2 income for 1 hour, Time warps, doubled offline income'],
  ['dna','Not happy with your mutation cards? Deal new ones for 3 Vials'],
  ['lab','Petri auto merge: a full dish merges by itself, and you can switch it off'],
  ['globe','Three new skins for Vials: Aurora, Coral and Obsidian'],
  ['star','Vials only buy time and looks, never power']]},
 {v:'0.37.1',items:[['clock','Industry, Space, Galactic and Cosmic mind take longer, so each era feels like a real step'],['bang','The Big Bang now needs 2 Mass extinctions in the same universe. The menu and the era 10 pop-up show how many you have'],['target','Allies cost more Influence, so saving for an alliance matters'],['up','Upgrade cards fit in 2 rows with icons. Tap the second line for the full text'],['target','Buy amount button is back in the Amoeba era after a Big Bang or a restart'],['bolt','Auto tapper switched off no longer pulses or shows +0'],['trophy','Rankings and Cloud save stay in the menu after a restart']]},
 {v:'0.37.0',items:[['trophy','28 new late-game achievements: Big Bangs, mass extinctions, Echoes, constants, speed runs, the new symbionts and genes, deep Amber layers and a Completionist trophy'],['target','Galactic: the goal bar and Allies card explain alliances, with a countdown to the next alien call'],['bolt','After you tap Ally you see if it worked, and your chance for next time'],['up','Mass extinction pop-up: labels no longer overlap the text'],['star','Achievements that said Max out now show the level they need, since Lab rooms go higher']]},
 {v:'0.36.0',items:[['lab','Petri Dish: Starter strain now goes to Lv 30'],['lab','Microbiome: 2 new symbionts, Rotifer (more DNA Echoes) and Diatom (longer boosts), 2 new pairs, and higher max levels'],['dna','Genome: 3 new genes (Drip, Echo, Clock), higher max levels, and Gene mastery: every 25 gene levels, Codons +25%'],['skull','Amber Dig: tap a fossil to dig for it next. Every 25 layers, drills hit 25% harder. Fossils now go to Lv 20']]},
 {v:'0.35.2',items:[['up','Closed the era complete pop-up? The goal bar now says the era is complete. Tap it to evolve'],['target','Buy amount is one button next to the era tabs, always in view: tap it for x1, x10, x100, Next or Max']]},
 {v:'0.35.1',items:[['up','More room for upgrades: the organism area is shorter, so the upgrade list starts higher'],['bolt','Boost chip shows one total and one timer. Tap it to see each boost']]},
 {v:'0.35.0',items:[['star','Best buy tag: one part per era that adds the most income for its price'],['clock','Welcome back now shows your offline limit and what is ready'],['up','New Stats page: income graph and run history (menu)'],['target','New Settings: scientific numbers, battery saver, colour-blind colours'],['bell','Calmer dots: no more pulsing, one quiet dot on an era tab when its prestige is worth it']]},
 {v:'0.34.0',items:[['bolt','Boosts stack: the same one adds time, different ones add up (x3 + x2 = x5)'],['globe','Era tabs stay at the top while you scroll, and each tab remembers where you were'],['up','5 new Echo upgrades with many levels'],['skull','Red dot on the menu when going extinct would double your Echo bonus']]},
 {v:'0.33.1',items:[['lab','Petri Dish: no more 8 second wait between strains, Speed up works on every tap again'],['up','Dish upgrades now come in many small levels: always a cheap next step'],['auto','Magnetic stirrer and Auto pipette have more levels and build up gradually']]},
 {v:'0.33.0',items:[['target','The goal above Mutate no longer flickers when a prestige is ready'],['bolt','Tapping a golden cell, capsule or virus no longer also taps what is under it'],['lab','Petri Dish paced: a new strain at most every 8 seconds, upgrades last the whole run'],['up','Petri Dish and the drawer now show the same Lab income']]},
 {v:'0.32.0',items:[['auto','Auto-buy works again: it no longer freezes while saving for a reinvest'],['target','Pick how much auto-buy spends: 25, 50, 75 or 100%']]},
 {v:'0.31.1',items:[['target','Divide no longer buys itself before auto-buy unlocks'],['bolt','Fixed a red dot on the menu with nothing to claim'],['target','Buy amount goes back to x1 after a restart']]},
 {v:'0.31.0',items:[['up','Every milestone of any part now boosts the whole era: low parts are worth upgrading'],['bolt','Tapping pays less of your idle income, so idle matters more'],['globe','Finished eras boost the next ones, and every prestige boosts all eras'],['star','Reinvest older eras for a small boost to everything, plus two new mutation cards']]},
 {v:'0.30.0',items:[['trophy','100 new achievements: auto-taps, cards, missions, streaks, rankings, Lab rooms'],['star','Ones you already earned unlock at once'],['up','New ones give +0.1% income each']]},
 {v:'0.29.7',items:[['gift','Missions only ask for things you can do in your era (no more viruses or predators you cannot reach)'],['target','Tap a mission to see what it means']]},
 {v:'0.29.6',items:[['gift','Fixed: tapping the blue capsule now always shows the watch-ad choice']]},
 {v:'0.29.5',items:[['up','Sort button on the Petri Dish: biggest strains first'],['star','Strains now go up to level 60 with new names and looks'],['auto','Merge all button: merges every pair in one tap'],['trophy','New goals: level 30, 40 and 50 strains']]},
 {v:'0.29.4',items:[['clock','Tribe era finishes much faster: Spears, Astronomy and Agriculture cost less'],['shield','Existing saves keep every discovery']]},
 {v:'0.29.3',items:[['bell','Reminders rebuilt: real alarms set the moment you leave'],['clock','Mutation reminder now matches the in-game timer'],['gift','Daily missions, dish, colony and a 3-day check-in'],['target','Reminders menu: List shows what is armed']]},
 {v:'0.29.2',items:[['trophy','Weekly bars fill again'],['gift','Existing players now get 8 daily missions'],['bolt','Red dot moved to the mission pills']]},
 {v:'0.29.1',items:[['gift','8 daily missions and 6 weekly challenges'],['star','New goals: crits, cards, predators'],['trophy','Daily and Weekly tabs in Missions']]},
 {v:'0.29',items:[['trophy','Weekly challenge on the main screen, with countdowns'],['gift','Daily missions and chest one tap away'],['bolt','Combo badge no longer covers the timer'],['dna','New cards: upgrade your tap combo, crits, big income']]},
 {v:'0.28',items:[['target','Smoother first minutes: one step at a time'],['gift','Menu shows new things as you unlock them'],['dna','No more doubled mutation cards']]},
 {v:'0.27.3',items:[['bell','Styled reminders with the game icon'],['shield','All reminder types checked']]},
 {v:'0.27.2',items:[['bolt','Stronger vibration'],['bell','Reminders fixed in the store build'],['shield','Sound and Reminder buttons fit the menu'],['up','Less flicker on menus and drawers']]},
 {v:'0.27.1',items:[['shield','Fixed the app closing right after opening']]},
 {v:'0.27',items:[['bell','Reminders ask for permission, plus a Test button'],['bolt','Real vibration on your phone'],['up','Smoother popups, Lab and merging'],['lab','Lab chips stay in place'],['play','Game sound pauses during ads']]},
 {v:'0.26',items:[['gift','Daily missions with a bonus chest and streak'],['star','Card album: collect creatures from mutations'],['shield','Rival organism and weekly event'],['trophy','Stats page'],['lab','Tap a Petri strain to upgrade it'],['bolt','Tap combo']]}];
export const LATEST=NEWS[0].v;
const KEY='mutate_seen_ver';
export const seen=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return ''}};
export const markSeen=()=>{try{localStorage.setItem(KEY,LATEST)}catch(e){}};
const num=(v:string)=>v.split('.').reduce((a,x)=>a*100+(+x||0),0);
/* entries newer than the last version this player saw (at most 2) */
export const unseen=()=>{const s=seen();return NEWS.filter(n=>!s||num(n.v)>num(s)).slice(0,2)};
