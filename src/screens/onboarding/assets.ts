const A = `${import.meta.env.BASE_URL}assets/figma/`;

export const onbAssets = {
  avatar: `${A}onb-avatar.jpg`,
  slotPortrait: `${A}onb-slot-portrait.jpg`,
  slotRight: `${A}onb-slot-right.jpg`,
  rejected: [
    { src: `${A}onb-rejected-people.jpg`, label: '2+ people' },
    { src: `${A}onb-rejected-hidden.jpg`, label: 'Face hidden' },
    { src: `${A}onb-rejected-dark.jpg`, label: 'Too dark' },
    { src: `${A}onb-rejected-sunglasses.jpg`, label: 'Sunglasses' },
  ],
};
