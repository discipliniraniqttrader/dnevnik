// Composition registry (rebuilt 13.12.2026 after the container loss). Only the History Reloaded shorts whose sources survived are listed.
import React from "react";
import { Composition } from "remotion";
import { HistoryHypocaustShort, HR_HYPOCAUST_TOTAL } from "./videos/history/HistoryHypocaustShort";
import { HistoryHannibalShort, HR_HANNIBAL_TOTAL } from "./videos/history/HistoryHannibalShort";
import { HRCharTest, HRElephantTest } from "./videos/history/CharTest";
import { HistoryCraneShort, HR_CRANE_TOTAL } from "./videos/history/HistoryCraneShort";
import { HistoryTrebuchetShort, HR_TREBUCHET_TOTAL } from "./videos/history/HistoryTrebuchetShort";
import { HistoryEgyptLockShort, HR_EGYPTLOCK_TOTAL } from "./videos/history/HistoryEgyptLockShort";
import { HistoryArchimedesShort, HR_ARCHSCREW_TOTAL } from "./videos/history/HistoryArchimedesShort";
import { HistoryBouncingBombShort, HR_BOUNCEBOMB_TOTAL } from "./videos/history/HistoryBouncingBombShort";
import { HistoryIronSwordShort, HR_IRONSWORD_TOTAL } from "./videos/history/HistoryIronSwordShort";
import { HistoryDugoutShort, HR_DUGOUT_TOTAL } from "./videos/history/HistoryDugoutShort";
import { HistoryWolfShort, HR_WOLF_TOTAL } from "./videos/history/HistoryWolfShort";
import { HistoryBearShort, HR_BEAR_TOTAL } from "./videos/history/HistoryBearShort";
import { HistoryLavaShort, HR_LAVA_TOTAL } from "./videos/history/HistoryLavaShort";
import { HistoryPirateShort, HR_PIRATE_TOTAL } from "./videos/history/HistoryPirateShort";
import { HistoryBisonShort, HR_BISON_TOTAL } from "./videos/history/HistoryBisonShort";
import { HistorySnowShort, HR_SNOW_TOTAL } from "./videos/history/HistorySnowShort";
import { HistoryFireShort, HR_FIRE_TOTAL } from "./videos/history/HistoryFireShort";
import { HistoryFishShort, HR_FISH_TOTAL } from "./videos/history/HistoryFishShort";
import { HistoryCoolerShort, HR_COOLER_TOTAL } from "./videos/history/HistoryCoolerShort";
import { HistoryFilterShort, HR_FILTER_TOTAL } from "./videos/history/HistoryFilterShort";
import { HistoryDewShort, HR_DEW_TOTAL } from "./videos/history/HistoryDewShort";
import { HistorySnowshoeShort, HR_SNOWSHOE_TOTAL } from "./videos/history/HistorySnowshoeShort";
import { HistoryIceShort, HR_ICE_TOTAL } from "./videos/history/HistoryIceShort";
import { HistoryLeanToShort, HR_LEANTO_TOTAL } from "./videos/history/HistoryLeanToShort";
import { HistoryMulberryShort, HR_MULBERRY_TOTAL } from "./videos/history/HistoryMulberryShort";
import { HistorySubmarineShort, HR_SUBMARINE_TOTAL } from "./videos/history/HistorySubmarineShort";
import { HistoryYakhchalShort, HR_YAKHCHAL_TOTAL } from "./videos/history/HistoryYakhchalShort";
import { RbxTinyHouse, RbxLavaFloor, RbxBoxMountain, RbxBallPit, RbxBallPitClean, RbxWishSheep, RbxWishSheepNV, RbxBalloonBoyNV, RbxBalloonBoyQA, RBX_BALLOON_TOTAL, RbxWishSheepClean, RBX_WISH_TOTAL, RBX_TINY_TOTAL, RBX_LAVA_TOTAL, RBX_BOX_TOTAL, RBX_BALL_TOTAL } from "./videos/rbx/RbxShorts";

