// Inherited acceleration skills, with conditions from GameTora.
// Position limits: from / to are fixed places, fromRate / toRate are percentages of the field.
// character: whose unique skill it is, with the outfit version.
// ownAccel: acceleration when it is the character's own skill, not inherited.
// or: a second way to trigger it, shown on its own line with its own places.
// label: text to show in place of the worked-out positions.
// Leave a limit out if the skill doesn't have it.
const MODES = [
  { name: 'CM', runners: 9 },
  { name: 'LoH', runners: 12 },
  { name: 'Draft', runners: 10 },
];

const SKILLS = {
  angling: { name: 'Angling and Scheming', character: 'Seiun Sky (Original)', accel: '0.2', from: 1, to: 1 },
  redShift: { name: 'Red Shift/LP1211-M', character: 'Maruzensky (Original)', accel: '0.2', ownAccel: '0.4', to: 5, toRate: 50 },
  movingPast: { name: 'Moving Past, and Beyond', character: 'Mejiro Dober (Original)', accel: '0.2', ownAccel: '0.4', fromRate: 50, toRate: 70, needs: 'Never rushed' },
  pumpIron: { name: 'Let’s Pump Some Iron!', character: 'Mejiro Ryan (Original)', accel: '0.2', fromRate: 65, toRate: 70 },
  condor: { name: 'Condor’s Fury', character: 'El Condor Pasa (Fantasy)', accel: '0.2', ownAccel: '0.4', from: 4, toRate: 75, needs: 'Trying to overtake' },
  flowery: { name: 'Flowery☆Maneuver', character: 'Mayano Top Gun (Wedding)', accel: '0.2', ownAccel: '0.4', fromRate: 50, toRate: 80, needs: 'Overtaking someone' },
  goofUp: { name: 'I Never Goof Up!', character: 'Meisho Doto (Original)', accel: '0.1', needs: 'Overtaking someone', delayed: true },
  festive: { name: 'Festive Miracle', character: 'Oguri Cap (Christmas)', accel: '0.1', ownAccel: '0.3', needs: 'Triple 7s as trigger' },
  // The same skill where U=ma2 can be the third recovery: it fires at the first corner after halfway, in its own places.
  festiveEither: { name: 'Festive Miracle', character: 'Oguri Cap (Christmas)', accel: '0.1', ownAccel: '0.3', needs: 'Triple 7s as trigger',
    or: { from: 3, toRate: 40, needs: 'or U=ma2 as trigger' } },
  festiveEitherLate: { name: 'Festive Miracle', character: 'Oguri Cap (Christmas)', accel: '0.1', ownAccel: '0.3', needs: 'Triple 7s as trigger (delayed)',
    or: { from: 3, toRate: 40, needs: 'or U=ma2 as trigger' } },
  festiveMa2: { name: 'Festive Miracle', character: 'Oguri Cap (Christmas)', accel: '0.1', ownAccel: '0.3', from: 3, toRate: 40, needs: 'U=ma2 as trigger' },
  banquet: { name: 'Bring on the Banquet!', character: 'Kitasan Black (New Year)', accel: '0.05', to: 3 },
  bestDay: { name: 'Best Day Ever', character: 'Fine Motion (Wedding)', accel: '0.05', fromRate: 20, toRate: 40 },
  shootingStar: { name: 'Shooting Star', character: 'Special Week (Original)', accel: '0.05', toRate: 50, needs: 'Overtaking someone', delayed: true },
  silentLetter: { name: 'Silent Letter', character: 'Aston Machan (Original)', accel: '0.1', to: 2, needs: 'Chased for 1 second by a runner' },
  victoria: { name: 'Victoria por plancha ☆', character: 'El Condor Pasa (Original)', accel: '0.1', ownAccel: '0.3', to: 2, needs: 'HP at 30% or more' },
  mummy: { name: 'Give Mummy a Hug ♡', character: 'Super Creek (Halloween)', accel: '0.1', ownAccel: '0.3', from: 2, to: 4, needs: 'Within 1L of the runner ahead' },
  budding: { name: 'Budding Blossom', character: 'Nishino Flower (Original)', accel: '0.2', from: 3, toRate: 40, needs: 'Blocked at the side for 2 s on a corner during mid-race' },
  louder: { name: 'Louder! Tracen Cheer!', character: 'King Halo (Cheerleader)', accel: '0.2', ownAccel: '0.4', fromRate: 70, needs: 'In these places from the start until halfway or later, and never rushed' },
  shootingVictory: { name: 'Shooting for Victory!', character: 'Taiki Shuttle (Original)', accel: '0.2', ownAccel: '0.4', from: 3, toRate: 40 },
  sunnyBreeze: { name: 'Sunny Breeze', character: 'Yamanin Zephyr (Original)', accel: '0.05 (0.07 in 2nd)', ownAccel: '0.1 (0.2 in 2nd)', fromRate: 20, label: '2nd or worse', needs: 'Never 1st until halfway, and closer to 1st than to last' },
  bloom: { name: 'Watch! Me! BLOOM!', character: 'Sakura Chiyono O (Ballroom)', accel: '0.2', ownAccel: '0.4', fromRate: 30, toRate: 40, needs: 'Blocked at the side for 2 s during mid-race' },
  warmCup: { name: 'A Warm Cup for You', character: 'Mejiro Ryan (Valentine)', accel: '0.05', ownAccel: '0.1', from: 2, label: '2nd or worse', needs: 'Within 4L of 1st' },
  victoryCheer: { name: 'Victory Cheer!', character: 'Kitasan Black (Original)', accel: '0.1', to: 2 },
  breakItDown: { name: 'Break It Down!', character: 'Seiun Sky (Ballroom)', accel: '0.07', to: 2 },
  shineOn: { name: 'Shine On, Tomakomai! ☆', character: 'Hokko Tarumae (Original)', accel: '0.07', fromRate: 30, toRate: 40, needs: 'Blocked at the side for 2 s on a corner during mid-race, with enough stamina to spurt' },
  highGear: { name: 'Into High Gear!', character: 'Vodka (Christmas)', accel: '0.05', ownAccel: '0.1', fromRate: 50, toRate: 80, needs: 'In these places while going downhill. Triggers when the downhill ends' },
};

