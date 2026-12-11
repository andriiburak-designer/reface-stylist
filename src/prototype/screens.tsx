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
  /** entries with the same layerKey stay one mounted screen when moving between them (no remount, no entrance) */
  layerKey?: string;
}

const FunnelUpload = lazy(() => import('../screens/funnel/FunnelUpload'));
const FunnelLoading = lazy(() => import('../screens/funnel/FunnelLoading'));
const FunnelPaywall = lazy(() => import('../screens/funnel/FunnelPaywall'));
const FunnelUpsell = lazy(() => import('../screens/funnel/FunnelUpsell'));
const FunnelActivate = lazy(() => import('../screens/funnel/FunnelActivate'));
const AvatarProcessing = lazy(() => import('../screens/analyzing/AvatarProcessing'));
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
const AvoidGrid = lazy(() => import('../screens/avoid/AvoidGrid'));
const AvoidCarousel = lazy(() => import('../screens/avoid/AvoidCarousel'));
const ColorType = lazy(() => import('../screens/style/ColorType'));
const StyleReports = lazy(() => import('../screens/style/Reports'));
const LookBook = lazy(() => import('../screens/wrap/LookBook'));
const NewLooks = lazy(() => import('../screens/wrap/NewLooks'));
const Profile = lazy(() => import('../screens/wrap/Profile'));

/** recent row of the "Add photo" sheet (Figma 441:15372); same files as PhotoPicker's DEMO_RECENTS */
const DEMO_RECENTS = ['g3', 'g2', 'g5', 'g4'].map((n) => `${import.meta.env.BASE_URL}assets/figma/picker/${n}.jpg`);

const G = {
  funnel: '0 · Web funnel',
  onboarding: '1 · Onboarding',
  analyzing: '2 · Analyzing',
  analysis: '3 · Analysis reports',
  best: '4 · Best hairstyle',
  more: '5 · More styles',
  avoid: '6 · Styles to avoid',
  colors: '7 · Colors & makeup',
  wrap: '8 · Look book & profile',
};

