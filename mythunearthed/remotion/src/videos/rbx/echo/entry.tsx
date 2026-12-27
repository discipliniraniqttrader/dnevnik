import React from "react";
import { Composition, registerRoot } from "remotion";
import { EchoShort, ECHO_TOTAL } from "./Short";
registerRoot(() => <Composition id="EchoShort" component={EchoShort} durationInFrames={ECHO_TOTAL} fps={30} width={1080} height={1920} />);
