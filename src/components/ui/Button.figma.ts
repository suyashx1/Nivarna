// url=https://www.figma.com/design/7uuNiVHNVsJMwM9fcJ702d/Nivarna-UI-Design-System?node-id=2-34
// source=src/components/ui/Button.jsx
// component=Button
import figma from 'figma';

const instance = figma.selectedInstance;
const label = instance.getString('Label');
const variant = instance.getEnum('Variant', {
  Primary: 'primary',
  Secondary: 'secondary',
  Danger: 'danger',
});

export default {
  example: figma.code`<Button variant="${variant}">${label}</Button>`,
  imports: ['import { Button } from "./components/ui"'],
  id: 'nivarna-button',
  metadata: {
    nestable: true,
  },
};
