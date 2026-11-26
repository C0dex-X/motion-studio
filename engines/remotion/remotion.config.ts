import { Config } from "@remotion/cli/config";

// WebGL (Three.js / R3F) needs a real GL backend. "angle" works on Windows GPUs;
// use "swangle" on machines with no GPU.
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
