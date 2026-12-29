import React from "react";
import { Composition, registerRoot } from "remotion";
import { FloaterShort, FLOATER_TOTAL } from "./Short";
registerRoot(() => <Composition id="FloaterShort" component={FloaterShort} durationInFrames={FLOATER_TOTAL} fps={30} width={1080} height={1920} />);
