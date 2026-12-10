import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/**
 * Screen registry — one entry per Figma frame in "Section 7" (node 395:13920).
 * Order = main flow order. `next` overrides the default "next entry" navigation.
 * `props` lets one screen component render several Figma variants.
 */
export interface ScreenEntry {
  id: string;
  title: string;
  group: string;
  /** Figma node id of the source frame */
  figma: string;
  component: LazyExoticComponent<ComponentType<any>>;
  props?: Record<string, unknown>;
  next?: string;
  /** variant screens are listed in the sidebar but skipped by the default "next" flow */
  variant?: boolean;
}

const Welcome = lazy(() => import('../screens/onboarding/Welcome'));
const NameInput = lazy(() => import('../screens/onboarding/NameInput'));
const Interstitial = lazy(() => import('../screens/interstitials/Interstitial'));
const Location = lazy(() => import('../screens/onboarding/Location'));
const PhotoUpload = lazy(() => import('../screens/onboarding/PhotoUpload'));
const PhotoCheck = lazy(() => import('../screens/onboarding/PhotoCheck'));
const AiProfile = lazy(() => import('../screens/onboarding/AiProfile'));
const Analyzing = lazy(() => import('../screens/analyzing/Analyzing'));
const AnalysisReady = lazy(() => import('../screens/analyzing/AnalysisReady'));
const FaceAnalysis = lazy(() => import('../screens/analysis/FaceAnalysis'));
const HairAnalysis = lazy(() => import('../screens/analysis/HairAnalysis'));
const LengthCondition = lazy(() => import('../screens/analysis/LengthCondition'));
const HairstyleDetail = lazy(() => import('../screens/hairstyles/HairstyleDetail'));
const HairstyleResult = lazy(() => import('../screens/hairstyles/HairstyleResult'));

const G = {
  onboarding: '1 · Onboarding',
  analyzing: '2 · Analyzing',
  analysis: '3 · Analysis reports',
  best: '4 · Best hairstyle',
  more: '5 · More styles',
};

