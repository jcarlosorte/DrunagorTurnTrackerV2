import barredDoorImage from '@/assets/enemies/barred_door.svg';

export const BARRED_DOOR_ID = 'barred_door';
export const BARRED_DOOR_HEALTH_PER_HERO = 6;
export const BARRED_DOOR_IMAGE = barredDoorImage;

export const BARRED_DOOR_NAME = {
  es: 'Puerta con Rejas',
  en: 'Barred Door',
};

export const barredDoorMaxHealth = (heroCount) => (
  Math.max(1, heroCount || 1) * BARRED_DOOR_HEALTH_PER_HERO
);
