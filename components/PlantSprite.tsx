'use client';

import React from 'react';
import { Image, Circle, Text } from 'react-konva';
import useImage from 'use-image';
import { Plant } from '@/types/garden';

interface PlantSpriteProps {
  plant: Plant;
  scale: number;
  pixelsPerMeter: number;
}

export default function PlantSprite({ plant, scale, pixelsPerMeter }: PlantSpriteProps) {
  const spriteUrl = `/tree-sprites/${plant.plantType}.png`;
  const [image, status] = useImage(spriteUrl);

  // Calculate canopy size based on mature size in meters
  // For trees, use maturitySize (in meters) converted to pixels
  // For smaller plants, use the size property (already in pixels)
  const isTree = plant.properties.maturitySize && plant.properties.maturitySize >= 3;
  const canopyDiameterInPixels = isTree
    ? (plant.properties.maturitySize! * pixelsPerMeter) // Full diameter in pixels
    : (plant.properties.size * 2); // Small plants use size property

  // If image is loading or failed, show fallback
  if (status === 'loading' || !image) {
    return (
      <React.Fragment>
        {/* Fallback: colored circle */}
        <Circle
          x={plant.position.x}
          y={plant.position.y}
          radius={canopyDiameterInPixels / 2}
          fill={plant.properties.color}
          opacity={0.4}
        />
        <Circle
          x={plant.position.x}
          y={plant.position.y}
          radius={(canopyDiameterInPixels / 2) * 0.6}
          fill={plant.properties.color}
          opacity={0.6}
        />
        <Circle
          x={plant.position.x}
          y={plant.position.y}
          radius={4}
          fill="#78350f"
        />
        <Text
          x={plant.position.x - (canopyDiameterInPixels / 2)}
          y={plant.position.y - (canopyDiameterInPixels / 2) - 15}
          text={plant.plantType}
          fontSize={12}
          fill="#000"
          fontStyle="bold"
        />
      </React.Fragment>
    );
  }

  // Image loaded successfully - render sprite at true scale
  const imageSize = canopyDiameterInPixels;

  return (
    <React.Fragment>
      <Image
        image={image}
        x={plant.position.x - imageSize / 2}
        y={plant.position.y - imageSize / 2}
        width={imageSize}
        height={imageSize}
        opacity={0.9}
      />
      {/* Label */}
      <Text
        x={plant.position.x - imageSize / 2}
        y={plant.position.y - imageSize / 2 - 15}
        text={plant.plantType.replace('_', ' ')}
        fontSize={12}
        fill="#000"
        fontStyle="bold"
      />
    </React.Fragment>
  );
}
