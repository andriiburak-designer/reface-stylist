import { useCallback, useState } from 'react';
import {
  ActionCard,
  BottomSheet,
  Button,
  CheckItem,
  Chip,
  Em,
  Entry,
  EntryList,
  GlassButton,
  IconButton,
  NextButton,
  PullQuote,
  Screen,
  SectionHeader,
  SpecSheet,
  Tabs,
  Text,
  TextArea,
  Toast,
} from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { angles, defaultCopy, getHairstyle, type Angle, type HairstyleSection } from './data';
import { PhotoStage, type PhotoStatus } from './PhotoStage';
import { PhotoChecking, PhotoPicker, type PickerStage } from '../shared/PhotoPicker';
import { checkPhoto } from '../../prototype/device/SystemPhotoUI';
import './hairstyle-detail.css';

type Rating = 'like' | 'dislike';

export interface HairstyleDetailProps {
  styleId: string;
  angle?: Angle;
  /** first ("best") screen: Front tab uses the hero photo */
  hero?: boolean;
  /** state of the initially selected angle */
  state?: 'missing' | 'generating';
  rating?: Rating;
  sheetOpen?: boolean;
  /** registry variants: open the "add photo" flow for the missing angle on this step */
  picker?: PickerStage;
  recents?: string[];
}

export default function HairstyleDetail({ styleId, angle = 'front', hero, state, rating: initialRating, sheetOpen, picker: pickerStage, recents }: HairstyleDetailProps) {
  const { data, update, back, go } = useFlow();
  const style = getHairstyle(styleId);
  const poll = { ...defaultCopy.poll, ...style.poll };
  const save = { ...defaultCopy.save, ...style.save };
  const next: NonNullable<typeof style.next> = style.next ?? defaultCopy.next;
  const title = style.nameItalic && style.name.endsWith(style.nameItalic) ? (
    <>
      {style.name.slice(0, -style.nameItalic.length)}
      <Em>{style.nameItalic}</Em>
    </>
  ) : (
    style.name
  );

  const [tab, setTab] = useState<Angle>(angle);
  // Per-angle photo status: an angle without a photo starts "missing"; the `state` prop overrides the initial angle.
  const [status, setStatus] = useState<Record<Angle, PhotoStatus>>(() => {
    const s = {} as Record<Angle, PhotoStatus>;
    for (const a of angles) s[a.id] = style.photos[a.id] ? 'ready' : 'missing';
    if (state) s[angle] = state;
    return s;
  });
  const [rating, setRatingState] = useState<Rating | undefined>(initialRating ?? data.ratings[style.id]);
  const [sheet, setSheet] = useState(!!sheetOpen);
  const [reasons, setReasons] = useState<string[]>(sheetOpen ? [poll.reasons[1]] : []);
  const [note, setNote] = useState('');
  // "Save for your hairdresser" → PDF download starts → confirmation toast (counter re-triggers it)
  const [saved, setSaved] = useState(0);
  // "Upload <angle>" → photo picker → generating
  const [picker, setPicker] = useState(!!pickerStage);
  const [checking, setChecking] = useState<string | null>(null);
  const [rejected, setRejected] = useState<{ id: number; reason: string } | null>(null);
  // score ring fills once per visit of this screen, not again on every angle tab
  const [ringKey] = useState(() => `${style.id}-${Math.random().toString(36).slice(2)}`);

  const setRating = (r: Rating | undefined) => {
    setRatingState(r);
    update({ ratings: { ...data.ratings, [style.id]: r } });
  };

  const onThumb = (r: Rating) => {
    if (rating === r) {
      setRating(undefined);
      return;
    }
    setRating(r);
    if (r === 'dislike') setSheet(true);
  };

  const closeSheet = useCallback(() => setSheet(false), []);

  const setAngleStatus = (a: Angle, s: PhotoStatus) => setStatus((prev) => ({ ...prev, [a]: s }));

  const photo = tab === 'front' && hero ? style.photos.hero ?? style.photos.front : style.photos[tab];
  const copy = { ...defaultCopy.missing(tab), ...style.missing?.[tab] };

  return (
    <Screen
      className="lob"
      footer={
        next.variant === 'button' ? (
          <Button onClick={() => go(next.to)}>{next.title}</Button>
        ) : (
          <>
            <GlassButton onClick={back} />
            <NextButton title={next.title} onClick={() => go(next.to)} />
          </>
        )
      }
      overlay={
        <>
        {picker && (
          <PhotoPicker
            title={copy.title}
            subtitle={`Use a clear photo of your ${copy.title.replace(/^Add your /, '')} with good light.`}
            initialStage={pickerStage}
            recents={recents}
            onPick={(src) => {
              setPicker(false);
              setChecking(src);
              const forTab = tab;
              window.setTimeout(() => {
                setChecking(null);
                const v = checkPhoto(src);
                if (v.ok) setAngleStatus(forTab, 'generating');
                else setRejected({ id: Date.now(), reason: v.reason });
              }, 1800);
            }}
            onClose={() => setPicker(false)}
          />
        )}
        {checking && <PhotoChecking src={checking} />}
        <Toast
          open={!!rejected}
          id={rejected?.id}
          icon="info"
          title={`Photo not used: ${rejected?.reason.toLowerCase() ?? ''}`}
          caption="Try another photo: just you, face clearly visible, good light."
          duration={3600}
          onClose={() => setRejected(null)}
        />
        <Toast
          open={saved > 0}
          id={saved}
          title="Download started"
          caption="Your hairdresser guide · PDF"
          onClose={() => setSaved(0)}
        />
        <BottomSheet open={sheet} onClose={closeSheet}>
          <div className="lob-sheet__title">
            <Text variant="title-xl" className="lob-sheet__heading">
              {poll.sheetTitle}
            </Text>
            <Text variant="body" tone="secondary">
              {poll.sheetSubtitle}
            </Text>
          </div>
          <div className="lob-chips">
            {poll.reasons.map((r) => (
              <Chip key={r} selected={reasons.includes(r)} onClick={() => setReasons((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))}>
                {r}
              </Chip>
            ))}
          </div>
          <TextArea placeholder={poll.placeholder} value={note} onChange={(e) => setNote(e.target.value)} />
          <Button onClick={closeSheet}>{poll.send}</Button>
        </BottomSheet>
        </>
      }
    >
      <div className="lob-content">
        <PhotoStage
          status={status[tab]}
          src={photo}
          placeholderSrc={style.photos.front ?? style.photos.hero}
          eyebrow={style.eyebrow ?? defaultCopy.eyebrow}
          title={title}
          score={style.score}
          scoreKey={ringKey}
          accent={style.accent}
          titleSize={style.nameSize}
          copy={copy}
          onUpload={() => setPicker(true)}
          onGenerated={() => setAngleStatus(tab, style.photos[tab] ? 'ready' : 'missing')}
        />

        <Tabs items={angles} value={tab} onChange={setTab} />

        <div className="lob-body">
          <section className="lob-intro">
            <Text variant="title-xl">{style.why.title ?? defaultCopy.whyTitle}</Text>
            <Text variant="lead">{style.why.intro}</Text>
          </section>

          {style.why.reasons && style.why.reasons.length > 0 && (
            <div className="lob-reasons">
              <EntryList divider="strong" topRule>
                {style.why.reasons.map((r) => (
                  <Entry key={r.title} size="md" eyebrow={r.eyebrow} title={r.title}>
                    {r.body}
                  </Entry>
                ))}
              </EntryList>
            </div>
          )}

          {style.sections?.map((s, i) => <ExtraSection key={i} section={s} />)}

          <section className="lob-poll">
            <SectionHeader>{poll.heading}</SectionHeader>
            <div className={`lob-poll__question ${rating === 'like' ? 'has-thanks' : ''}`}>
              <Text variant="title-md" className="lob-poll__q">
                {poll.question}
              </Text>
              <div className="lob-poll__buttons">
                <IconButton icon="thumb-up" label="Like" selected={rating === 'like'} onClick={() => onThumb('like')} />
                <IconButton icon="thumb-down" label="Dislike" selected={rating === 'dislike'} onClick={() => onThumb('dislike')} />
              </div>
            </div>
            {rating === 'like' && (
              <Text variant="body" tone="secondary" className="lob-poll__thanks">
                {poll.thanks}
              </Text>
            )}
          </section>

          <section className="lob-save">
            <ActionCard title={save.title} subtitle={save.subtitle} onClick={() => setSaved((n) => n + 1)} />
          </section>
        </div>
      </div>
    </Screen>
  );
}

