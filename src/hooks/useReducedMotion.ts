import { REDUCED_MOTION_QUERY } from '@/animations/reducedMotion';
import { useMediaQuery } from './useMediaQuery';

export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY);
