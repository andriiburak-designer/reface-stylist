import { Screen, NavBar, Text, Button } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { onbAssets } from './assets';
import { Cosmetic, Hanger, Pencil, Plus, Scissors } from './icons';
import './onboarding.css';

/** Figma 395:13153 — AI profile, empty state (no reports yet). */
export default function AiProfile(_props: Record<string, unknown>) {
  const { data, back, go, next } = useFlow();
  const name = data.name || 'Samantha';

  return (
    <Screen className="onb-profile">
      <div style={{ margin: '0 -24px' }}>
        <NavBar title="AI profile" onBack={back} />
      </div>
      <div className="onb-profile__top">
        <div className="onb-avatar">
          <img className="onb-avatar__img" src={data.photoUrl ?? onbAssets.avatar} alt={name} />
          <button className="onb-avatar__edit" aria-label="Edit photos" onClick={() => go('photo-check')}>
            <Pencil size={18} />
          </button>
        </div>
        <button className="onb-newprofile" onClick={() => go('name-empty')}>
          <span className="onb-newprofile__circle">
            <Plus size={30} strokeWidth={1.6} />
          </span>
          <Text as="span" variant="meta">New profile</Text>
        </button>
      </div>
      <Text as="h1" variant="name-serif" align="center" className="onb-profile__name">{name}</Text>
      <Text variant="meta" align="center" className="onb-profile__meta">{data.city}</Text>

      <section className="onb-lookbook">
        <div className="onb-lookbook__head">
          <p className="onb-lookbook__title">Look Book</p>
          <p className="onb-lookbook__sub">Your personal look guide</p>
        </div>
        <div className="onb-lookbook__tiles" style={{ marginTop: -8 }}>
          <div className="onb-lookbook__tile"><Scissors /></div>
          <div className="onb-lookbook__tile"><Cosmetic /></div>
          <div className="onb-lookbook__tile"><Hanger /></div>
        </div>
        <Button icon="plus" onClick={() => next()}>Create Look-book</Button>
      </section>
    </Screen>
  );
}
