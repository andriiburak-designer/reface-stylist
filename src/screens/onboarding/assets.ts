const A = `${import.meta.env.BASE_URL}assets/figma/`;

export const onbAssets = {
  avatar: `${A}onb-avatar.jpg`,
  // filled-state demo photos (clean: the Figma exports had the old check badge and green border baked in)
  slotPortrait: `${A}ana-portrait-hd.jpg`,
  slotRight: `${A}picker/profile-right.jpg`,
  rejected: [
    { src: `${A}onb-rejected-people.jpg`, label: '2+ people' },
    { src: `${A}onb-rejected-hidden.jpg`, label: 'Face hidden' },
    { src: `${A}onb-rejected-dark.jpg`, label: 'Too dark' },
    { src: `${A}onb-rejected-sunglasses.jpg`, label: 'Sunglasses' },
  ],
};
