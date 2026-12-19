import interactionBackground from '@/assets/interactions/barricade.avif';
import { GIL_GAROTH_PNJS } from '@/data/gilGaroth';

export const CALL_TO_ARMS_ARTWORK = interactionBackground;

export const CALL_TO_ARMS_TITLE = {
  es: 'Llamada a las Armas',
  en: 'Call to Arms',
};

/** Both mechanics rescue the same two wounded NPCs. */
export const CALL_TO_ARMS_PNJS = GIL_GAROTH_PNJS;

export const getCallToArmsPnj = (kind) => (
  CALL_TO_ARMS_PNJS.find((pnj) => pnj.id === kind) || null
);
