import React from "react";
import { Composition, registerRoot } from "remotion";
import { BELL_TOTAL, BellShort } from "./Short";
registerRoot(() => <Composition id="BellShort" component={BellShort} durationInFrames={BELL_TOTAL} fps={30} width={1080} height={1920} />);
