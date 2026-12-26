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

  /* General hours only. Square decides what is really open. Keep it matching Square. */
  hours: 'Sessions are on weekday evenings, <span class="nb">8–11 p.m.,</span> and weekend mornings, <span class="nb">9 a.m.–noon,</span> Eastern Time.',

  experience: '10+ years of tutoring experience',
  email: 'solvewithsaud@gmail.com',
  replyTime: 'I usually reply within 24 hours.',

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
    { quote: '95 on my final exam, probably a B for the course', by: 'Biology student', course: 'biology' },
    { quote: 'We’re gonna book you again next week! … I want to keep this up.', by: 'Parent of a math student, after a session' },
    { quote: '100 on the quiz! … Makes sense thank you!', by: 'Biology student', course: 'biology' },
    { quote: 'I really like the idea of the same tutor helping him throughout.', by: 'Parent, on keeping one tutor across subjects' },
  ],

  /*
    Facts for the privacy page that only Saud can confirm. Each is left off the page while it is empty.
    Write one or two plain sentences that are true today. "npm run check" lists the ones still missing.
  */
  privacyUpdated: 'December 26, 2026',
  privacyFacts: {
    /* How long emails, homework and session notes are kept, and when they are deleted. */
    retention: '',
    /* Any AI assistant or other service that reads emails or homework to help prepare a session. */
    tools: '',
    /* Whether each family gets their own whiteboard, and when a board is cleared. */
    whiteboard: '',
    /* Whether sessions are ever recorded or transcribed. */
    recording: '',
  },

  /*
    Visitor counting with GoatCounter (no cookies). Enter the code chosen at goatcounter.com:
    'solvewithsaud' for solvewithsaud.goatcounter.com. While this is empty nothing is counted or sent.
    The privacy page rewrites itself to match.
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
