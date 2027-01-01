import { Config } from '@remotion/cli/config';
import { enableTailwind } from '@remotion/tailwind-v4';
import { browserExecutable } from './tools/browser';

Config.overrideBundlerConfig(enableTailwind);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(96);
Config.setConcurrency(4);
Config.setCrf(16);
if (browserExecutable) Config.setBrowserExecutable(browserExecutable);
