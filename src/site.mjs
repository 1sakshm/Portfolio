// The facts about the site that are used in more than one place.
export const site = {
  url: 'https://saksharma.tech',
  name: 'Saksham Sharma',
  // While one of these is empty, its pigeonhole in the Contact room says that it is still to be added.
  email: 'sakshamcancode@gmail.com',
  resume: '/Saksham-Sharma-Resume.pdf', // a file in public/
  github: 'https://github.com/1sakshm',
  linkedin: 'https://linkedin.com/in/sakshm',
};

// title: in the browser tab. about: what search engines and link previews show
export const pages = {
  '': {
    title: 'Saksham Sharma',
    about:
      'I’m a computer science student at BITS Pilani. I build things that see, sort, fold and translate, then I test them until I know where they break.',
  },
  research: {
    title: 'Research – Saksham Sharma',
    about:
      'Six papers and notes, each starting with a question. In one, a computer lined up a 1926 map with today’s and was 50.8 metres off at a typical point.',
  },
  projects: {
    title: 'Projects – Saksham Sharma',
    about:
      'Things you can open and try, like a wire rabbit drawn with one closed thread, and 99 fixes merged into ten open source projects.',
  },
  experience: {
    title: 'Experience – Saksham Sharma',
    about:
      'Since November 2026 I’ve been an engineering intern at Vocobase, building voice agent infrastructure. Four roles and six honours, from 2022 to now.',
  },
  writing: {
    title: 'Writing – Saksham Sharma',
    about: 'My 2023 book, From Pixels to Polygons, and six papers and reports, each opening like a book.',
  },
  contact: { title: 'Contact – Saksham Sharma', about: 'Leave a letter. I read all of them.' },
};
