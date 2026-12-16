import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RulesText from '@/components/RulesText';

const render = (text) => renderToStaticMarkup(createElement(RulesText, { text }));

describe('RulesText', () => {
  it('añade el icono de daño de hechizo sin perder el texto', () => {
    const html = render('Efecto de Evocar Ídolo: ALCANCE 1, inflige 2 de daño con hechizo.');
    expect(html).toContain('daño con hechizo');
    expect(html).toContain('data-testid="spell-damage-icon"');
    expect(html).not.toContain('attack-damage-icon');
  });

  it('añade el icono de daño de ataque y consume los huecos ( )', () => {
    const html = render('puedes descartar 1 ficha para hacer 1 Ataque con Arma ( ) con IMPACTAR +0.');
    expect(html).toContain('Ataque con Arma');
    expect(html).toContain('data-testid="attack-damage-icon"');
    expect(html).not.toContain('( )');
  });

  it('muestra ambos iconos cuando se nombran los dos tipos', () => {
    const html = render('Un Ataque con Arma o Hechizo ignora la inmunidad.');
    expect(html).toContain('data-testid="attack-damage-icon"');
    expect(html).toContain('data-testid="spell-damage-icon"');
  });

  it('reconoce las variantes en inglés', () => {
    const html = render('Make a Weapon Attack. Then deal 2 Spell Damage.');
    expect(html).toContain('data-testid="attack-damage-icon"');
    expect(html).toContain('data-testid="spell-damage-icon"');
  });

  it('no altera textos sin esos términos', () => {
    const html = render('El objetivo gana VENENO 2.');
    expect(html).toBe('El objetivo gana VENENO 2.');
  });
});
