import { Card, createTheme } from '@mantine/core';

const fontFamily = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 6, dark: 5 },
  colors: {
    // Built around the app's original blue #006DCC (index 6).
    brand: ['#e6f2ff', '#cce4ff', '#99c9ff', '#66adff', '#3392ff', '#0a7cf5', '#006dcc', '#0059a8', '#004585', '#003163'],
  },
  fontFamily,
  headings: { fontFamily, fontWeight: '700' },
  defaultRadius: 'md',
  components: {
    Card: Card.extend({ defaultProps: { withBorder: true, shadow: 'sm', radius: 'md', padding: 'lg' } }),
  },
});
