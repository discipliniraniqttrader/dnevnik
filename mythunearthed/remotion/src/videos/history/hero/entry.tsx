// stand-alone entry so the hero cut bundles without the whole Root
import React from "react";
import { Composition, registerRoot } from "remotion";
import { HERO_TOTAL, LeanToHero } from "./HeroShort";
registerRoot(() => <Composition id="LeanToHero" component={LeanToHero} durationInFrames={HERO_TOTAL} fps={30} width={1080} height={1920} />);
