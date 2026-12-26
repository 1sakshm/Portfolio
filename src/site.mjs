// The facts about the site that are used in more than one place.
export const site = {
  url: 'https://saksharma.tech',
  name: 'Saksham Sharma',
  // Both are still to be added. While they are empty, their pigeonholes in the Contact room say so.
  email: '',
  resume: '', // a file in public/, for example '/saksham-sharma-resume.pdf'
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
    about: 'My 2023 book, From Pixels to Polygons, my papers, and ideas for the first notes.',
  },
  contact: { title: 'Contact – Saksham Sharma', about: 'Leave a letter. I read all of them.' },
};
