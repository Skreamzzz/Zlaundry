export const AVATARS = [
  {
    id: "bubbly",
    label: "Duck",
    image: "/Profile/Profile1.jpg",
  },
  {
    id: "cool",
    label: "Cool Cat",
    image: "/Profile/Profile2.jpg",
  },
  {
    id: "nerdy",
    label: "Paw",
    image: "/Profile/Profile3.jpg",
  },
  {
    id: "sporty",
    label: "Profile 4",
    image: "/Profile/Profile4.jpg",
  },

  {
    id: "Seal",
    label: "Seal",
    image: "/Profile/Profile5.jpg",
  },
];

export function getAvatarById(avatarId) {
  return AVATARS.find((avatar) => avatar.id === avatarId);
}

export function getDefaultAvatar() {
  return AVATARS[0];
}
