import { useRef } from 'react';
import { useReveal } from '@/animations/useReveal';
import { HomeHero } from '@/widgets/home/HomeHero';
import { StatsStrip } from '@/widgets/home/StatsStrip';
import { CarIntro } from '@/widgets/home/CarIntro';
import { EngineTeaser } from '@/widgets/home/EngineTeaser';
import { Album } from '@/widgets/home/Album';
import { Craftsmanship } from '@/widgets/home/Craftsmanship';
import { Heritage } from '@/widgets/home/Heritage';
import { FinalPanorama } from '@/widgets/home/FinalPanorama';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function HomePage() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  usePageTitle();
  return (
    <div ref={root}>
      <HomeHero />
      <StatsStrip />
      <CarIntro />
      <EngineTeaser />
      <Album />
      <Craftsmanship />
      <Heritage />
      <FinalPanorama />
    </div>
  );
}
