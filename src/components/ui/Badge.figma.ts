// url=https://www.figma.com/design/7uuNiVHNVsJMwM9fcJ702d/Nivarna-UI-Design-System?node-id=2-43
// source=src/components/ui/Badge.jsx
// component=Badge
import figma from 'figma';

const instance = figma.selectedInstance;
const text = instance.getString('Text');
const tone = instance.getEnum('Tone', {
  Cyan: 'cyan',
  Success: 'success',
  Warning: 'warning',
  Danger: 'danger',
});

export default {
  example: figma.code`<Badge tone="${tone}">${text}</Badge>`,
  imports: ['import { Badge } from "./components/ui"'],
  id: 'nivarna-badge',
  metadata: {
    nestable: true,
  },
};