// Every inheritable acceleration unique on the global server that no course lists, with the reasons. Shown on their own page, #left-out.
// accel: the inherited value. Checked against GameTora: 36 on global, 24 listed and these 12.
const LEFT_OUT = [
  { name: 'YUMMY☆SPEED!', character: 'Hishi Akebono (Original)', accel: '0.1', from: 3, toRate: 50, needs: 'Between 45% and 60% of the race, with HP at 70% or less',
    why: 'Too early', text: 'Even at the end of its window, the acceleration is over before the late race starts. That’s true on all 118 courses.' },
  { name: 'KEEP IT REAL.', character: 'Gold City (Original)', accel: '0.1', fromRate: 40, toRate: 70, needs: 'Trying to overtake, from halfway on',
    why: 'Too early, luck', text: 'It goes off at the first chance after halfway. It only helps if that happens to come after about 60% of the race.' },
  { name: 'Resplendent Red Ace', character: 'Daiwa Scarlet (Original)', accel: '0.1', from: 1, to: 2, needs: 'From halfway on: 1st with a runner within 1L behind, or 2nd and trying to overtake',
    why: 'Too early, luck', text: 'Someone is often that close at the front, so it tends to go off soon after halfway. It only helps after about 60% of the race.' },
  { name: 'SPARKLY☆STARDOM', character: 'Smart Falcon (Original)', accel: '0.1', from: 1, to: 2, needs: 'On a straight in mid-race, with a runner within 1L behind',
    why: 'Too early, luck', text: 'On 69 of the 118 courses it can’t reach the late race. On the rest, it would have to go off right at the end of the last mid-race straight.' },
  { name: '#LookatCurren', character: 'Curren Chan (Original)', accel: '0.1', from: 2, toRate: 40, needs: 'Overtaking someone between 50% and 65% of the race',
    why: 'Too early, poor affinity', text: 'It only helps if you pass someone in the last part of that window, after about 60% of the race. Curren Chan also has poor affinity with most others.' },
  { name: 'One True Color', character: 'Curren Chan (Wedding)', accel: '0.1', fromRate: 20, toRate: 40, needs: 'In the last 350 m, with a runner within 1L behind',
    why: 'Too late, poor affinity', text: 'The timing only works on the six 1000 m courses. Everywhere else, the late race has already started. It’s Curren Chan again, so the affinity problem is the same.' },
  { name: 'Ding Dong, Boo!', character: 'Shinko Windy (Original)', accel: '0.2', label: 'Any', needs: 'In a duel with another runner, on dirt',
    why: 'Poor affinity, too late', text: 'It’s strong, but it only gives acceleration on dirt, and duels start on the final straight. That’s too late on nearly every dirt course. Shinko Windy also has poor affinity with most others.' },
  { name: 'Flashy☆Landing', character: 'Mayano Top Gun (Original)', accel: '0.1', to: 3, needs: 'Blocked at the side for 2 s, from the final corner on',
    why: 'Luck', text: 'You have to be blocked at the right moment. On the 23 courses where the timing works, easier skills cover nearly all the same places.' },
  { name: 'Dancing in the Leaves', character: 'Gold City (Autumn)', accel: '0.1', fromRate: 30, toRate: 70, needs: 'Blocked at the side for 2 s on the final corner',
    why: 'Luck', text: 'The same problem as Flashy☆Landing, further back.' },
  { name: 'I See Victory in My Future!', character: 'Matikanefukukitaru (Original)', accel: '0.05', from: 3, needs: 'Blocked in front during the late race',
    why: 'Luck', text: 'The timing works on every course, but you have to be stuck behind someone just as the late race starts. Banquet and Shooting Star are just as strong and much easier to trigger.' },
  { name: 'Red-Hot Discipline!', character: 'Bamboo Memory (Original)', accel: '0.05', fromRate: 50, needs: 'Within 1L of the runner ahead, from the final corner on. Gets stronger and longer for each runner you pass, up to 3',
    why: 'Too short', text: 'It’s easy to trigger, but it only lasts about 40 m on a 1600 m course. Passing runners makes it longer, but by then it’s too late in the race to help.' },
  { name: 'White Lightning Comin’ Through!', character: 'Tamamo Cross (Original)', accel: '0.05', fromRate: 20, toRate: 30, or: { fromRate: 70, toRate: 75 }, needs: 'On a straight from halfway on. In the lower places, only while trying to overtake',
    why: 'Poor affinity, bad timing', text: 'It’s easy to trigger, but it usually goes off too early or too late. The timing only works on 11 of the 118 courses. Tamamo Cross also has poor affinity with most others.' },
];

