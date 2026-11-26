import {Config} from '@remotion/cli/config';

// Required for reliable Three.js rendering in Chromium.
Config.setChromiumOpenGlRenderer('angle');
