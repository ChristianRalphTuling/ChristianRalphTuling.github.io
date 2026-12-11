/* =====================================================================
   content.js  -  EDIT HERE.
   This is the only file you need to change to update your website.
   Keep it in the same place as index.html, work.html and hire.html.
   ===================================================================== */

const SITE = {
  name: 'Christian Ralph Tuling',
  firstName: 'Christian Ralph',
  profileRole: 'Video editor, photo editor and content creator',
  status: 'Available for new projects',                      // leave empty ('') to hide
  intro: 'A reliable video editor you can call on for your content, ideas, and more.',
  photo: 'profile.jpg',                                      // your portrait: a square-ish photo works best
  photoPosition: '50% 20%',                                  // moves the photo inside the frame (x y)
  statement: 'I always start with a plan. To keep everything organized, and visually pleasing without overdoing my edits',
  about: [
    `You don't even have to think about what your next content may be, I will write your script, explain how to shoot it, and once you're done, let me handle the rest😉`,
    `It is time for you to reclaim the time you have lost, and let a reliable guy to handle most of your online work. Can't wait to work with you.`
  ],
  skills: 'Video editing, photo editing, short-form content, storytelling',
  email: 'christianralphtuling30@gmail.com',
  /* Contact form: make a free form at formspree.io and paste its address here
     (it looks like https://formspree.io/f/abcdwxyz). While this is empty, the
     Send button opens the visitor's email app with the message filled in. */
  formEndpoint: 'https://formspree.io/f/xrpkpkvy',
  socials: [
    { label: 'TikTok',    url: 'https://www.tiktok.com/@gladget8' },
    { label: 'Instagram', url: 'https://www.instagram.com/christianralph_va' }
  ]
};

/* icon can be: video, photo, script, assist */
const SERVICES = [
  { icon: 'video',  title: 'Video editing',      text: 'Reels, ads and short-form edits that stay clean, on-brand and easy to watch.' },
  { icon: 'photo',  title: 'Photo editing',      text: 'Careful retouching and graphics for products, events and social posts.' },
  { icon: 'script', title: 'Scripts & planning', text: 'Content ideas, scripts and a simple shooting guide, so you know exactly what to film.' },
  { icon: 'assist', title: 'Virtual assistance', text: 'Online admin and content support, so you can focus on running your business.' }
];

const STEPS = [
  { title: 'Brief',    text: 'Tell me about your business, your goal and the feeling you want.' },
  { title: 'Script',   text: 'I write the script and a simple shot guide, so you know what to film.' },
  { title: 'Edit',     text: 'Once you have shot it, I handle the cuts, pacing and polish.' },
  { title: 'Delivery', text: 'You get finished files that are ready to post.' }
];

const TESTIMONIALS = [
  { name: 'Alex', text: "Christian's a great team player and always does amazing works!" },
  { name: 'Tori', text: 'Beyond grateful having Christian, even for such a small amount of time, he delivered good results for me.' }
];

/* ---- Videos and photos --------------------------------------------------
   To add one, copy a line, paste it below, and change the details.
   type   : 'video' or 'photo' (you can leave it out: it is worked out
            from the file name)
   src    : the file in your repo (edit-1.mp4 or photo-1.jpg)
   poster : cover image for a video (recommended)
   link   : TikTok / Instagram / YouTube / Drive link to the original (optional)
   wide   : optional. true puts a video in the big Featured row, false keeps
            it in the Reels grid. Leave it out and the page decides from
            the shape of the video (landscape videos become Featured).

   Videos play muted while they are on screen. Tap one to see it with sound.
   If a video file is missing, its poster is shown instead.
   ------------------------------------------------------------------------ */
const WORKS = [
  { type:'video', title:'Money Matters',   desc:'investment, property, equity', src:'edit-1.mp4', poster:'edit-1.jpg', link:'' },
  { type:'photo', title:'Cinnamon Roll',  desc:'Baking Business', src:'photo-1.jpg' },
  { type:'photo', title:'McLaren',  desc:'My very own edit of this car', src:'photo-2.jpg' },
  { type:'video', title:'Dating Advice',   desc:'Before and after edit', src:'edit-2.mp4', poster:'edit-2.jpg', link:'' },
  { type:'video', title:'Elon Musk', desc:'being useful in life', src:'edit-3.mp4', poster:'edit-3.jpg', link:'' },
  { type:'photo', title:'Kobo Toolbox School Seminar',desc:'For Davao Oriental State Uni', src:'photo-3.jpg' },
  { type:'photo', title:'Photo title four', desc:'One line about this photo', src:'photo-4.jpg' },
  { type:'video', title:'Luke Bellingham',  desc:'content for existing subscribers', src:'edit-4.mp4', poster:'edit-4.jpg', link:'' },
  { type:'video', title:'Superman Punch',  desc:'Muay thai tutorial kids camp', src:'edit-5.mp4', poster:'edit-5.jpg', link:'' },
  { type:'video', title:'KOLT REALTY',   desc:'Canada', src:'edit-6.mp4', poster:'edit-6.jpg', link:'https://drive.google.com/file/d/1YwMLMU4mkG9YBsdZjSSPoYX7zDUVgZIR/view?usp=drivesdk' },
  { type:'video', title:'Axe&Hatchet',   desc:'Canadian Grooming Club', src:'edit-7.mp4', poster:'edit-7.jpg', link:'https://drive.google.com/file/d/1aPsXhHrqW8GZhdemzBEXpaiWDgssb0kw/view?usp=drivesdk' },
  { type:'video', title:'Modern Ambition',   desc:'Canada', src:'edit-8.mp4', poster:'edit-8.jpg', link:'https://drive.google.com/file/d/1lsyMcIAFMve2ecYZ1SbhU4IMVOItwcIN/view?usp=drivesdk' },
  { type:'video', title:'Advice',   desc:'KOLT REALTY', src:'edit-9.mp4', poster:'edit-9.jpg', link:'https://drive.google.com/file/d/1ziv4QFsGxupShvGHmtkNSPyBsyKsEfnT/view?usp=drivesdk' },
  { type:'video', title:'SAGA Martial Arts',   desc:'CANADA', src:'edit-10.mp4', poster:'edit-10.jpg', link:'https://drive.google.com/file/d/1HscAuMKQvpIwAzKXXTlYld2Y9CYPn6N4/view?usp=drivesdk' }
];

/* ---- Certificates -------------------------------------------------------
   One line per certificate. Add as many as you like.
   ------------------------------------------------------------------------ */
const CERTS = [
  { title:'Canva Essentials',   src:'cert-1.jpg' },
  { title:'AI Skills for Students',   src:'cert-2.jpg' },
  { title:'Canva Visual Suite', src:'cert-3.jpg' },
  { title:'EF SET Certificate',  src:'cert-4.jpg' },
  { title:'TEFL Certificate',  src:'cert-5.jpg' },
  { title:'Workplace Communication',   src:'cert-6.jpg' },
  { title:'Google Ads Apps Certificate',   src:'cert-7.jpg' },
  { title:'Microsoft Digital Literacy',   src:'cert-8.jpg' },
  { title:'Introduction to Content Creation',   src:'cert-9.jpg' }
];
