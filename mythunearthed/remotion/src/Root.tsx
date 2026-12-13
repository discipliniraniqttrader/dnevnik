// Composition registry (rebuilt 13.12.2026 after the container loss). Only the History Reloaded shorts whose sources survived are listed.
// HistoryHannibalShort is left out until src/videos/history/hannibalrock.ts is rebuilt (see recovery/hannibalrock_fragments.txt).
import React from "react";
import { Composition } from "remotion";
import { HistoryHypocaustShort, HR_HYPOCAUST_TOTAL } from "./videos/history/HistoryHypocaustShort";
import { HRCharTest } from "./videos/history/CharTest";
import { HistoryYakhchalShort, HR_YAKHCHAL_TOTAL } from "./videos/history/HistoryYakhchalShort";

const V = { width: 1080, height: 1920, fps: 30 } as const;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HistoryHypocaustShort" component={HistoryHypocaustShort} durationInFrames={HR_HYPOCAUST_TOTAL} {...V} />
    <Composition id="HistoryYakhchalShort" component={HistoryYakhchalShort} durationInFrames={HR_YAKHCHAL_TOTAL} {...V} />
    <Composition id="HRCharTest" component={HRCharTest} durationInFrames={40} {...V} />
  </>
);
