import React from 'react';

const ATTACK_DAMAGE_PATH = 'm9.84,17.46C6.08,13.74,2.92,8.38.36,1.38L0,.3c.28.08.68.21,1.2.39.52.18,1.52.57,3,1.17,1.48.6,2.9,1.24,4.26,1.92,1.36.68,2.87,1.58,4.53,2.7,1.66,1.12,3.09,2.26,4.29,3.42,1.16,1.16,3.01,3.39,5.55,6.69,2.54,3.3,4.77,5.91,6.69,7.83.84.8,3.14,2.86,6.9,6.18l-5.7,5.76c-3.4-3.8-5.48-6.08-6.24-6.84-1.92-1.88-4.55-4.07-7.89-6.57-3.34-2.5-5.59-4.33-6.75-5.49Zm-3.42,29.64h.06c.68.72,1.02,1.58,1.02,2.58s-.35,1.85-1.05,2.55c-.7.7-1.55,1.05-2.55,1.05s-1.85-.35-2.55-1.05-1.06-1.55-1.08-2.55c-.02-1,.33-1.85,1.05-2.55.72-.7,1.58-1.06,2.58-1.08,1-.02,1.84.33,2.52,1.05Zm4.86-4.86c.56.56,1.2,1,1.92,1.32l-3.96,4.08c-.64-1.6-1.76-2.7-3.36-3.3l4.02-4.08c.36.72.82,1.38,1.38,1.98Zm5.82.12c-1.84,0-3.3-.54-4.38-1.62-.68-.68-1.15-1.55-1.41-2.61-.26-1.06-.32-2.02-.18-2.88.14-.86.37-1.45.69-1.77l2.46-2.46,8.16,8.1-2.46,2.46c-.48.52-1.44.78-2.88.78ZM35.82,9.84c3.72-3.76,9.08-6.92,16.08-9.48l1.08-.36c-.08.28-.21.68-.39,1.2-.18.52-.57,1.52-1.17,3-.6,1.48-1.24,2.9-1.92,4.26-.68,1.36-1.58,2.87-2.7,4.53-1.12,1.66-2.26,3.09-3.42,4.29-1.16,1.16-3.39,3.01-6.69,5.55-3.3,2.54-5.91,4.77-7.83,6.69-.8.84-2.86,3.14-6.18,6.9l-5.76-5.7c3.76-3.4,6.04-5.48,6.84-6.24,1.88-1.92,4.07-4.55,6.57-7.89,2.5-3.34,4.33-5.59,5.49-6.75Zm6.54,26.34c0,1.84-.54,3.3-1.62,4.38-.68.68-1.55,1.15-2.61,1.41-1.06.26-2.02.32-2.88.18-.86-.14-1.45-.37-1.77-.69l-2.46-2.46,8.1-8.16,2.46,2.46c.52.48.78,1.44.78,2.88Zm-.12,5.82c.56-.56,1-1.2,1.32-1.92l4.08,3.96c-1.6.64-2.7,1.76-3.3,3.36l-4.02-4.02c.68-.36,1.32-.82,1.92-1.38Zm4.86,4.86v-.06c.72-.68,1.58-1.02,2.58-1.02s1.85.35,2.55,1.05c.7.7,1.06,1.55,1.08,2.55.02,1-.33,1.85-1.05,2.55-.72.7-1.58,1.06-2.58,1.08-1,.02-1.85-.33-2.55-1.05-.7-.72-1.06-1.58-1.08-2.58-.02-1,.33-1.84,1.05-2.52Z';
const SPELL_DAMAGE_PATH = 'm21.84,19.08L11.22,3.78l17.34,11.46,1.92-10.8,3.24,9.84L46.56,0l-2.94,15.9,14.76-3.18-12.78,9.54,14.4,1.92-12.84,6.36,9.3,7.98-13.44-1.62,8.34,16.26-16.68-11.76-13.8,15.6,6.42-19.44-20.22,10.2,14.1-14.34L0,30.24l19.26-3.84-11.22-8.28,13.8.96Z';

