import { el } from './dom';

export interface HeroChoice {
  id: string;
  name: string;
  /** Without a picture there is the first letter of the name. */
  icon?: string;
}

/** The others whom the player can be now. Nothing is seen when there are none. */
export class HeroesBar {
  readonly root = el('div', { class: 'heroes', role: 'group', hidden: true });
  private shown = '';

  constructor(
    private readonly events: { become: (hero: string) => void; point: (label?: string) => void },
    private readonly label: (name: string) => string,
    private readonly say: (name: string) => string,
  ) {}

  render(choices: HeroChoice[]): void {
    const now = JSON.stringify([choices, choices.map(({ name }) => this.label(name))]);
    if (now === this.shown) return;
    this.shown = now;
    this.root.hidden = choices.length === 0;
    this.root.replaceChildren(
      ...choices.map(({ id, name, icon }) =>
        el(
          'button',
          {
            type: 'button',
            'data-hero': id,
            'aria-label': this.label(name),
            click: () => this.events.become(id),
            pointerenter: () => this.events.point(this.label(name)),
            pointerleave: () => this.events.point(),
          },
          icon ? el('img', { src: icon, alt: '' }) : [...this.say(name)][0],
        ),
      ),
    );
  }
}
