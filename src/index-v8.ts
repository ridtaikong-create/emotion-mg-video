import React from 'react';
import { registerRoot } from 'remotion';
import { V8FullComposition, V8VisualComposition } from './RootV8';

const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(V8FullComposition),
  React.createElement(V8VisualComposition),
);

registerRoot(Root);