const COMBINED_PATTERN = '(?:Ataques?\\s+con\\s+(?:un\\s+)?Armas?\\s+o\\s+(?:(?:con|un)\\s+)?Hechizos?|Ataques?\\s+con\\s+(?:un\\s+)?Hechizos?\\s+o\\s+(?:(?:con|un)\\s+)?Armas?|(?:Weapon|Spell)\\s+Attacks?\\s+or\\s+(?:Weapon|Spell)\\s+Attacks?|(?:Weapon|Spell)\\s+or\\s+(?:Weapon|Spell)\\s+Attacks?|Attack\\s+with\\s+(?:a\\s+|an\\s+)?(?:Weapon|Spell)\\s+or\\s+(?:a\\s+|an\\s+)?(?:Weapon|Spell))';
const ATTACK_PATTERN = '(?:Ataques?\\s+con\\s+(?:un\\s+)?Armas?|Ataques?\\s+con\\s+Armas?|dañ(?:o|os)\\s+(?:de|con)\\s+(?:un\\s+)?(?:ataques?|armas?)|Weapon\\s+Attacks?|Attack\\s+with\\s+(?:a\\s+|an\\s+)?Weapons?|(?:Attack|Weapon|Melee)\\s+Damage)';
const SPELL_PATTERN = '(?:Ataques?\\s+con\\s+(?:un\\s+)?Hechizos?|dañ(?:o|os)\\s+(?:de|con)\\s+(?:un\\s+)?hechizos?|Spell\\s+Attacks?|Attack\\s+with\\s+(?:a\\s+|an\\s+)?Spells?|Spell\\s+Damage|Magic\\s+Damage)';
const RULES_PATTERN = new RegExp(`(?<combined>${COMBINED_PATTERN})|(?<attack>${ATTACK_PATTERN})|(?<spell>${SPELL_PATTERN})`, 'giu');
const EMPTY_PLACEHOLDER = /^\s*\(\s*\)/;

export function DamageIcon({ type }) {
  const isAttack = type === 'attack';
  return (
    <svg
      data-testid={isAttack ? 'attack-damage-icon' : 'spell-damage-icon'}
      data-damage-icon={isAttack ? 'attack' : 'spell'}
      viewBox={isAttack ? '0 0 53.31 53.28' : '0 0 60 57'}
      className="mx-[0.15em] inline-block h-[1.12em] w-[1.12em] shrink-0 align-[-0.18em]"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={isAttack ? ATTACK_DAMAGE_PATH : SPELL_DAMAGE_PATH} />
    </svg>
  );
}

export default function RulesText({ text, className }) {
  const value = typeof text === 'string' ? text : '';
  if (!value) return null;
  const nodes = [];
  let lastIndex = 0;
  let key = 0;
  RULES_PATTERN.lastIndex = 0;
  let match = RULES_PATTERN.exec(value);
  while (match) {
    let end = RULES_PATTERN.lastIndex;
    const placeholder = value.slice(end).match(EMPTY_PLACEHOLDER);
    if (placeholder) end += placeholder[0].length;
    if (match.index > lastIndex) {
      nodes.push(<React.Fragment key={`text-${key}`}>{value.slice(lastIndex, match.index)}</React.Fragment>);
    }
    const term = value.slice(match.index, match.index + (match[0]?.length || 0));
    nodes.push(<React.Fragment key={`term-${key}`}>{term}</React.Fragment>);
    if (match.groups?.combined) {
      nodes.push(<React.Fragment key={`attack-${key}`}><DamageIcon type="attack" /></React.Fragment>);
      nodes.push(<React.Fragment key={`spell-${key}`}><DamageIcon type="spell" /></React.Fragment>);
    } else if (match.groups?.attack) {
      nodes.push(<React.Fragment key={`attack-${key}`}><DamageIcon type="attack" /></React.Fragment>);
    } else {
      nodes.push(<React.Fragment key={`spell-${key}`}><DamageIcon type="spell" /></React.Fragment>);
    }
    lastIndex = end;
    key += 1;
    RULES_PATTERN.lastIndex = end;
    match = RULES_PATTERN.exec(value);
  }
  if (lastIndex < value.length) {
    nodes.push(<React.Fragment key={`text-${key}`}>{value.slice(lastIndex)}</React.Fragment>);
  }
  if (className) {
    return <span className={className}>{nodes}</span>;
  }
  return <>{nodes}</>;
}
