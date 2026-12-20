// npx tsx tools/hr/cuts.ts > tools/hr/work/cuts.json  -> {name: {cuts: [s...], T: {...frames}}} for the HR episodes
import { HC_CUTS, T as HT } from "../../src/videos/history/hypocaust";
import { HN_CUTS, T as NT } from "../../src/videos/history/hannibalrock";
import { YK_CUTS, T as YT } from "../../src/videos/history/yakhchal";
import { BB_CUTS, BB_FAILS, T as BBT } from "../../src/videos/history/bombbuild";
import { AS_CUTS, AS_FAILS, T as AST } from "../../src/videos/history/screwbuild";
import { CR_CUTS, CR_FAILS, T as CT } from "../../src/videos/history/cranebuild";
import { TB_CUTS, TB_FAILS, T as TBT } from "../../src/videos/history/trebbuild";
import { EL_CUTS, EL_FAILS, T as ELT } from "../../src/videos/history/lockbuild";
import { SB_CUTS, SB_FAILS, T as SBT } from "../../src/videos/history/HistorySubmarineShort";
import { IS_CUTS, IS_FAILS, T as IST } from "../../src/videos/history/swordbuild";
import { DF_CUTS, DF_FAILS, T as DFT } from "../../src/videos/history/dugoutbuild";
import { WP_CUTS, WP_FAILS, T as WPT } from "../../src/videos/history/wolfbuild";
import { WP_CUTS, WP_FAILS, T as WPT } from "../../src/videos/history/wolfbuild";
import { BH_CUTS, BH_FAILS, T as BHT } from "../../src/videos/history/bearbuild";
import { LV_CUTS, LV_FAILS, T as LVT } from "../../src/videos/history/lavabuild";
import { MB_CUTS, MB_FAILS, T as MBT } from "../../src/videos/history/mulberrybuild";
const r = (a: number[]) => a.filter((x, i, A) => A.indexOf(x) === i).sort((x, y) => x - y).map((x) => +(x / 30).toFixed(3));
console.log(JSON.stringify({ hr_hypocaust: { cuts: r(HC_CUTS()), T: HT }, hr_hannibal_rock: { cuts: r(HN_CUTS()), T: NT }, hr_yakhchal: { cuts: r(YK_CUTS()), T: YT }, hr_treadwheel_crane: { cuts: r(CR_CUTS()), fails: r(CR_FAILS()), T: CT }, hr_trebuchet: { cuts: r(TB_CUTS()), fails: r(TB_FAILS()), T: TBT }, hr_egypt_lock: { cuts: r(EL_CUTS()), fails: r(EL_FAILS()), T: ELT }, hr_archimedes_screw: { cuts: r(AS_CUTS()), fails: r(AS_FAILS()), T: AST }, hr_bouncing_bomb: { cuts: r(BB_CUTS()), fails: r(BB_FAILS()), T: BBT }, hr_submarine: { cuts: r(SB_CUTS()), fails: r(SB_FAILS()), T: SBT }, hr_iron_sword: { cuts: r(IS_CUTS()), fails: r(IS_FAILS()), T: IST }, hr_mulberry: { cuts: r(MB_CUTS()), fails: r(MB_FAILS()), T: MBT }, hr_dugout_flood: { cuts: r(DF_CUTS()), fails: r(DF_FAILS()), T: DFT }, hr_wolf_palisade: { cuts: r(WP_CUTS()), fails: r(WP_FAILS()), T: WPT }, hr_bear_honey: { cuts: r(BH_CUTS()), fails: r(BH_FAILS()), T: BHT }, hr_lava_village: { cuts: r(LV_CUTS()), fails: r(LV_FAILS()), T: LVT } }));
