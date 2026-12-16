import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 1 });

export const EASE = {
  precise: 'power2.inOut',
  expo: 'expo.out',
} as const;

export { gsap, ScrollTrigger };
