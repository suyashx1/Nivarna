// url=https://www.figma.com/design/7uuNiVHNVsJMwM9fcJ702d/Nivarna-UI-Design-System?node-id=2-44
// source=src/components/ui/Card.jsx
// component=Card
import figma from 'figma';

const instance = figma.selectedInstance;
const title = instance.findText('Nivarna Surface Card')?.textContent ?? 'Surface Card';

export default {
  example: figma.code`
    <Card className="p-5">
      <h3 className="font-display text-base font-bold text-white">${title}</h3>
    </Card>
  `,
  imports: ['import { Card } from "./components/ui"'],
  id: 'nivarna-card',
  metadata: {
    nestable: true,
  },
};
