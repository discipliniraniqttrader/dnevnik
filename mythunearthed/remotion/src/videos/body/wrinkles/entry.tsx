import React from "react";
import { Composition, registerRoot } from "remotion";
import { WrinkleShort, WRINKLE_TOTAL } from "./Short";
registerRoot(() => <Composition id="WrinkleShort" component={WrinkleShort} durationInFrames={WRINKLE_TOTAL} fps={30} width={1080} height={1920} />);