export const screens: ScreenEntry[] = [
  // ── Web funnel (Figma Section 4, 176:3797) — runs in the browser before the app's onboarding
  { id: 'funnel-upload', title: 'Upload photos · 3 picked', group: G.funnel, figma: '104:10882', component: FunnelUpload, props: { variant: 'filled' } },
  { id: 'funnel-loading', title: 'Almost there… (loader)', group: G.funnel, figma: '104:12980', component: FunnelLoading },
  { id: 'funnel-paywall', title: 'Paywall', group: G.funnel, figma: '104:10386', component: FunnelPaywall, next: 'funnel-upsell' },
  { id: 'funnel-checkout', title: 'Checkout sheet', group: G.funnel, figma: '104:11816', component: FunnelPaywall, props: { checkout: true }, variant: true, next: 'funnel-upsell' },
  { id: 'funnel-upsell', title: 'Upsell — Premium Bundle', group: G.funnel, figma: '104:9949', component: FunnelUpsell },
  { id: 'funnel-activate', title: 'Activate your account', group: G.funnel, figma: '104:11374', component: FunnelActivate },

  // ── Onboarding
  { id: 'welcome', title: 'Welcome', group: G.onboarding, figma: '395:13075', component: Welcome },
  { id: 'name-empty', title: 'Name · empty', group: G.onboarding, figma: '395:12798', component: NameInput, props: { variant: 'empty' } },
  { id: 'name', title: 'Name · filled', group: G.onboarding, figma: '395:12823', component: NameInput, props: { variant: 'filled' }, variant: true },
  { id: 'interstitial-cover', title: 'Interstitial · cover', group: G.onboarding, figma: '395:13217', component: Interstitial, props: { variant: 'onboarding-cover' } },
  { id: 'location', title: 'Location — confirm city', group: G.onboarding, figma: '395:13098', component: Location },
  { id: 'photo', title: 'AI avatar — looks like you?', group: G.onboarding, figma: '395:12848', component: PhotoUpload },
  { id: 'photo-check-uploaded', title: 'Photo check · funnel photos sorted', group: G.onboarding, figma: '395:13685', component: PhotoCheck, props: { variant: 'uploaded' }, variant: true },
  { id: 'photo-check', title: 'Photo check', group: G.onboarding, figma: '395:13685', component: PhotoCheck, props: { variant: 'filled' }, variant: true },
  { id: 'photo-check-empty', title: 'Photo check · empty', group: G.onboarding, figma: '395:13808', component: PhotoCheck, props: { variant: 'empty' }, variant: true },
  { id: 'photo-picker', title: 'Add photo · sheet (first time)', group: G.onboarding, figma: '441:15547', component: PhotoCheck, props: { variant: 'empty', picker: 'sheet' }, variant: true },
  { id: 'photo-picker-recents', title: 'Add photo · sheet with recents', group: G.onboarding, figma: '441:15547', component: PhotoCheck, props: { variant: 'empty', picker: 'sheet', recents: DEMO_RECENTS }, variant: true },
  { id: 'photo-picker-gallery', title: 'Add photo · iOS gallery', group: G.onboarding, figma: '441:15547', component: PhotoCheck, props: { variant: 'empty', picker: 'gallery' }, variant: true },
  { id: 'photo-picker-camera-access', title: 'Add photo · camera access', group: G.onboarding, figma: '441:15547', component: PhotoCheck, props: { variant: 'empty', picker: 'camera-access' }, variant: true },
  { id: 'photo-picker-camera', title: 'Add photo · camera', group: G.onboarding, figma: '441:15547', component: PhotoCheck, props: { variant: 'empty', picker: 'camera' }, variant: true },
  { id: 'photo-picker-confirm', title: 'Add photo · use photo?', group: G.onboarding, figma: '441:15547', component: PhotoCheck, props: { variant: 'empty', picker: 'camera-confirm' }, variant: true },
  { id: 'avatar-processing', title: 'Generating new avatar (progress)', group: G.onboarding, figma: '395:12879', component: AvatarProcessing, variant: true },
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
  { id: 'best-side-picker', title: 'Lob · Side · add photo sheet', group: G.best, figma: '441:15547', component: HairstyleDetail, props: { styleId: 'lob', angle: 'side', state: 'missing', picker: 'sheet' }, variant: true },
  { id: 'best-side-generating', title: 'Lob · Side · generating', group: G.best, figma: '400:6107', component: HairstyleDetail, props: { styleId: 'lob', angle: 'side', state: 'generating' }, variant: true },
  { id: 'best-liked', title: 'Poll · liked', group: G.best, figma: '373:5809', component: HairstyleDetail, props: { styleId: 'lob', angle: 'front', hero: true, rating: 'like' }, variant: true },
  { id: 'best-disliked', title: 'Poll · disliked → reason sheet', group: G.best, figma: '373:5893', component: HairstyleDetail, props: { styleId: 'lob', angle: 'front', hero: true, rating: 'dislike', sheetOpen: true }, variant: true },

  // ── More styles
  { id: 'more-styles', title: 'More styles — interstitial', group: G.more, figma: '363:5774', component: Interstitial, props: { variant: 'more-styles' } },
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
  { id: 'what-to-skip', title: 'What to skip — interstitial', group: G.more, figma: '403:6103', component: Interstitial, props: { variant: 'what-to-skip' } },
  // ── Styles to avoid (Section 8)
  { id: 'avoid', title: 'Avoid following hairstyles', group: G.avoid, figma: '419:14849', component: AvoidGrid },
  ...['419:14817', '419:14913', '419:14945', '419:14977'].map((figma, i) => ({
    id: `avoid-${i + 1}`,
    title: `Avoid · card ${i + 1}`,
    group: G.avoid,
    figma,
    component: AvoidCarousel,
    props: { index: i },
    variant: true,
    layerKey: 'avoid-carousel',
  })),
  // ── Colors & makeup
  { id: 'colors-intro', title: 'Colors — interstitial', group: G.colors, figma: '419:13921', component: Interstitial, props: { variant: 'colors-intro' } },
  { id: 'color-type', title: "You're a Soft Summer", group: G.colors, figma: '419:14520', component: ColorType },
  { id: 'color-analysis', title: 'Color analysis', group: G.colors, figma: '419:14376', component: StyleReports, props: { report: 'color' } },
  { id: 'hair-color', title: 'Hair color analysis', group: G.colors, figma: '419:14544', component: StyleReports, props: { report: 'hair-color' } },
  { id: 'makeup-intro', title: 'Makeup — interstitial', group: G.colors, figma: '419:13972', component: Interstitial, props: { variant: 'makeup-intro' } },
  { id: 'makeup-analysis', title: 'Makeup analysis', group: G.colors, figma: '419:14624', component: StyleReports, props: { report: 'makeup' } },
  { id: 'makeup-tips', title: 'Best makeup tips', group: G.colors, figma: '419:14745', component: StyleReports, props: { report: 'makeup-tips' } },
  // ── Look book & profile
  { id: 'look-book', title: 'Look book — PDF', group: G.wrap, figma: '419:14023', component: LookBook },
  { id: 'new-looks', title: 'Outfit guides — locked', group: G.wrap, figma: '419:14132', component: NewLooks },
  { id: 'profile', title: 'AI profile', group: G.wrap, figma: '419:14201', component: Profile },
  { id: 'profile-menu', title: 'AI profile · report actions', group: G.wrap, figma: '419:14304', component: Profile, props: { menuOpen: true }, variant: true },
];

/** main-flow neighbours (variants skipped) */
export function nextMainScreen(id: string): string | undefined {
  const idx = screens.findIndex((s) => s.id === id);
  if (screens[idx]?.next) return screens[idx].next;
  for (let i = idx + 1; i < screens.length; i++) if (!screens[i].variant) return screens[i].id;
  return undefined;
}