// ':late' after a skill shows "Delayed activation": it triggers about 30 to 70 m into the late race on that course.
// Skills marked delayed: true always do, because they need you to pass someone first.
// 'own:' in front of a skill means it only works there as that character's own skill, because it lasts longer.
// Skills worth picking on each course. The page sorts them by position. To be listed, a skill needs:
// 1. Useful timing: at the start of the late race, carrying over into it (even briefly), or late but still worth it.
//    About 60 m late can be fine. Red Shift stays at 67 m late, but not at 75 m. Condor's Fury at 74 m is too late.
//    On sprints (1400 m or less), leave out skills that come 30 m or more late: that delay is too much there.
//    Moving Past works where the final corner starts exactly with the late race (Hanshin 2400 turf, Hanshin 1800 dirt,
//    Chukyo 1800 dirt): tested in the simulator, it triggers on the same corner as Red Shift.
// 2. A condition you can rely on. Leave it out if it needs luck (such as being blocked at the side)
//    and an easier skill covers the same places with equal or better acceleration.
//    Reaching the very back (such as 8th or 9th in CM) is no reason to keep one: that race is already lost.
// 3. A character worth inheriting from. White Lightning and One True Color are left out for poor affinity.
const COURSE_SKILLS = {
  'hanshin-1200-turf-inner': ['angling', 'silentLetter', 'pumpIron', 'budding', 'sunnyBreeze', 'goofUp'],
  'hanshin-1400-turf-inner': ['angling', 'budding', 'shootingVictory', 'pumpIron', 'bestDay', 'sunnyBreeze',
    'goofUp'],
  'hanshin-1600-turf-outer': ['angling', 'budding', 'pumpIron', 'bestDay', 'sunnyBreeze', 'victoria:late',
    'louder:late', 'goofUp', 'own:shootingVictory', 'own:bloom'],
  'hanshin-1800-turf-outer': ['angling', 'pumpIron', 'budding', 'bestDay', 'shootingVictory', 'sunnyBreeze',
    'bloom', 'goofUp', 'own:festive'],
  'hanshin-2000-turf-inner': ['angling', 'movingPast', 'pumpIron', 'banquet', 'redShift', 'bestDay', 'bloom', 'condor',
    'flowery:late', 'goofUp', 'shootingStar', 'festive', 'own:warmCup'],
  'hanshin-2200-turf-inner': ['angling', 'movingPast', 'pumpIron', 'banquet', 'warmCup', 'festive', 'goofUp',
    'shootingStar', 'own:festiveEither'],
  'hanshin-2400-turf-outer': ['angling', 'redShift', 'movingPast', 'pumpIron', 'condor', 'flowery', 'goofUp',
    'festive', 'banquet', 'bestDay', 'shootingStar'],
  'hanshin-2600-turf-outer': ['angling', 'movingPast', 'pumpIron', 'banquet', 'redShift:late', 'goofUp', 'shootingStar'],
  'hanshin-3000-turf-inner': ['angling:late', 'victoryCheer', 'breakItDown', 'movingPast:late', 'pumpIron:late', 'banquet:late', 'goofUp',
    'shootingStar'],
  'hanshin-3200-turf-outer-inner': ['victoryCheer', 'breakItDown', 'goofUp', 'shootingStar'],
  'hanshin-1200-dirt': ['angling', 'pumpIron', 'budding', 'shineOn', 'silentLetter', 'sunnyBreeze', 'goofUp', 'own:shootingVictory'],
  'hanshin-1400-dirt': ['angling', 'pumpIron', 'budding', 'shineOn', 'shootingVictory', 'sunnyBreeze', 'bestDay', 'goofUp'],
  'hanshin-1800-dirt': ['angling', 'redShift', 'movingPast', 'pumpIron', 'condor', 'flowery', 'bloom', 'shineOn',
    'bestDay', 'goofUp', 'own:festive'],
  'hanshin-2000-dirt': ['angling', 'movingPast', 'pumpIron', 'banquet', 'redShift:late', 'bloom', 'shineOn', 'festive',
    'goofUp', 'shootingStar', 'own:festiveEither', 'own:warmCup'],
  'sapporo-1200-turf': ['angling', 'silentLetter', 'budding', 'shootingVictory', 'sunnyBreeze', 'pumpIron', 'goofUp'],
  'sapporo-1500-turf': ['angling', 'redShift', 'movingPast', 'pumpIron', 'condor', 'flowery', 'bestDay', 'goofUp', 'own:bloom'],
  'sapporo-1800-turf': ['angling', 'movingPast', 'pumpIron', 'bloom', 'goofUp', 'own:festive'],
  'sapporo-2000-turf': ['angling', 'movingPast', 'pumpIron', 'banquet', 'bloom', 'festive', 'goofUp', 'shootingStar', 'own:festiveEither'],
  'sapporo-2600-turf': ['victoryCheer', 'breakItDown', 'angling:late', 'movingPast:late', 'pumpIron:late', 'goofUp', 'shootingStar'],
  'sapporo-1000-dirt': ['angling', 'silentLetter', 'budding', 'shineOn', 'shootingVictory', 'sunnyBreeze',
    'pumpIron', 'goofUp'],
  'sapporo-1700-dirt': ['angling', 'movingPast', 'pumpIron', 'bloom', 'shineOn', 'goofUp', 'own:festiveMa2'],
  'sapporo-2400-dirt': ['victoryCheer', 'breakItDown', 'shineOn', 'festive', 'goofUp', 'shootingStar'],
  'hakodate-1000-turf': ['angling', 'silentLetter', 'budding', 'shootingVictory', 'sunnyBreeze', 'pumpIron',
    'goofUp'],
  'hakodate-1200-turf': ['angling', 'silentLetter', 'flowery', 'pumpIron', 'goofUp', 'own:redShift', 'own:movingPast', 'own:condor'],
  'hakodate-1800-turf': ['angling', 'movingPast', 'pumpIron', 'bloom', 'goofUp', 'festiveMa2', 'own:festiveEither'],
  'hakodate-2000-turf': ['angling', 'movingPast', 'pumpIron', 'banquet', 'bloom', 'festiveEither', 'goofUp',
    'shootingStar'],
  'hakodate-2600-turf': ['victoryCheer', 'breakItDown', 'goofUp', 'shootingStar'],
  'hakodate-1000-dirt': ['angling', 'silentLetter', 'budding', 'shineOn', 'shootingVictory', 'sunnyBreeze',
    'pumpIron', 'goofUp'],
  'hakodate-1700-dirt': ['angling', 'movingPast', 'pumpIron', 'bloom', 'shineOn', 'goofUp', 'festiveMa2'],
  'hakodate-2400-dirt': ['victoryCheer', 'breakItDown', 'shineOn', 'festive', 'goofUp', 'shootingStar'],
  'niigata-1000-turf': ['silentLetter', 'goofUp'],
  'niigata-1200-turf-inner': ['angling', 'silentLetter', 'budding', 'shootingVictory', 'sunnyBreeze', 'pumpIron', 'goofUp'],
  'niigata-1400-turf-inner': ['angling', 'bestDay', 'budding', 'shootingVictory', 'sunnyBreeze', 'flowery',
    'pumpIron', 'goofUp', 'own:redShift', 'own:movingPast', 'own:condor'],
  'niigata-1600-turf-outer': ['bestDay', 'budding', 'goofUp', 'own:victoria', 'own:mummy', 'own:sunnyBreeze',
    'own:bloom', 'own:louder'],
  'niigata-1800-turf-outer': ['victoria', 'mummy', 'bestDay', 'sunnyBreeze', 'budding', 'bloom', 'louder', 'goofUp', 'own:festive'],
  'niigata-2000-turf-inner': ['angling', 'movingPast', 'pumpIron', 'banquet', 'bloom', 'festiveEither', 'goofUp',
    'shootingStar'],
  'niigata-2000-turf-outer': ['angling', 'banquet', 'victoria', 'mummy', 'bestDay', 'sunnyBreeze', 'budding',
    'shootingVictory', 'bloom', 'pumpIron', 'louder', 'festive', 'goofUp', 'shootingStar', 'own:warmCup'],
  'niigata-2200-turf-inner': ['angling', 'movingPast', 'pumpIron', 'banquet', 'festiveEither', 'goofUp', 'shootingStar'],
  'niigata-2400-turf-inner': ['victoryCheer', 'breakItDown', 'angling:late', 'banquet:late', 'movingPast:late',
    'pumpIron:late', 'festive', 'goofUp', 'shootingStar'],
  'niigata-1200-dirt': ['angling', 'silentLetter', 'budding', 'shineOn', 'shootingVictory', 'sunnyBreeze', 'pumpIron', 'goofUp', 'own:flowery'],
  'niigata-1800-dirt': ['angling', 'movingPast', 'pumpIron', 'bloom', 'shineOn', 'goofUp', 'festiveMa2', 'own:festiveEither'],
  'niigata-2500-dirt': ['victoryCheer', 'breakItDown', 'shineOn', 'festive:late', 'goofUp', 'shootingStar'],
  'fukushima-1200-turf': ['angling', 'pumpIron', 'own:redShift', 'own:condor', 'flowery', 'own:movingPast',
    'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp', 'silentLetter'],
  'fukushima-1800-turf': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'bloom', 'own:festiveEither'],
  'fukushima-2000-turf': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festiveEither',
    'bloom'],
  'fukushima-2600-turf': ['goofUp', 'shootingStar', 'victoryCheer', 'breakItDown'],
  'fukushima-1150-dirt': ['angling', 'pumpIron', 'redShift', 'condor', 'flowery', 'movingPast', 'shootingVictory',
    'sunnyBreeze', 'budding', 'goofUp', 'silentLetter', 'shineOn'],
  'fukushima-1700-dirt': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'bloom', 'shineOn', 'festiveMa2'],
  'fukushima-2400-dirt': ['goofUp', 'shootingStar', 'festive', 'shineOn', 'victoryCheer', 'breakItDown'],
  'nakayama-1200-turf-outer': ['angling', 'pumpIron', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp',
    'silentLetter'],
  'nakayama-1600-turf-outer': ['angling', 'pumpIron', 'redShift', 'condor', 'flowery', 'movingPast', 'bestDay',
    'goofUp', 'own:bloom'],
  'nakayama-1800-turf-inner': ['angling', 'pumpIron', 'redShift:late', 'movingPast', 'goofUp', 'bloom', 'own:festive', 'condor:late', 'bestDay:late'],
  'nakayama-2000-turf-inner': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festive',
    'bloom', 'own:festiveEither'],
  'nakayama-2200-turf-outer': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festive', 'own:festiveEither'],
  'nakayama-2500-turf-inner': ['angling:late', 'pumpIron:late', 'banquet:late', 'movingPast:late', 'goofUp', 'shootingStar',
    'festive:late', 'victoryCheer', 'breakItDown'],
  'nakayama-3600-turf-inner': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar'],
  'nakayama-1200-dirt': ['angling', 'pumpIron', 'own:flowery', 'shootingVictory', 'sunnyBreeze', 'budding',
    'goofUp', 'silentLetter', 'shineOn'],
  'nakayama-1800-dirt': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'bloom', 'shineOn', 'festiveMa2', 'own:festiveEither'],
  'nakayama-2400-dirt': ['goofUp', 'shootingStar', 'festive', 'shineOn', 'victoryCheer', 'breakItDown'],
  'nakayama-2500-dirt': ['goofUp', 'shootingStar', 'festive:late', 'shineOn', 'victoryCheer', 'breakItDown'],
  'tokyo-1400-turf': ['bestDay', 'victoria', 'mummy', 'louder', 'own:sunnyBreeze', 'budding', 'goofUp'],
  'tokyo-1600-turf': ['angling', 'pumpIron', 'bestDay', 'victoria', 'mummy', 'louder', 'own:shootingVictory',
    'sunnyBreeze', 'budding', 'goofUp', 'own:bloom'],
  'tokyo-1800-turf': ['angling', 'pumpIron', 'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp',
    'bloom', 'own:festive'],
  'tokyo-2000-turf': ['angling', 'pumpIron', 'banquet', 'own:redShift', 'own:condor', 'flowery', 'own:movingPast',
    'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp', 'shootingStar', 'festive', 'bloom'],
  'tokyo-2300-turf': ['angling', 'pumpIron', 'banquet', 'redShift', 'condor', 'flowery', 'movingPast', 'bestDay',
    'goofUp', 'shootingStar', 'festive', 'own:warmCup', 'highGear'],
  'tokyo-2400-turf': ['angling', 'pumpIron', 'banquet', 'redShift', 'condor', 'flowery:late', 'movingPast', 'bestDay',
    'goofUp', 'shootingStar', 'festive', 'own:warmCup', 'highGear'],
  'tokyo-2500-turf': ['angling', 'pumpIron', 'banquet', 'redShift:late', 'movingPast', 'goofUp', 'shootingStar',
    'festive:late', 'highGear', 'own:festiveEitherLate', 'condor:late', 'bestDay:late'],
  'tokyo-3400-turf': ['goofUp', 'shootingStar', 'victoryCheer', 'breakItDown'],
  'tokyo-1300-dirt': ['bestDay', 'victoria', 'mummy', 'own:louder', 'own:sunnyBreeze', 'budding', 'goofUp',
    'shineOn'],
  'tokyo-1400-dirt': ['bestDay', 'victoria', 'mummy', 'louder', 'own:sunnyBreeze', 'budding', 'goofUp', 'shineOn'],
  'tokyo-1600-dirt': ['angling', 'pumpIron', 'bestDay', 'victoria:late', 'louder:late', 'own:shootingVictory', 'sunnyBreeze',
    'budding', 'goofUp', 'own:bloom', 'shineOn'],
  'tokyo-2100-dirt': ['angling', 'pumpIron', 'banquet', 'redShift', 'condor', 'flowery', 'movingPast', 'bestDay',
    'goofUp', 'shootingStar', 'festive', 'shineOn', 'own:warmCup', 'own:highGear', 'bloom:late'],
  'tokyo-2400-dirt': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festive', 'shineOn', 'own:festiveEither'],
  'chukyo-1200-turf': ['victoria', 'mummy', 'louder', 'own:sunnyBreeze', 'budding', 'goofUp', 'silentLetter'],
  'chukyo-1400-turf': ['angling', 'pumpIron', 'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp'],
  'chukyo-1600-turf': ['angling', 'pumpIron', 'own:redShift', 'own:condor', 'own:flowery', 'own:movingPast',
    'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp', 'own:bloom'],
  'chukyo-2000-turf': ['angling', 'pumpIron', 'banquet', 'redShift', 'condor', 'flowery:late', 'movingPast', 'bestDay',
    'goofUp', 'shootingStar', 'festive', 'bloom', 'own:warmCup'],
  'chukyo-2200-turf': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festive',
    'own:warmCup', 'own:festiveEither'],
  'chukyo-1200-dirt': ['victoria', 'mummy', 'louder', 'sunnyBreeze', 'budding', 'goofUp', 'silentLetter', 'shineOn'],
  'chukyo-1400-dirt': ['angling', 'pumpIron', 'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp', 'shineOn'],
  'chukyo-1800-dirt': ['angling', 'pumpIron', 'redShift', 'condor', 'flowery', 'movingPast', 'bestDay', 'goofUp',
    'bloom', 'shineOn', 'own:festive'],
  'chukyo-1900-dirt': ['angling', 'pumpIron', 'banquet', 'redShift:late', 'condor:late', 'flowery:late', 'movingPast', 'bestDay:late',
    'goofUp', 'bloom', 'shineOn', 'own:festiveEither'],
  'kyoto-1200-turf-inner': ['angling', 'pumpIron', 'own:shootingVictory', 'sunnyBreeze', 'budding', 'goofUp',
    'silentLetter'],
  'kyoto-1400-turf-inner': ['angling', 'pumpIron', 'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp'],
  'kyoto-1400-turf-outer': ['angling', 'pumpIron', 'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp'],
  'kyoto-1600-turf-inner': ['angling', 'pumpIron', 'redShift', 'condor', 'flowery', 'movingPast', 'bestDay',
    'goofUp', 'own:bloom', 'shootingVictory:late', 'budding:late'],
  'kyoto-1600-turf-outer': ['angling', 'pumpIron', 'own:redShift', 'own:condor', 'own:flowery', 'own:movingPast',
    'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp', 'own:bloom'],
  'kyoto-1800-turf-outer': ['angling', 'pumpIron', 'redShift', 'condor', 'flowery', 'movingPast', 'bestDay',
    'goofUp', 'bloom', 'own:festive'],
  'kyoto-2000-turf-inner': ['angling', 'pumpIron', 'banquet', 'redShift:late', 'movingPast', 'goofUp',
    'shootingStar', 'festive', 'bloom', 'warmCup', 'condor:late'],
  'kyoto-2200-turf-outer': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festive',
    'warmCup', 'own:festiveEither'],
  'kyoto-2400-turf-outer': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festiveEither',
    'warmCup'],
  'kyoto-3000-turf-outer': ['goofUp', 'shootingStar', 'victoryCheer', 'breakItDown'],
  'kyoto-3200-turf-outer': ['goofUp', 'shootingStar', 'victoryCheer', 'breakItDown'],
  'kyoto-1200-dirt': ['angling', 'pumpIron', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp', 'silentLetter',
    'shineOn'],
  'kyoto-1400-dirt': ['angling', 'pumpIron', 'own:redShift', 'own:condor', 'own:flowery', 'own:movingPast',
    'bestDay', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp', 'shineOn'],
  'kyoto-1800-dirt': ['angling', 'pumpIron', 'redShift', 'condor', 'flowery:late', 'movingPast', 'bestDay', 'goofUp',
    'bloom', 'shineOn', 'own:festive'],
  'kyoto-1900-dirt': ['angling', 'pumpIron', 'banquet', 'redShift:late', 'movingPast', 'goofUp', 'bloom',
    'shineOn', 'own:warmCup', 'own:festiveEither', 'condor:late', 'bestDay:late'],
  'kokura-1200-turf': ['angling', 'pumpIron', 'own:redShift', 'own:condor', 'own:flowery', 'own:movingPast', 'shootingVictory', 'sunnyBreeze',
    'budding', 'goofUp', 'silentLetter'],
  'kokura-1800-turf': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'bloom', 'festiveMa2', 'own:festiveEither'],
  'kokura-2000-turf': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festiveEither', 'bloom'],
  'kokura-2600-turf': ['goofUp', 'shootingStar', 'victoryCheer', 'breakItDown'],
  'kokura-1000-dirt': ['angling', 'pumpIron', 'shootingVictory', 'sunnyBreeze', 'budding', 'goofUp',
    'silentLetter', 'shineOn'],
  'kokura-1700-dirt': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'bloom', 'shineOn', 'festiveMa2'],
  'kokura-2400-dirt': ['goofUp', 'shootingStar', 'festive', 'shineOn', 'victoryCheer', 'breakItDown'],
  'ooi-1200-dirt': ['angling', 'pumpIron', 'victoria', 'mummy', 'louder', 'own:shootingVictory', 'sunnyBreeze',
    'budding', 'goofUp', 'silentLetter', 'shineOn'],
  'ooi-1800-dirt': ['angling', 'pumpIron', 'redShift:late', 'movingPast', 'goofUp', 'bloom', 'shineOn', 'festiveMa2', 'own:festiveEither', 'condor:late', 'bestDay:late'],
  'ooi-2000-dirt': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festiveEither', 'bloom',
    'shineOn'],
  'kawasaki-1400-dirt': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'shineOn', 'festiveMa2'],
  'kawasaki-1600-dirt': ['angling:late', 'pumpIron:late', 'movingPast:late', 'goofUp', 'own:bloom', 'shineOn', 'victoryCheer',
    'breakItDown', 'festiveMa2:late'],
  'kawasaki-2100-dirt': ['goofUp', 'shootingStar', 'festive', 'shineOn', 'victoryCheer', 'breakItDown', 'bloom:late'],
  'morioka-1200-dirt': ['angling', 'pumpIron', 'own:flowery', 'shootingVictory', 'sunnyBreeze', 'budding',
    'goofUp', 'silentLetter', 'shineOn'],
  'morioka-1600-dirt': ['angling', 'pumpIron', 'redShift:late', 'condor:late', 'flowery:late', 'movingPast', 'bestDay:late', 'goofUp',
    'own:bloom', 'shineOn'],
  'morioka-1800-dirt': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'bloom', 'shineOn', 'festiveMa2', 'own:festiveEither'],
  'morioka-2000-dirt': ['angling', 'pumpIron', 'banquet', 'movingPast', 'goofUp', 'shootingStar', 'festiveEither',
    'bloom', 'shineOn', 'warmCup'],
  'funabashi-1000-dirt': ['angling', 'pumpIron', 'victoria', 'louder', 'own:shootingVictory', 'sunnyBreeze', 'budding',
    'goofUp', 'silentLetter', 'shineOn'],
  'funabashi-1600-dirt': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'own:bloom', 'shineOn', 'own:festiveMa2'],
  'funabashi-1800-dirt': ['angling', 'pumpIron', 'movingPast', 'goofUp', 'bloom', 'shineOn', 'festiveMa2', 'own:festiveEither'],
  'funabashi-2400-dirt': ['goofUp', 'shootingStar', 'festive', 'shineOn', 'victoryCheer', 'breakItDown'],
};

