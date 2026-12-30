import React from "react";
import { Composition, registerRoot } from "remotion";
import { LiftShort, LIFT_TOTAL } from "./Short";
registerRoot(() => <Composition id="LiftShort" component={LiftShort} durationInFrames={LIFT_TOTAL} fps={30} width={1080} height={1920} />);
