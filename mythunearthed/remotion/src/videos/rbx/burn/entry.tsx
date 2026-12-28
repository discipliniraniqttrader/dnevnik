import React from "react";
import { Composition, registerRoot } from "remotion";
import { BurnShort, BURN_TOTAL } from "./Short";
registerRoot(() => <Composition id="BurnShort" component={BurnShort} durationInFrames={BURN_TOTAL} fps={30} width={1080} height={1920} />);
