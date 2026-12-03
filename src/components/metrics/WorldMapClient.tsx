'use client';

import dynamic from 'next/dynamic';
import type { WorldMapProps } from './WorldMap';

// Load the map on the client only. react-simple-maps ships an ESM file without
// a module type declaration, which breaks Node's loaders when it is imported
// from the server bundle.
export const WorldMap = dynamic<WorldMapProps>(
  () => import('./WorldMap').then(module => module.WorldMap),
  { ssr: false },
);
