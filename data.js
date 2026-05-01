/* ═══════════════ DATA LAYER ═══════════════ */

const STAGES = [
  {
    id: 1, name: 'Registration', icon: '📋',
    simple: 'Registration is signing up to tell the government you want to vote. Without it, you can\'t participate.',
    analogy: '🎯 Think of it like buying a ticket before entering a concert — no ticket, no entry!',
    detail: 'Voter registration involves submitting your name, address, and proof of identity to your local election authority. Most countries have online portals, mail-in forms, or walk-in offices. Some countries register you automatically when you turn 18, while others require you to opt in. Deadlines vary — some allow same-day registration, others require weeks in advance.',
    quiz: 'Did you know? In some countries, you\'re automatically registered when you turn 18! Is that the case where you live?'
  },
  {
    id: 2, name: 'Candidates & Campaigns', icon: '🏛️',
    simple: 'Candidates are people asking for your vote. Campaigns are how they tell you what they plan to do.',
    analogy: '🎯 It\'s like a job interview — candidates present their "resume" and you\'re the hiring manager!',
    detail: 'Candidates run on platforms — sets of policies and promises. They campaign through rallies, ads, debates, and social media. To evaluate them fairly, look at their track record, specific plans (not just slogans), and whether their promises are realistic. Check multiple news sources and official candidate pages.',
    quiz: 'Quick thought: What\'s one issue you care about most? That can help you compare candidates!'
  },
  {
    id: 3, name: 'Voting Methods', icon: '🗳️',
    simple: 'You can vote in person at a polling station, by mail, or sometimes online. Each has its own process.',
    analogy: '🎯 Like ordering food — you can dine in, take out, or get delivery. Same meal, different ways!',
    detail: 'In-person voting happens at designated polling stations on election day or during early voting. Mail/postal voting lets you send your ballot by post before election day. Some places offer electronic or online voting. Each method has its own deadlines and ID requirements. Early voting can help you avoid long queues.',
    quiz: 'Do you know which voting methods are available in your area? I can help you find out!'
  },
  {
    id: 4, name: 'Vote Counting', icon: '🔢',
    simple: 'After polls close, every single vote is carefully counted — often with observers watching to keep it fair.',
    analogy: '🎯 Imagine counting every grain of rice in a jar — slowly, carefully, with witnesses!',
    detail: 'Votes are counted at designated centers under supervision. Methods include hand counting and electronic tabulation. Most democracies have independent observers, recounting procedures, and audit trails. Results may come in stages — early results can shift as more votes are counted, especially mail-in ballots.',
    quiz: 'Fun fact: Some countries announce results within hours, others take days or weeks. The wait can be nerve-wracking!'
  },
  {
    id: 5, name: 'Results', icon: '📊',
    simple: 'Results show who won. They can be close or decisive, and the process ensures fairness through verification.',
    analogy: '🎯 Like the final score of a match — except this match shapes your community\'s future!',
    detail: 'Official results are certified after all votes are counted and verified. If margins are extremely close, automatic recounts may be triggered. Winners take office after a transition period. In some systems, a candidate needs a majority; in others, a plurality is enough. Understanding your local system helps you interpret results correctly.',
    quiz: 'Your vote matters! Some elections have been decided by literally a handful of votes.'
  }
];

const CHECKLIST_STEPS = [
  {
    id: 'status',
    label: 'Check registration status',
    guidance: 'Verify if you are currently on the voter rolls. Most countries have a simple online lookup tool where you just enter your name and zip/postal code.',
    firstTimeGuidance: 'Since it\'s your first time, you likely haven\'t checked this yet. It\'s the perfect place to start!'
  },
  {
    id: 'register',
    label: 'Register to vote',
    guidance: 'Complete your registration form. You\'ll typically need a government ID and proof of address.',
    urgentGuidance: '⚠️ You must register first — this is urgent as deadlines may be approaching!',
    firstTimeGuidance: '🌱 As a new voter, this is your most important task. I can help you find the online portal for your area.'
  },
  {
    id: 'eligibility',
    label: 'Verify eligibility',
    guidance: 'Confirm you meet the age (usually 18+), citizenship, and residency requirements for your specific region.',
    firstTimeGuidance: 'Don\'t worry, if you\'re a citizen and over 18, you\'re almost certainly eligible!'
  },
  {
    id: 'location',
    label: 'Find polling location',
    guidance: 'Look up your assigned polling station. Note the hours and the best way to get there.',
    firstTimeGuidance: 'Your polling place is usually near your home. I can help you find the lookup tool.'
  },
  {
    id: 'documents',
    label: 'Prepare required documents',
    guidance: 'Gather your ID, registration card, or any other required paperwork. Set them aside so you don\'t forget them!',
    firstTimeGuidance: 'Check if your region requires a photo ID. It\'s better to be over-prepared!'
  },
  {
    id: 'vote',
    label: 'Cast your vote',
    guidance: 'Head to the polls (or mail your ballot)! Follow the instructions provided by the poll workers.',
    firstTimeGuidance: 'You\'ve got this! Just follow the signs and don\'t be afraid to ask poll workers for help if you\'re confused.'
  }
];

