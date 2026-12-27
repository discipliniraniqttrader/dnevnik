import React from "react";
import { Composition, registerRoot } from "remotion";
import { GiantShort, GIANT_TOTAL } from "./Short";
registerRoot(() => <Composition id="GiantShort" component={GiantShort} durationInFrames={GIANT_TOTAL} fps={30} width={1080} height={1920} />);
