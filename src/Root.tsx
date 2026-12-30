import React from 'react';
import { Composition } from 'remotion';
import { EPISODES_REGISTRY } from './episodesRegistry';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {EPISODES_REGISTRY.map((ep) => (
        <Composition
          key={ep.id}
          id={ep.id}
          component={ep.component}
          durationInFrames={ep.durationInFrames}
          fps={ep.fps}
          width={ep.width}
          height={ep.height}
          defaultProps={ep.defaultProps}
        />
      ))}
    </>
  );
};
