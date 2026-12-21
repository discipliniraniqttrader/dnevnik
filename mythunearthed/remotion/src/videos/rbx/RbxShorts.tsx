// rbx channel shorts: RbxTinyHouse, RbxLavaFloor.
import React from "react";
import { RbxShell } from "./RbxShell";
import { TinyHouseStage, THW, TH_FRAMES, TH_KEYS } from "./tinyhouse";
import { LavaStage, LFW, LF_FRAMES, LF_KEYS } from "./lavafloor";

export const RBX_TINY_TOTAL = TH_FRAMES;
export const RBX_LAVA_TOTAL = LF_FRAMES;
const mkT = () => new TinyHouseStage(), mkL = () => new LavaStage();
export const RbxTinyHouse: React.FC = () => <RbxShell make={mkT} words={THW} keys={TH_KEYS} />;
export const RbxLavaFloor: React.FC = () => <RbxShell make={mkL} words={LFW} keys={LF_KEYS} />;
