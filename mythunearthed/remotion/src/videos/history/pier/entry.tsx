import React from "react";
import { Composition, registerRoot } from "remotion";
import { PIER_TOTAL, PierShort } from "./Short";
registerRoot(() => <Composition id="PierShort" component={PierShort} durationInFrames={PIER_TOTAL} fps={30} width={1080} height={1920} />);
