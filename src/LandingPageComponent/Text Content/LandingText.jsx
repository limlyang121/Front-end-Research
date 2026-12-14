// Text shown on the landing page. Content only; LandingPage.js does the layout.

export const nextUpdate = [
  'Add Backend pagination for Reviewer',
  'Add Button (1,2,3,4 and etc) and only show 5 thing at once in changelog ',
  'Add Front-end and Backend for Conference chair',
  'Add More animation for better User experience (when user click download and etc',
  'Design a better Landing page (On this)',
  'Change the limit of filename to exceed 50(50 only for now because i set the varchar to 50 when i first start the project',
];

export const howItWorks = [
  'Author add a new Papers',
  'Reviewers Bid the Papers',
  'Conferece Allocate/Allow the Reviewers to Reviews ',
  'Reviewer review the Paper ',
  'Once there are more than 5 Review for that paper, Conference can close the Bidding ',
  'Once all reviewer done review the papers, the conference can accept/reject the paper by see the reviewer review ',
  "Once Paper is Accepted/Rejected, Reviewer won't be able to Edit the review ",
];

export const howItWorksNotes = [
  'In step 6, Conference can Unbid the reviewer bid if needed',
  "Author can only delete paper when Bidding still Open. Once close, the author can't delete papers",
];

export const demoAccountNotes = [
  "User above can't be modified (Update, Delete, Reset password)",
  "All Password for existing account is 'test123' (can check in PostgreSQL which account is premade)",
  'the username can be checked with Admin - User Account',
];

export const changeLog = [
  'Add sweetalert2 for better confirmation and alert popups in the system',
  'Added Pagination in Reviewer (Bid Paper section) And Add more dummy data to test if pagination is working',
  'Added Pagionation in Reviewer (Review Paper section) for backend and Front-end',
  'Pagination for Author Completed (Front-end And Backend), Reviewer halfway',
  'Add Pagination for Author on front-end (Backend when i insert enough dummy data)',
  'Add Pagination on User Account in Both Front-End and Backend',
  'Backlog implemented',
];

export const DEMO_PASSWORD = 'test123';

export const demoAccounts = [
  { username: 'admin', role: 'Admin' },
  { username: 'author', role: 'Author' },
  { username: 'reviewer', role: 'Reviewer' },
  { username: 'conference', role: 'Conference Chair' },
];

export const profileLinks = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/edy-kelvianto-440156202/' },
  { name: 'GitHub', url: 'https://github.com/limlyang121' },
];

export const codeLinks = [
  { name: 'React.JS Code', url: 'https://github.com/limlyang121/Front-end-Research' },
  { name: 'Spring Code', url: 'https://github.com/limlyang121/Back-end-Research' },
];
