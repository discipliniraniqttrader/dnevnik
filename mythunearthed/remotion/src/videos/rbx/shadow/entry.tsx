import React from "react";
import { Composition, registerRoot } from "remotion";
import { NightShadow, SHADOW_TOTAL } from "./Short";
registerRoot(() => <Composition id="NightShadow" component={NightShadow} durationInFrames={SHADOW_TOTAL} fps={30} width={1080} height={1920} />);
