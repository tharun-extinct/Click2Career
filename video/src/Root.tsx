import {Composition} from 'remotion';
import {MoonTidalLock} from './MoonTidalLock';

export const Root: React.FC = () => (
  <Composition
    id="MoonTidalLock"
    component={MoonTidalLock}
    durationInFrames={1710}
    fps={30}
    width={1920}
    height={1080}
  />
);