// First and last place a skill allows in a field of this size. Percentages round to the nearest place, halves up.
function placeRange(skill, runners) {
  const place = rate => Math.floor(runners * rate / 100 + 0.5);
  return [
    Math.max(1, skill.from ?? 1, skill.fromRate ? place(skill.fromRate) : 1),
    Math.min(runners, skill.to ?? runners, skill.toRate ? place(skill.toRate) : runners),
  ];
}

function positions(skill, runners) {
  if (skill.label) return skill.label;
  const [first, last] = placeRange(skill, runners);
  if (first === 1 && last === runners) return 'Any';
  return first === last ? String(first) : first + '–' + last;
}

// Front of the pack first, by CM places unless told another mode's number of runners. Ties go to the stronger skill, and "Any" comes last.
function byPosition(a, b, n = MODES[0].runners) {
  const [a1, a2] = placeRange(a, n), [b1, b2] = placeRange(b, n);
  const any = (first, last) => first === 1 && last === n;
  return any(a1, a2) - any(b1, b2) || a1 - b1 || a2 - b2 || parseFloat(b.accel) - parseFloat(a.accel);
}

// The skill for one list entry, such as 'angling', 'redShift:late' or 'own:flowery'.
function skillFor(entry) {
  const skill = SKILLS[entry.replace(/^own:|:late$/g, '')];
  return entry.endsWith(':late') ? { ...skill, delayed: true } : skill;
}

