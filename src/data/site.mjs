/*
  The facts of the business live here and nowhere else.
  Change a value, run the build, and every page updates.
*/

export const site = {
  name: 'Solve with Saud',
  service: 'Online Math & Science Tutoring with Saud',

  /*
    The public address of the finished site, for example
    'https://username.github.io/saud-tutoring/' or 'https://www.yourdomain.com/'.
    Leave it empty and the GitHub workflow fills it in when it deploys.
    Campaign codes never belong here.
  */
  siteUrl: '',

  rate: 75,
  minutes: 60,

  /*
    The only place Square addresses are written. Buttons on a math or science page open that service.
    The header, footer and homepage open the menu with both. Square gives each service its own code,
    so check these if a service is ever deleted and made again.
  */
  booking: {
    general: 'https://book.squareup.com/appointments/h3gwu561r6chbb/location/LV4Z4DVGNJDB7/services',
    math: 'https://book.squareup.com/appointments/h3gwu561r6chbb/location/LV4Z4DVGNJDB7/services/FJ2B6OEFNVZFHJMEDA7ST7KI',
    science: 'https://book.squareup.com/appointments/h3gwu561r6chbb/location/LV4Z4DVGNJDB7/services/KGHPFRTDSWJO7LXELK5K5564',
  },

  experience: '10+ years of tutoring experience',
  email: 'solvewithsaud@gmail.com',
  replyTime: 'I usually reply within 24 hours.',

  /*
    The homepage form. Web3Forms (web3forms.com) emails each message to the address the key was made for.
    The key is meant to be public.
  */
  formAction: 'https://api.web3forms.com/submit',
  formKey: '2d1063b5-95b0-4088-97a3-bff5ec3f165a',

  /* How a session happens. Confirmed by Saud on 25 December 2026. Keep it matching Square. */
  platform: 'Google Meet',
  cancellation: 'You can cancel or reschedule for free up to 24 hours before the session.',

  /*
    Real quotes only, with permission to use them in marketing. The section stays hidden while this list is empty.
    course is optional: use a course id, such as 'algebra-2', to show the quote on that page too.
      { quote: 'What they said.', by: 'Parent of an Algebra II student', course: 'algebra-2' },
  */
  reviews: [
    { quote: 'My child said she learned a lot more in your one session than she learned at school in the entire semester.', by: 'Parent of a Chemistry student, after the first session', course: 'chemistry' },
    { quote: '100 on the quiz! … Makes sense thank you!', by: 'Biology student', course: 'biology' },
    { quote: 'We’re gonna book you again next week! … I want to keep this up.', by: 'Parent of a math student, after a session' },
    { quote: 'I really like the idea of the same tutor helping him throughout.', by: 'Parent, on keeping one tutor across subjects' },
  ],

  /* The date on the privacy page. Change it whenever that page's wording changes. */
  privacyUpdated: 'December 26, 2026',

  /*
    Visitor counting with GoatCounter (no cookies). Enter the code chosen at goatcounter.com:
    'solvewithsaud' for solvewithsaud.goatcounter.com. While this is empty nothing is counted or sent.
    The privacy page covers this as basic technical information.
  */
  goatcounter: 'saudshaikh',
  degrees: [
    {
      degree: 'Bachelor of Science in Chemistry',
      honors: 'summa cum laude',
      school: 'Virginia Commonwealth University',
      completed: true,
    },
    /* Saud confirmed on 26 December 2026 that he has graduated. */
    { degree: 'Master of Business Administration', honors: '', school: 'Ashland University', completed: true },
  ],
  students: 'middle school, high school and college students',

  /*
    Advertising measurement is OFF. Read docs/CAMPAIGNS.md before changing it.
    While enabled is false the site ships no consent control, loads no adapter
    and its security policy blocks every outside request.
  */
  advertising: {
    enabled: false,
    adapterFile: '',
    allowedHosts: [],
  },
};

export const priceLine = `$${site.rate} for ${site.minutes} minutes`;

export const goals = [
  { id: 'understand', label: 'Understand a concept', phrase: 'understand a concept' },
  { id: 'homework', label: 'Work through homework', phrase: 'work through homework' },
  { id: 'test', label: 'Prepare for a test', phrase: 'prepare for a test' },
  { id: 'confidence', label: 'Build confidence', phrase: 'build confidence' },
];
