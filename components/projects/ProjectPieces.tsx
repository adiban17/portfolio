"use client";

// Each project page shows one interactive piece. They all live on the same
// route, so imported normally they'd share one file and every project page would
// download all five. Loaded this way, a page downloads only the piece it shows.
// They are still prerendered on the server, so nothing changes on screen.

import dynamic from "next/dynamic";

export const QuorumSteps = dynamic(() => import("./QuorumSteps").then((m) => m.QuorumSteps));
export const WorldModelFrames = dynamic(() => import("./WorldModelFrames").then((m) => m.WorldModelFrames));
export const RobotClips = dynamic(() => import("./RobotClips").then((m) => m.RobotClips));
export const PongPlay = dynamic(() => import("./PongPlay").then((m) => m.PongPlay));
export const ModGrid = dynamic(() => import("./ModGrid").then((m) => m.ModGrid));
