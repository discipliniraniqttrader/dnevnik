import React from "react";
import { Composition, registerRoot } from "remotion";
import { GATE_TOTAL, GateShort } from "./Short";
registerRoot(() => <Composition id="GateShort" component={GateShort} durationInFrames={GATE_TOTAL} fps={30} width={1080} height={1920} />);
