import { Building, ROOMS } from './building.js';

const loaders = {
  research: () => import('../rooms/research/research.js'),
  projects: () => import('../rooms/projects/projects.js'),
  experience: () => import('../rooms/experience/experience.js'),
  writing: () => import('../rooms/writing/writing.js'),
  contact: () => import('../rooms/contact/contact.js'),
};

const root = document.querySelector('.hm_root'),
  at = root.querySelector('[data-pg]')?.dataset.pg || '',
  building = new Building(at, loaders);

if (at) building.add(at, await loaders[at]());
building.start(root);

// once everything is quiet, get the other rooms ready, so that they open at once
const others = async () => {
  for (const k of ROOMS) if (k !== at) await building.ready(k).catch(() => {});
};
const later = () => (window.requestIdleCallback ? requestIdleCallback(others) : setTimeout(others, 1500));
if (!navigator.connection?.saveData) {
  if (document.readyState === 'complete') later();
  else addEventListener('load', later);
}
