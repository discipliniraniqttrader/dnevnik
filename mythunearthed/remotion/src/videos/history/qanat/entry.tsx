import React from "react";
import { Composition, registerRoot } from "remotion";
import { QANAT_TOTAL, QanatShort } from "./Short";
registerRoot(() => <Composition id="QanatShort" component={QanatShort} durationInFrames={QANAT_TOTAL} fps={30} width={1080} height={1920} />);
