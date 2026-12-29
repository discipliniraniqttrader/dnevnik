import React from "react";
import { Composition, registerRoot } from "remotion";
import { SilentShort, SILENT_TOTAL } from "./Short";
registerRoot(() => <Composition id="SilentShort" component={SilentShort} durationInFrames={SILENT_TOTAL} fps={30} width={1080} height={1920} />);
