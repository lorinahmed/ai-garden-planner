'use client';

import dynamic from 'next/dynamic';

// Import GardenCanvas with no SSR to avoid window reference errors
const GardenCanvas = dynamic(() => import('@/components/GardenCanvas'), {
  ssr: false,
});

export default function Home() {
  return <GardenCanvas />;
}