// A table of skills. Optional per row: courses (small text under the name) and delayedOn (where it comes late).
// compact: in small windows, the character goes under the skill's name instead of in its own column.
// modes: which position columns to show.
function skillRows(list, compact = false, modes = MODES) {
  const who = s => esc(s.character.replace(/\(.*\)/, v => v.replaceAll(' ', '\u00a0'))); // keeps "(New Year)" on one line
  const places = (s, m) => positions(s, m.runners) + (s.or ? '<br>' + positions(s.or, m.runners) : '');
  const conditions = s => (s.needs || !s.delayed ? `<span>${withHints(s.needs ?? '–')}</span>` : '') + (s.or ? '<br>' + withHints(s.or.needs) : '') +
    (s.delayed ? `<em>${withHints('Delayed activation' + (s.delayedOn ? ' on ' + s.delayedOn : ''))}</em>` : '');
  const name = s => esc(s.name) + (compact ? `<small class="under">${esc(s.character)}</small>` : '') + (s.courses ? `<small>${esc(s.courses)}</small>` : '');
  const whoClass = compact ? ' class="who"' : '';
  return `<table><thead><tr><th>Skill</th><th${whoClass}>Character</th><th>Accel</th>${modes.map(m => `<th>${compact ? 'Position' : `${m.name} (${m.runners})`}</th>`).join('')}<th>Other conditions</th></tr></thead>
      <tbody>${list.map(s => `<tr><th scope="row">${name(s)}</th><td${whoClass}>${who(s)}</td><td>${esc(s.accel)}</td>${modes.map(m => `<td>${places(s, m)}</td>`).join('')}<td>${conditions(s)}</td></tr>`).join('')}</tbody></table>`;
}
