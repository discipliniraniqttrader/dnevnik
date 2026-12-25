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
import { BoxMountainStage, BMW, BM_FRAMES, BM_KEYS } from "./boxmountain";
export const RBX_BOX_TOTAL = BM_FRAMES;
const mkB = () => new BoxMountainStage();
export const RbxBoxMountain: React.FC = () => <RbxShell make={mkB} words={BMW} keys={BM_KEYS} v2 />;
import { BallPitStage, BPW, BP_FRAMES, BP_KEYS } from "./ballpit";
export const RBX_BALL_TOTAL = BP_FRAMES;
const mkP = () => new BallPitStage();
export const RbxBallPit: React.FC = () => <RbxShell make={mkP} words={BPW} keys={BP_KEYS} v2 />;
export const RbxBallPitClean: React.FC = () => <RbxShell make={mkP} words={[]} keys={BP_KEYS} v2 />;
import { WishSheepStage, WSW, WS_FRAMES, WS_KEYS } from "./wishsheep";
export const RBX_WISH_TOTAL = WS_FRAMES;
const mkW = () => new WishSheepStage();
export const RbxWishSheep: React.FC = () => <RbxShell make={mkW} words={WSW} keys={WS_KEYS} v2 />;
export const RbxWishSheepNV: React.FC = () => <RbxShell make={mkW} words={WSW} keys={WS_KEYS} v2 nv />;
export const RbxWishSheepClean: React.FC = () => <RbxShell make={mkW} words={[]} keys={WS_KEYS} v2 />;
import { BalloonBoyStage, BBW, BB_FRAMES, BB_KEYS } from "./balloonboy";
export const RBX_BALLOON_TOTAL = BB_FRAMES;
const mkBB = () => new BalloonBoyStage();
export const RbxBalloonBoyNV: React.FC = () => <RbxShell make={mkBB} words={BBW} keys={BB_KEYS} v2 nv />;
// QA sheet: one frame every 0.5 s (frame k of this composition = frame 15k of the episode)
export const RbxBalloonBoyQA: React.FC = () => <RbxShell make={mkBB} words={BBW} keys={BB_KEYS} v2 nv fmul={15} />;