const TIMELINE_ITEMS = [
  { label: 'Phase 1', event: 'Registration Opens', date: 'Varies by region', note: 'Register as early as possible', urgent: false },
  { label: 'Deadline', event: 'Registration Deadline', date: 'Usually 2-4 weeks before election', note: 'Don\'t miss this!', urgent: true },
  { label: 'Phase 2', event: 'Early Voting Period', date: 'Typically 1-2 weeks before election day', note: 'Beat the crowds — vote early if you can', urgent: false },
  { label: 'Election Day', event: 'Election Day', date: 'Check your local schedule', note: 'Polls usually open early morning to evening', urgent: true },
  { label: 'After', event: 'Results Announced', date: 'Hours to weeks after voting ends', note: 'Official results are certified after counting', urgent: false }
];

const MYTHS = [
  { myth: 'My vote doesn\'t matter', truth: 'Elections have been decided by as few as 1-2 votes. Every ballot shifts the outcome. Your voice is literally the foundation of democracy.' },
  { myth: 'Voting is too complicated', truth: 'It\'s just a few simple steps — register, show up, mark your choice, done. Millions of first-time voters do it successfully every election.' },
  { myth: 'All politicians are the same', truth: 'Candidates have very different policies on healthcare, education, taxes, and more. Your vote decides which direction your community takes.' },
  { myth: 'Young people\'s votes don\'t count', truth: 'Youth turnout can swing entire elections. Politicians pay attention to demographics that actually show up to vote.' },
  { myth: 'I can\'t vote if I moved recently', truth: 'Most places allow you to update your registration. Some even offer same-day registration. Check your local rules!' },
  { myth: 'Voting takes all day', truth: 'Most people spend 15-30 minutes voting. Early voting and mail ballots make it even more convenient.' }
];

const TIPS = [
  'Avoid peak hours (10 AM - 2 PM) for shorter lines.',
  'Double-check your documents before leaving home.',
  'Weekends may be crowded; consider early voting if available.',
  'Your vote is your voice. Every single one counts!',
  'Check your registration status at least 2 weeks before an election.',
  'Bring a friend to vote — it\'s more fun and boosts turnout!',
  'Research candidates\' actual policy positions, not just their slogans.',
  'Many employers are required to give you time off to vote.'
];

const CITIES = {
  'United States': ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'],
  'India': ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata'],
  'United Kingdom': ['London', 'Birmingham', 'Manchester', 'Glasgow', 'Liverpool', 'Leeds'],
  'Other': ['Paris', 'Berlin', 'Tokyo', 'Sydney', 'Toronto', 'Madrid']
};

const FIRST_TIME_TIPS = [
  '✋ Arrive early to avoid the longest queues.',
  '🪪 Carry a valid government ID just in case.',
  '👥 Expect some queues — it\'s a sign of a healthy democracy!',
  '🤔 Don\'t be afraid to ask poll workers for help with the ballot.'
];

const QA_RESPONSES = {
  'id': { q: 'Do I need ID to vote?', a: 'ID requirements vary by location. Many places require a government-issued photo ID. Some accept utility bills or registration cards. Check your local election authority\'s website for exact requirements — it\'s usually listed clearly!' },
  'miss': { q: 'What if I miss registration?', a: 'Some places offer same-day registration or grace periods. If you missed the deadline, check if your area has these options. For future elections, set a reminder well before the deadline!' },
  'age': { q: 'What age can I vote?', a: 'In most countries, the voting age is 18. A few countries allow voting at 16 or 17 for certain elections. Check your local laws — you might be eligible sooner than you think!' },
  'where': { q: 'Where do I vote?', a: 'You vote at your assigned polling station, which is based on your registered address. Check your voter registration card, or look up your polling place on your election authority\'s website.' },
  'mail': { q: 'Can I vote by mail?', a: 'Many places offer mail-in or absentee voting. You typically need to request a ballot in advance. Check your local rules for deadlines and eligibility — it\'s a great option if you can\'t make it in person!' },
  'change': { q: 'Can I change my vote?', a: 'In most systems, once you cast your ballot, it\'s final. That\'s why it\'s important to research candidates beforehand. Some places that offer early voting by mail may allow you to change before election day — check local rules.' }
};