const V = { width: 1080, height: 1920, fps: 30 } as const;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HistoryHypocaustShort" component={HistoryHypocaustShort} durationInFrames={HR_HYPOCAUST_TOTAL} {...V} />
    <Composition id="HistoryYakhchalShort" component={HistoryYakhchalShort} durationInFrames={HR_YAKHCHAL_TOTAL} {...V} />
    <Composition id="HistoryHannibalShort" component={HistoryHannibalShort} durationInFrames={HR_HANNIBAL_TOTAL} {...V} />
    <Composition id="HistoryCraneShort" component={HistoryCraneShort} durationInFrames={HR_CRANE_TOTAL} {...V} />
    <Composition id="HistoryTrebuchetShort" component={HistoryTrebuchetShort} durationInFrames={HR_TREBUCHET_TOTAL} {...V} />
    <Composition id="HistoryEgyptLockShort" component={HistoryEgyptLockShort} durationInFrames={HR_EGYPTLOCK_TOTAL} {...V} />
    <Composition id="HistoryArchimedesShort" component={HistoryArchimedesShort} durationInFrames={HR_ARCHSCREW_TOTAL} {...V} />
    <Composition id="HistoryBouncingBombShort" component={HistoryBouncingBombShort} durationInFrames={HR_BOUNCEBOMB_TOTAL} {...V} />
    <Composition id="HistoryIronSwordShort" component={HistoryIronSwordShort} durationInFrames={HR_IRONSWORD_TOTAL} {...V} />
    <Composition id="HistoryDugoutShort" component={HistoryDugoutShort} durationInFrames={HR_DUGOUT_TOTAL} {...V} />
    <Composition id="HistoryWolfShort" component={HistoryWolfShort} durationInFrames={HR_WOLF_TOTAL} {...V} />
    <Composition id="HistoryBearShort" component={HistoryBearShort} durationInFrames={HR_BEAR_TOTAL} {...V} />
    <Composition id="HistoryLavaShort" component={HistoryLavaShort} durationInFrames={HR_LAVA_TOTAL} {...V} />
    <Composition id="HistoryPirateShort" component={HistoryPirateShort} durationInFrames={HR_PIRATE_TOTAL} {...V} />
    <Composition id="HistoryBisonShort" component={HistoryBisonShort} durationInFrames={HR_BISON_TOTAL} {...V} />
    <Composition id="HistorySnowShort" component={HistorySnowShort} durationInFrames={HR_SNOW_TOTAL} {...V} />
    <Composition id="HistoryFireShort" component={HistoryFireShort} durationInFrames={HR_FIRE_TOTAL} {...V} />
    <Composition id="HistoryFishShort" component={HistoryFishShort} durationInFrames={HR_FISH_TOTAL} {...V} />
    <Composition id="HistoryCoolerShort" component={HistoryCoolerShort} durationInFrames={HR_COOLER_TOTAL} {...V} />
    <Composition id="HistoryFilterShort" component={HistoryFilterShort} durationInFrames={HR_FILTER_TOTAL} {...V} />
    <Composition id="HistoryDewShort" component={HistoryDewShort} durationInFrames={HR_DEW_TOTAL} {...V} />
    <Composition id="HistorySnowshoeShort" component={HistorySnowshoeShort} durationInFrames={HR_SNOWSHOE_TOTAL} {...V} />
    <Composition id="HistoryIceShort" component={HistoryIceShort} durationInFrames={HR_ICE_TOTAL} {...V} />
    <Composition id="HistoryLeanToShort" component={HistoryLeanToShort} durationInFrames={HR_LEANTO_TOTAL} {...V} />
    <Composition id="HistoryMulberryShort" component={HistoryMulberryShort} durationInFrames={HR_MULBERRY_TOTAL} {...V} />
    <Composition id="HistorySubmarineShort" component={HistorySubmarineShort} durationInFrames={HR_SUBMARINE_TOTAL} {...V} />
    <Composition id="HRElephantTest" component={HRElephantTest} durationInFrames={10} {...V} />
    <Composition id="HRCharTest" component={HRCharTest} durationInFrames={40} {...V} />
    <Composition id="RbxTinyHouse" component={RbxTinyHouse} durationInFrames={RBX_TINY_TOTAL} {...V} />
    <Composition id="RbxLavaFloor" component={RbxLavaFloor} durationInFrames={RBX_LAVA_TOTAL} {...V} />
    <Composition id="RbxBoxMountain" component={RbxBoxMountain} durationInFrames={RBX_BOX_TOTAL} {...V} />
    <Composition id="RbxBallPit" component={RbxBallPit} durationInFrames={RBX_BALL_TOTAL} {...V} />
    <Composition id="RbxBallPitClean" component={RbxBallPitClean} durationInFrames={RBX_BALL_TOTAL} {...V} />
    <Composition id="RbxWishSheep" component={RbxWishSheep} durationInFrames={RBX_WISH_TOTAL} {...V} />
    <Composition id="RbxWishSheepClean" component={RbxWishSheepClean} durationInFrames={RBX_WISH_TOTAL} {...V} />
    <Composition id="RbxWishSheepNV" component={RbxWishSheepNV} durationInFrames={RBX_WISH_TOTAL} {...V} />
    <Composition id="RbxBalloonBoyNV" component={RbxBalloonBoyNV} durationInFrames={RBX_BALLOON_TOTAL} {...V} />
    <Composition id="RbxBalloonBoyQA" component={RbxBalloonBoyQA} durationInFrames={Math.ceil(RBX_BALLOON_TOTAL / 15)} {...V} />
  </>
);
