// npx tsx tools/hr/cuts.ts  -> JSON {name: {cuts: [s...], T: {...frames}}} for the HR episodes that compile (hannibal added once rebuilt)
import { HC_CUTS, T as HT } from "../../src/videos/history/hypocaust";
import { YK_CUTS, T as YT } from "../../src/videos/history/yakhchal";
const r = (a: number[]) => a.filter((x, i, A) => A.indexOf(x) === i).sort((x, y) => x - y).map((x) => +(x / 30).toFixed(3));
console.log(JSON.stringify({ hr_hypocaust: { cuts: r(HC_CUTS()), T: HT }, hr_yakhchal: { cuts: r(YK_CUTS()), T: YT } }));
