import { filterProjects, countTechnologies } from './project-filter';
import { groupTechnologies } from './technologies';

const catalogue = [
  { name: 'Atlas', technologies: ['react', 'css'] },
  { name: 'Beacon', technologies: ['vue', 'css'] },
  { name: 'Compass', technologies: ['react', 'css', 'jira'] },
] as const;

describe('Project filters', () => {
  it('keeps the original order and restores all projects after clearing', () => {
    expect(filterProjects(catalogue, ['react'])).toEqual([catalogue[0], catalogue[2]]);
    expect(filterProjects(catalogue, [])).toEqual(catalogue);
  });

  it('requires every selected technology, regardless of selection order', () => {
    expect(filterProjects(catalogue, ['jira', 'react'])).toEqual([catalogue[2]]);
    expect(filterProjects(catalogue, ['react', 'jira'])).toEqual([catalogue[2]]);
    expect(filterProjects(catalogue, ['react', 'vue'])).toEqual([]);
  });

  it('counts only matches and omits unavailable technologies', () => {
    const matches = filterProjects(catalogue, ['react']);
    expect(Object.fromEntries(countTechnologies(matches))).toEqual({ react: 2, css: 2, jira: 1 });
    expect(countTechnologies([]).size).toBe(0);
  });

  it('counts a project once even if a tag is repeated', () => {
    expect(countTechnologies([{ technologies: ['css', 'css'] }]).get('css')).toBe(1);
  });

  it('groups tags by category and sorts on the translated label', () => {
    const groups = (language: 'en' | 'nl') =>
      groupTechnologies(
        ['manual-regression-testing', 'react', 'cross-browser-testing', 'css'],
        language,
      ).map((group) => [group[language], group.filters.map((item) => item.id)]);
    expect(groups('en')).toEqual([
      ['Development', ['css', 'react']],
      ['Testing and accessibility', ['cross-browser-testing', 'manual-regression-testing']],
    ]);
    expect(groups('nl')).toEqual([
      ['Ontwikkeling', ['css', 'react']],
      ['Testen en toegankelijkheid', ['manual-regression-testing', 'cross-browser-testing']],
    ]);
  });
});