/** Renders one optional extra section (see HairstyleSection in data.ts). */
function ExtraSection({ section: s }: { section: HairstyleSection }) {
  switch (s.kind) {
    case 'spec':
      return (
        <section className="lob-extra">
          {s.heading && <SectionHeader>{s.heading}</SectionHeader>}
          <SpecSheet rows={s.rows} />
        </section>
      );
    case 'rows':
      return (
        <section className="lob-extra lob-extra--rows">
          {s.heading && <SectionHeader>{s.heading}</SectionHeader>}
          <dl className="lob-rows">
            {s.rows.map((r) => (
              <div className="lob-rows__row" key={r.label}>
                <dt className="lob-rows__label">{r.label}</dt>
                <dd className="lob-rows__value">{r.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    case 'checklist':
      return (
        <section className="lob-extra lob-extra--checklist">
          {s.heading && <SectionHeader>{s.heading}</SectionHeader>}
          <div>
            {s.items.map((it) => (
              <CheckItem key={it.title} kind={it.kind} title={it.title}>
                {it.body}
              </CheckItem>
            ))}
          </div>
        </section>
      );
    case 'entries':
      return (
        <section className="lob-extra">
          {s.heading && <SectionHeader>{s.heading}</SectionHeader>}
          <EntryList>
            {s.entries.map((e) => (
              <Entry key={e.title} size="md" eyebrow={e.eyebrow} title={e.title}>
                {e.body}
              </Entry>
            ))}
          </EntryList>
        </section>
      );
    case 'quote':
      return (
        <section className="lob-extra">
          <PullQuote caption={s.caption}>{s.quote}</PullQuote>
        </section>
      );
    case 'text':
      return (
        <section className="lob-extra lob-intro">
          {s.title && <Text variant="title-xl">{s.title}</Text>}
          <Text variant="lead">{s.body}</Text>
        </section>
      );
  }
}
