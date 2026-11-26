/* =====================================================================
   OAK GROVE CHRISTIAN CHURCH APP — SETTINGS
   This is the main file you edit to change church info, links and the
   home-screen blocks. Sermons, events and the prayer list each have
   their own file in the /content folder.
   ===================================================================== */

window.APP_CONFIG = {
  churchName: "Oak Grove Christian Church",
  shortName: "Oak Grove",
  tagline: "Disciples Make Disciples",
  welcome: "Welcome to Oak Grove",

  // Photos (in the /images folder). Swap in any photo by saving it to
  // /images and changing the file name here. Wide photos ~1400px work best.
  heroImage: "images/hero.jpg",          // big photo at the top of Home
  sermonImage: "images/sky.jpg",         // used for sermons that have no "image" of their own
  findUsImage: "images/church-wide.jpg", // "Find us" card on Home

  address: "436 Jim Elliott Rd, Elizabethton, TN 37643",
  mapsUrl: "https://maps.google.com/?q=436+Jim+Elliott+Rd,+Elizabethton,+TN+37643",
  website: "https://www.ogcctn.church",

  // Weekly gatherings. "day" drives the live countdown on Home:
  // 0 = Sunday, 1 = Monday ... 3 = Wednesday ... 6 = Saturday.
  services: [
    { name: "Sunday Mornings", day: 0, time: "11:00 AM" },
    { name: "Sunday Nights", day: 0, time: "6:00 PM" },
    { name: "Wednesday Nights", day: 3, time: "6:30 PM" }
  ],

  // Church Center (Planning Center)
  givingUrl: "https://oakgrovecc.churchcenter.com/giving",
  // Optional: full Church Center calendar. Leave "" to hide the button.
  calendarUrl: "",

  /* ---------------------------------------------------------------
     PRAYER REQUEST FORM → Google Form (free, unlimited)
     See README.md, "Set up the prayer request form".
     Until googleFormId is filled in, the app sends people to the
     prayer form on your website instead.
     --------------------------------------------------------------- */
  prayerForm: {
    googleFormId: "",          // the long id between /d/e/ and /viewform
    fields: {
      name:    "",             // e.g. "entry.123456789"
      email:   "",
      phone:   "",
      share:   "",             // choices must be: Public / Anonymous / Don't Share
      type:    "",             // choices must be: Prayer Request / Praise Report
      request: ""
    },
    fallbackUrl: "https://www.ogcctn.church/prayer-team"
  },

  /* ---------------------------------------------------------------
     HOME SCREEN BLOCKS
     link:  "#/page" for a page inside the app, or a full https:// URL
     style: "orange" | "dark" | "gray" | "light"  (or add image: "images/x.jpg")
     size:  "wide" (full width) or leave out for a half-width block
     icon:  play, give, pray, list, calendar, hello, video, phone,
            map, facebook, instagram, kids, youth, globe, heart
     special block: type "sermon" shows the latest sermon as a big card.
     The next upcoming event always shows under the blocks.
     --------------------------------------------------------------- */
  tiles: [
    { type: "sermon", link: "#/sermons", style: "photo", size: "wide", icon: "play" },
    { title: "Prayer Request", subtitle: "We'd love to pray for you", link: "#/prayer", style: "orange", icon: "pray" },
    { title: "Prayer List", subtitle: "Pray with us", link: "#/prayers", style: "dark", icon: "list" },
    { title: "Events", subtitle: "What's coming up", link: "#/events", style: "dark", icon: "calendar" },
    { title: "Give", subtitle: "Online giving", link: "give", style: "orange", icon: "give" }
  ]
};