export const screens: ScreenEntry[] = [
  // ── Onboarding
  { id: 'welcome', title: 'Welcome', group: G.onboarding, figma: '395:13075', component: Welcome },
  { id: 'name-empty', title: 'Name · empty', group: G.onboarding, figma: '395:12798', component: NameInput, props: { variant: 'empty' } },
  { id: 'name', title: 'Name · filled', group: G.onboarding, figma: '395:12823', component: NameInput, props: { variant: 'filled' }, variant: true },
  { id: 'interstitial-cover', title: 'Interstitial · cover', group: G.onboarding, figma: '395:13217', component: Interstitial, props: { variant: 'onboarding-cover' } },
  { id: 'location', title: 'Location — confirm city', group: G.onboarding, figma: '395:13098', component: Location },
  { id: 'photo', title: 'AI avatar — looks like you?', group: G.onboarding, figma: '395:12848', component: PhotoUpload },
  { id: 'photo-check', title: 'Photo check', group: G.onboarding, figma: '395:13685', component: PhotoCheck, props: { variant: 'filled' }, variant: true },
  { id: 'photo-check-empty', title: 'Photo check · empty', group: G.onboarding, figma: '395:13808', component: PhotoCheck, props: { variant: 'empty' }, variant: true },
  { id: 'ai-profile-empty', title: 'AI profile · empty', group: G.onboarding, figma: '395:13153', component: AiProfile, variant: true },

  // ── Analyzing
  { id: 'analyzing', title: 'Analyzing (full scan)', group: G.analyzing, figma: '395:12879', component: Analyzing, props: { startStep: 0 } },
  { id: 'analyzing-eyes', title: 'Analyzing · eyes', group: G.analyzing, figma: '395:12879', component: Analyzing, props: { startStep: 1 }, variant: true },
  { id: 'analyzing-nose', title: 'Analyzing · nose', group: G.analyzing, figma: '395:12913', component: Analyzing, props: { startStep: 2 }, variant: true },
  { id: 'analyzing-chin', title: 'Analyzing · chin & jaw', group: G.analyzing, figma: '395:12947', component: Analyzing, props: { startStep: 3 }, variant: true },
  { id: 'analyzing-done', title: 'Analyzing · all done', group: G.analyzing, figma: '395:12981', component: Analyzing, props: { startStep: 4 }, variant: true },
  { id: 'analysis-ready', title: 'Analysis ready', group: G.analyzing, figma: '395:13015', component: AnalysisReady },

  // ── Analysis reports
  { id: 'face', title: 'Face analysis', group: G.analysis, figma: '327:11353', component: FaceAnalysis, props: { variant: 'full' } },
  { id: 'face-summary', title: 'Face analysis · summary', group: G.analysis, figma: '366:5773', component: FaceAnalysis, props: { variant: 'summary' }, variant: true },
  { id: 'hair', title: 'Hair analysis', group: G.analysis, figma: '354:5874', component: HairAnalysis, props: { variant: 'full' } },
  { id: 'hair-summary', title: 'Hair analysis · summary', group: G.analysis, figma: '366:5915', component: HairAnalysis, props: { variant: 'summary' }, variant: true },
  { id: 'length', title: 'Length & condition', group: G.analysis, figma: '358:5649', component: LengthCondition, props: { variant: 'full' } },
  { id: 'length-summary', title: 'Length & condition · summary', group: G.analysis, figma: '366:6082', component: LengthCondition, props: { variant: 'summary' }, variant: true },

  // ── Best hairstyle (Textured collarbone lob)
  { id: 'best', title: 'Best hairstyle', group: G.best, figma: '360:5667', component: HairstyleDetail, props: { styleId: 'lob', angle: 'front', hero: true } },
  { id: 'best-front', title: 'Lob · Front', group: G.best, figma: '361:5667', component: HairstyleDetail, props: { styleId: 'lob', angle: 'front' }, variant: true },
  { id: 'best-angle', title: 'Lob · Angle', group: G.best, figma: '361:5730', component: HairstyleDetail, props: { styleId: 'lob', angle: 'angle' }, variant: true },
  { id: 'best-side', title: 'Lob · Side', group: G.best, figma: '361:5793', component: HairstyleDetail, props: { styleId: 'lob', angle: 'side' }, variant: true },
  { id: 'best-back', title: 'Lob · Back', group: G.best, figma: '361:5856', component: HairstyleDetail, props: { styleId: 'lob', angle: 'back' }, variant: true },
  { id: 'best-side-missing', title: 'Lob · Side · photo missing', group: G.best, figma: '400:6001', component: HairstyleDetail, props: { styleId: 'lob', angle: 'side', state: 'missing' }, variant: true },
  { id: 'best-side-generating', title: 'Lob · Side · generating', group: G.best, figma: '400:6107', component: HairstyleDetail, props: { styleId: 'lob', angle: 'side', state: 'generating' }, variant: true },
  { id: 'best-liked', title: 'Poll · liked', group: G.best, figma: '373:5809', component: HairstyleDetail, props: { styleId: 'lob', angle: 'front', hero: true, rating: 'like' }, variant: true },
  { id: 'best-disliked', title: 'Poll · disliked → reason sheet', group: G.best, figma: '373:5893', component: HairstyleDetail, props: { styleId: 'lob', angle: 'front', hero: true, rating: 'dislike', sheetOpen: true }, variant: true },

  // ── More styles
  { id: 'more-styles', title: 'More styles — interstitial', group: G.more, figma: '363:5774', component: Interstitial, props: { variant: 'more-styles' } },
  { id: 'result-bob', title: 'Result · Blunt bob', group: G.more, figma: '395:12384', component: HairstyleResult, props: { styleId: 'bob' } },
  { id: 'result-lilac', title: 'Result · Lilac curls', group: G.more, figma: '395:12424', component: HairstyleResult, props: { styleId: 'lilac' }, variant: true },
  { id: 'result-pixie', title: 'Result · Silver pixie', group: G.more, figma: '395:12464', component: HairstyleResult, props: { styleId: 'pixie' }, variant: true },
  ...(['bob', 'lilac', 'pixie'] as const).flatMap((styleId) => {
    const nodes = {
      bob: { front: '398:5857', angle: '398:6067', side: '398:6277', back: '398:6487', missing: '400:6201', generating: '400:6353', name: 'Blunt bob' },
      lilac: { front: '398:6697', angle: '398:6907', side: '398:7117', back: '398:7327', missing: '400:6493', generating: '400:6645', name: 'Lilac curls' },
      pixie: { front: '398:7537', angle: '398:7747', side: '398:7957', back: '398:8167', missing: '400:6785', generating: '400:6937', name: 'Silver pixie' },
    }[styleId];
    return [
      ...(['front', 'angle', 'side', 'back'] as const).map((angle, i) => ({
        id: `${styleId}-${angle}`,
        title: `${nodes.name} · ${angle[0].toUpperCase()}${angle.slice(1)}`,
        group: G.more,
        figma: nodes[angle],
        component: HairstyleDetail,
        props: { styleId, angle },
        variant: i > 0,
      })),
      { id: `${styleId}-side-missing`, title: `${nodes.name} · Side · photo missing`, group: G.more, figma: nodes.missing, component: HairstyleDetail, props: { styleId, angle: 'side', state: 'missing' }, variant: true },
      { id: `${styleId}-side-generating`, title: `${nodes.name} · Side · generating`, group: G.more, figma: nodes.generating, component: HairstyleDetail, props: { styleId, angle: 'side', state: 'generating' }, variant: true },
    ];
  }),
  { id: 'what-to-skip', title: 'What to skip — interstitial', group: G.more, figma: '403:6103', component: Interstitial, props: { variant: 'what-to-skip' }, next: 'ai-profile-empty' },
];

/** main-flow neighbours (variants skipped) */
export function nextMainScreen(id: string): string | undefined {
  const idx = screens.findIndex((s) => s.id === id);
  if (screens[idx]?.next) return screens[idx].next;
  for (let i = idx + 1; i < screens.length; i++) if (!screens[i].variant) return screens[i].id;
  return undefined;
}
