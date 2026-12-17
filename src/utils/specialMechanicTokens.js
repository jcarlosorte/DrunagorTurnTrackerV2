export const SPECIAL_MECHANIC_TOKEN_ID = 'MECANICA_ESPECIAL';
export const SPECIAL_MECHANIC_TOKEN_MAX = 4;

export const getSpecialMechanicTokenCount = (estados = []) => (
  estados.find((estado) => estado.id === SPECIAL_MECHANIC_TOKEN_ID)?.count || 0
);

export const decrementSpecialMechanicTokens = (estados = []) => {
  let previous = 0;
  let next = 0;
  const updated = (estados || []).map((estado) => {
    if (estado.id !== SPECIAL_MECHANIC_TOKEN_ID) return estado;
    previous = Math.max(0, Number(estado.count) || 0);
    next = Math.max(0, previous - 1);
    return { ...estado, count: next };
  });
  return {
    estados: updated,
    previous,
    next,
    finished: previous > 0 && next === 0,
  };
};
