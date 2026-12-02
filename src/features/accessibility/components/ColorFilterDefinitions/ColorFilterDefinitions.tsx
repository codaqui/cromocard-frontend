import type { ColorFilter } from '../../accessibility.types';

const CORRECTION_MATRICES: Record<Exclude<ColorFilter, 'none'>, string> = {
  protanopia: '1 0 0 0 0 -0.255 1.255 0 0 0 0.303 -0.545 1.242 0 0 0 0 0 1 0',
  deuteranopia: '0.885 0.115 0 0 0 0 1 0 0 0 -0.49 0.19 1.3 0 0 0 0 0 1 0',
  tritanopia: '1.05 -0.382 0.332 0 0 0 1.234 -0.234 0 0 0 0 1 0 0 0 0 0 1 0',
};

export function ColorFilterDefinitions() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        {Object.entries(CORRECTION_MATRICES).map(([filter, values]) => (
          <filter key={filter} id={`a11y-${filter}`} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={values} />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
