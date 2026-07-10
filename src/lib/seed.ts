// Seed data for the church management prototype.
// Deterministic — no randomness so charts stay stable across renders.

export type ContactType = "Member" | "Visitor" | "WellWisher" | "Donor" | "MinistryPartner";
export type EventType = "SundayService" | "MidweekPrayer" | "CellGroup" | "SundaySchool" | "YouthMeeting";
export type Role =
  | { kind: "MainPastor"; name: string }
  | { kind: "BranchPastor"; name: string; branchId: string }
  | { kind: "CellGroupLeader"; name: string; branchId: string; cellGroupId: string }
  | { kind: "YouthLeader"; name: string }
  | { kind: "Finance"; name: string };

export interface Branch {
  id: string;
  name: string;
  type: "Main" | "Daughter";
  address: string;
  establishedDate: string;
  leaderContactId: string;
  parentBranchId: string | null;
  color: string; // hex for chip
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  householdId: string | null;
  homeBranchId: string;
  contactType: ContactType[];
  primaryStatus: string;
  tags: string[];
  joinedDate: string;
}

export interface Household {
  id: string;
  name: string;
}

export interface EventSeries {
  id: string;
  name: string;
  type: EventType;
  recurrenceRule: string;
  defaultLocation: string;
  defaultLeaderId: string;
  ownerBranchId: string;
  active: boolean;
}

export interface EventInstance {
  id: string;
  name: string;
  eventSeriesId: string | null;
  category: "RecurringInstance" | "NonRecurring";
  type: EventType;
  startDateTime: string;
  endDateTime: string;
  location: string;
  capacity: number;
  ownerBranchId: string;
}

export interface Attendance {
  id: string;
  contactId: string;
  eventId: string;
  checkedInAt: string;
  homeBranchId: string; // captured at checkin
  method: "Kiosk" | "Staff" | "SelfCheck";
}

export interface Giving {
  id: string;
  contactId: string;
  eventId: string | null;
  amount: number;
  fund: string;
  date: string;
  branchId: string;
}

export interface CareInteraction {
  id: string;
  contactId: string;
  staffContactId: string;
  date: string;
  category: "Hospital Visit" | "Counseling" | "Bereavement" | "Prayer Request" | "Follow-Up";
  notes: string;
  sensitive: boolean;
}

export interface StatusChange {
  id: string;
  contactId: string;
  fromStatus: string;
  toStatus: string;
  date: string;
  changedBy: string;
}

// -------------- Branches ----------------
export const branches: Branch[] = [
  { id: "b-main", name: "Grace Central", type: "Main", address: "120 Palm Ave, Downtown", establishedDate: "1998-03-14", leaderContactId: "c-001", parentBranchId: null, color: "#B4553B" },
  { id: "b-north", name: "Grace North", type: "Daughter", address: "45 Oakridge Rd, North Hills", establishedDate: "2008-06-22", leaderContactId: "c-002", parentBranchId: "b-main", color: "#7BA05B" },
  { id: "b-east", name: "Grace East", type: "Daughter", address: "88 Riverside Blvd, Eastwood", establishedDate: "2012-09-04", leaderContactId: "c-003", parentBranchId: "b-main", color: "#C9944A" },
  { id: "b-south", name: "Grace South", type: "Daughter", address: "12 Bayview St, Southport", establishedDate: "2015-01-18", leaderContactId: "c-004", parentBranchId: "b-main", color: "#5B84A0" },
  { id: "b-west", name: "Grace West", type: "Daughter", address: "301 Sunset Way, Westfield", establishedDate: "2019-11-30", leaderContactId: "c-005", parentBranchId: "b-main", color: "#8B6BA0" },
];

export const branchById = (id: string) => branches.find((b) => b.id === id)!;

// -------------- Households ----------------
export const households: Household[] = [
  { id: "h-01", name: "Okafor Family" },
  { id: "h-02", name: "Martinez Family" },
  { id: "h-03", name: "Chen Family" },
  { id: "h-04", name: "Patel Family" },
  { id: "h-05", name: "Adams Family" },
  { id: "h-06", name: "Nguyen Family" },
  { id: "h-07", name: "Kim Family" },
  { id: "h-08", name: "Williams Family" },
];

// -------------- Contacts ----------------
// Leaders first (c-001..c-005 are branch leaders; also 2 main pastors)
const firstNames = ["Adaeze", "Samuel", "Priya", "David", "Grace", "Michael", "Ruth", "Emmanuel", "Sarah", "Joshua", "Esther", "Daniel", "Mary", "Peter", "Hannah", "Isaac", "Rebecca", "Andrew", "Deborah", "Timothy", "Naomi", "Caleb", "Lydia", "Nathan", "Abigail", "Philip", "Miriam", "Stephen", "Rachel", "Elijah", "Leah", "Jonathan", "Sophia", "Matthew", "Eunice", "Benjamin", "Tabitha", "Aaron", "Joanna", "Jeremiah", "Chloe", "Simon", "Anna", "Mark", "Julia", "Luke", "Susanna", "Paul", "Phoebe", "Silas", "Damaris", "Titus", "Priscilla", "Barnabas", "Dorcas", "Zachary", "Junia", "Alexander", "Claudia", "Nicholas"];
const lastNames = ["Okafor", "Martinez", "Chen", "Patel", "Adams", "Nguyen", "Kim", "Williams", "Achebe", "Rivera", "Wong", "Sharma", "Bennett", "Tran", "Park", "Johnson", "Eze", "Lopez", "Liu", "Kapoor"];

function makeContacts(): Contact[] {
  const list: Contact[] = [];
  // pastors + branch leaders
  const leaders = [
    { id: "c-001", first: "Emmanuel", last: "Okafor", branch: "b-main", role: "Senior Pastor", tags: ["Leadership"] },
    { id: "c-p02", first: "Ruth", last: "Adekunle", branch: "b-main", role: "Senior Pastor", tags: ["Leadership"] },
    { id: "c-002", first: "Samuel", last: "Nguyen", branch: "b-north", role: "Branch Pastor", tags: ["Leadership"] },
    { id: "c-003", first: "Priya", last: "Patel", branch: "b-east", role: "Branch Pastor", tags: ["Leadership"] },
    { id: "c-004", first: "David", last: "Martinez", branch: "b-south", role: "Branch Pastor", tags: ["Leadership"] },
    { id: "c-005", first: "Grace", last: "Chen", branch: "b-west", role: "Branch Pastor", tags: ["Leadership"] },
    { id: "c-yl", first: "Joshua", last: "Bennett", branch: "b-main", role: "Youth Leader", tags: ["Leadership", "Youth"] },
  ];
  leaders.forEach((l, i) => {
    list.push({
      id: l.id,
      firstName: l.first,
      lastName: l.last,
      email: `${l.first.toLowerCase()}@gracechurch.org`,
      phone: `+1 555-01${String(i).padStart(2, "0")}-2000`,
      address: branchById(l.branch).address,
      dateOfBirth: `197${i % 10}-0${(i % 9) + 1}-15`,
      householdId: `h-0${(i % 8) + 1}`,
      homeBranchId: l.branch,
      contactType: ["Member"],
      primaryStatus: l.role,
      tags: l.tags,
      joinedDate: "2005-01-10",
    });
  });

  // Regular members — 55 more, deterministic distribution
  const types: ContactType[][] = [["Member"], ["Member", "Donor"], ["Visitor"], ["Member"], ["Member"], ["WellWisher"], ["Member", "MinistryPartner"], ["Member"], ["Visitor"], ["Member", "Donor"]];
  const statuses = ["Active Member", "Active Member", "Active Member", "New Visitor", "Regular Attender", "Active Member", "Partner", "Active Member", "First-Time Visitor", "Active Member"];
  const branchIds = branches.map((b) => b.id);
  for (let i = 0; i < 55; i++) {
    const bId = branchIds[i % 5];
    const isYouth = i % 4 === 0;
    const tags: string[] = [];
    if (isYouth) tags.push("Youth");
    if (i % 5 === 0) tags.push("Worship Team");
    if (i % 7 === 0) tags.push("Ushering");
    if (i % 9 === 0) tags.push("Sunday School");
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 3) % lastNames.length];
    list.push({
      id: `c-${String(100 + i).padStart(3, "0")}`,
      firstName: fn,
      lastName: ln,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}@example.com`,
      phone: `+1 555-${String(200 + i).padStart(3, "0")}-${String(1000 + i * 7).slice(-4)}`,
      address: `${100 + i * 3} ${["Maple", "Cedar", "Elm", "Pine", "Birch"][i % 5]} St`,
      dateOfBirth: isYouth ? `200${5 + (i % 5)}-0${(i % 9) + 1}-${(i % 27) + 1}` : `198${i % 10}-0${(i % 9) + 1}-${(i % 27) + 1}`,
      householdId: `h-0${(i % 8) + 1}`,
      homeBranchId: bId,
      contactType: types[i % types.length],
      primaryStatus: statuses[i % statuses.length],
      tags,
      joinedDate: `20${20 + (i % 5)}-0${(i % 9) + 1}-15`,
    });
  }
  return list;
}

export const contacts: Contact[] = makeContacts();
export const contactById = (id: string) => contacts.find((c) => c.id === id);

// -------------- Event Series ----------------
export const eventSeries: EventSeries[] = [
  ...branches.map<EventSeries>((b) => ({
    id: `es-ss-${b.id}`,
    name: `Sunday Service — ${b.name}`,
    type: "SundayService",
    recurrenceRule: "Every Sunday 10:00 AM",
    defaultLocation: `${b.name} Sanctuary`,
    defaultLeaderId: b.leaderContactId,
    ownerBranchId: b.id,
    active: true,
  })),
  ...branches.map<EventSeries>((b) => ({
    id: `es-mid-${b.id}`,
    name: `Midweek Prayer — ${b.name}`,
    type: "MidweekPrayer",
    recurrenceRule: "Every Wednesday 7:00 PM",
    defaultLocation: `${b.name} Chapel`,
    defaultLeaderId: b.leaderContactId,
    ownerBranchId: b.id,
    active: true,
  })),
  // Cell groups: 2-3 per branch
  ...branches.flatMap<EventSeries>((b, i) => {
    const count = i % 2 === 0 ? 3 : 2;
    return Array.from({ length: count }).map((_, j) => ({
      id: `es-cg-${b.id}-${j + 1}`,
      name: `${b.name} Cell Group ${j + 1}`,
      type: "CellGroup",
      recurrenceRule: "Every Friday 7:30 PM",
      defaultLocation: `Host home — ${["North Zone", "South Zone", "Central Zone"][j]}`,
      defaultLeaderId: b.leaderContactId,
      ownerBranchId: b.id,
      active: true,
    }));
  }),
  {
    id: "es-youth-main",
    name: "Cross-Branch Youth Meeting",
    type: "YouthMeeting",
    recurrenceRule: "Every Saturday 5:00 PM",
    defaultLocation: "Grace Central Youth Hall",
    defaultLeaderId: "c-yl",
    ownerBranchId: "b-main",
    active: true,
  },
];
export const seriesById = (id: string) => eventSeries.find((s) => s.id === id);

// -------------- Event Instances ----------------
// Generate the last 6 Sunday services per branch + 6 Youth Meetings + upcoming week
function makeEvents(): EventInstance[] {
  const evs: EventInstance[] = [];
  const today = new Date("2026-07-10T00:00:00");
  // Past 6 Sundays per branch
  for (let w = 6; w >= 1; w--) {
    const d = new Date(today);
    d.setDate(d.getDate() - (d.getDay() === 0 ? 7 * w : d.getDay() + 7 * (w - 1)));
    branches.forEach((b) => {
      evs.push({
        id: `ev-ss-${b.id}-w${w}`,
        name: `Sunday Service — ${b.name}`,
        eventSeriesId: `es-ss-${b.id}`,
        category: "RecurringInstance",
        type: "SundayService",
        startDateTime: `${d.toISOString().slice(0, 10)}T10:00:00`,
        endDateTime: `${d.toISOString().slice(0, 10)}T12:00:00`,
        location: `${b.name} Sanctuary`,
        capacity: 300,
        ownerBranchId: b.id,
      });
    });
    // Youth meetings on Saturday
    const sat = new Date(d);
    sat.setDate(sat.getDate() - 1);
    evs.push({
      id: `ev-youth-w${w}`,
      name: "Cross-Branch Youth Meeting",
      eventSeriesId: "es-youth-main",
      category: "RecurringInstance",
      type: "YouthMeeting",
      startDateTime: `${sat.toISOString().slice(0, 10)}T17:00:00`,
      endDateTime: `${sat.toISOString().slice(0, 10)}T20:00:00`,
      location: "Grace Central Youth Hall",
      capacity: 200,
      ownerBranchId: "b-main",
    });
    // Midweek prayer per branch
    const wed = new Date(d);
    wed.setDate(wed.getDate() - 4);
    branches.forEach((b) => {
      evs.push({
        id: `ev-mid-${b.id}-w${w}`,
        name: `Midweek Prayer — ${b.name}`,
        eventSeriesId: `es-mid-${b.id}`,
        category: "RecurringInstance",
        type: "MidweekPrayer",
        startDateTime: `${wed.toISOString().slice(0, 10)}T19:00:00`,
        endDateTime: `${wed.toISOString().slice(0, 10)}T20:30:00`,
        location: `${b.name} Chapel`,
        capacity: 120,
        ownerBranchId: b.id,
      });
    });
  }
  // Upcoming this week
  const upcomingSun = new Date(today);
  upcomingSun.setDate(upcomingSun.getDate() + ((7 - upcomingSun.getDay()) % 7 || 7));
  branches.forEach((b) => {
    evs.push({
      id: `ev-ss-${b.id}-upcoming`,
      name: `Sunday Service — ${b.name}`,
      eventSeriesId: `es-ss-${b.id}`,
      category: "RecurringInstance",
      type: "SundayService",
      startDateTime: `${upcomingSun.toISOString().slice(0, 10)}T10:00:00`,
      endDateTime: `${upcomingSun.toISOString().slice(0, 10)}T12:00:00`,
      location: `${b.name} Sanctuary`,
      capacity: 300,
      ownerBranchId: b.id,
    });
  });
  const upcomingSat = new Date(upcomingSun);
  upcomingSat.setDate(upcomingSat.getDate() - 1);
  evs.push({
    id: "ev-youth-upcoming",
    name: "Cross-Branch Youth Meeting",
    eventSeriesId: "es-youth-main",
    category: "RecurringInstance",
    type: "YouthMeeting",
    startDateTime: `${upcomingSat.toISOString().slice(0, 10)}T17:00:00`,
    endDateTime: `${upcomingSat.toISOString().slice(0, 10)}T20:00:00`,
    location: "Grace Central Youth Hall",
    capacity: 200,
    ownerBranchId: "b-main",
  });
  // Today: today per each branch's cell groups for checkin demo
  eventSeries
    .filter((s) => s.type === "CellGroup")
    .forEach((s) => {
      evs.push({
        id: `ev-${s.id}-today`,
        name: s.name,
        eventSeriesId: s.id,
        category: "RecurringInstance",
        type: "CellGroup",
        startDateTime: `${today.toISOString().slice(0, 10)}T19:30:00`,
        endDateTime: `${today.toISOString().slice(0, 10)}T21:00:00`,
        location: s.defaultLocation,
        capacity: 25,
        ownerBranchId: s.ownerBranchId,
      });
    });
  // Also today: Sunday services (for kiosk demo)
  branches.forEach((b) => {
    evs.push({
      id: `ev-ss-${b.id}-today`,
      name: `Sunday Service — ${b.name}`,
      eventSeriesId: `es-ss-${b.id}`,
      category: "RecurringInstance",
      type: "SundayService",
      startDateTime: `${today.toISOString().slice(0, 10)}T10:00:00`,
      endDateTime: `${today.toISOString().slice(0, 10)}T12:00:00`,
      location: `${b.name} Sanctuary`,
      capacity: 300,
      ownerBranchId: b.id,
    });
  });
  // Today's youth meeting
  evs.push({
    id: "ev-youth-today",
    name: "Cross-Branch Youth Meeting",
    eventSeriesId: "es-youth-main",
    category: "RecurringInstance",
    type: "YouthMeeting",
    startDateTime: `${today.toISOString().slice(0, 10)}T17:00:00`,
    endDateTime: `${today.toISOString().slice(0, 10)}T20:00:00`,
    location: "Grace Central Youth Hall",
    capacity: 200,
    ownerBranchId: "b-main",
  });
  return evs;
}

export const events: EventInstance[] = makeEvents();
export const eventById = (id: string) => events.find((e) => e.id === id);

// -------------- Attendance ----------------
function makeAttendance(): Attendance[] {
  const atts: Attendance[] = [];
  let counter = 0;
  events.forEach((e) => {
    if (e.id.includes("today") || e.id.includes("upcoming")) return; // future/current: leave for kiosk
    const branchContacts = contacts.filter((c) => {
      if (e.type === "YouthMeeting") return c.tags.includes("Youth");
      return c.homeBranchId === e.ownerBranchId;
    });
    // 55-85% attendance depending on event index
    const seed = parseInt(e.id.replace(/\D/g, "").slice(0, 3) || "1", 10);
    const rate = 0.55 + ((seed % 30) / 100);
    const attend = branchContacts.slice(0, Math.max(4, Math.floor(branchContacts.length * rate)));
    attend.forEach((c) => {
      counter++;
      atts.push({
        id: `att-${counter}`,
        contactId: c.id,
        eventId: e.id,
        checkedInAt: e.startDateTime,
        homeBranchId: c.homeBranchId,
        method: counter % 3 === 0 ? "Staff" : "Kiosk",
      });
    });
  });
  return atts;
}
export const attendance: Attendance[] = makeAttendance();

// -------------- Giving ----------------
function makeGiving(): Giving[] {
  const gs: Giving[] = [];
  const funds = ["General Fund", "Building Fund", "Youth Ministry Fund", "Missions Fund"];
  let n = 0;
  events.filter((e) => e.type === "SundayService" && !e.id.includes("upcoming") && !e.id.includes("today")).forEach((e) => {
    const branchContacts = contacts.filter((c) => c.homeBranchId === e.ownerBranchId && c.contactType.includes("Donor" as ContactType) || c.homeBranchId === e.ownerBranchId);
    branchContacts.slice(0, 8).forEach((c, i) => {
      n++;
      gs.push({
        id: `g-${n}`,
        contactId: c.id,
        eventId: e.id,
        amount: [25, 50, 75, 100, 150, 200, 500, 1000][i % 8],
        fund: i % 4 === 2 ? "Youth Ministry Fund" : funds[i % funds.length],
        date: e.startDateTime.slice(0, 10),
        branchId: e.ownerBranchId,
      });
    });
  });
  return gs;
}
export const givings: Giving[] = makeGiving();

// -------------- Care Interactions ----------------
export const careInteractions: CareInteraction[] = [
  { id: "care-1", contactId: "c-115", staffContactId: "c-002", date: "2026-07-05", category: "Hospital Visit", notes: "Visited after surgery. Recovering well, family present.", sensitive: false },
  { id: "care-2", contactId: "c-122", staffContactId: "c-003", date: "2026-07-06", category: "Counseling", notes: "Marriage counseling — 3rd session. Progress on communication.", sensitive: true },
  { id: "care-3", contactId: "c-108", staffContactId: "c-004", date: "2026-07-01", category: "Bereavement", notes: "Lost mother. Arranged meal train, funeral on Saturday.", sensitive: false },
  { id: "care-4", contactId: "c-130", staffContactId: "c-005", date: "2026-06-28", category: "Prayer Request", notes: "Job search — offered prayer, connected to career mentor.", sensitive: false },
  { id: "care-5", contactId: "c-141", staffContactId: "c-002", date: "2026-06-20", category: "Follow-Up", notes: "First-time visitor follow-up call. Positive, plans to return.", sensitive: false },
  { id: "care-6", contactId: "c-118", staffContactId: "c-001", date: "2026-06-15", category: "Counseling", notes: "Confidential — addiction recovery accountability check-in.", sensitive: true },
];

// -------------- Status History ----------------
export const statusHistory: StatusChange[] = [
  { id: "sh-1", contactId: "c-100", fromStatus: "First-Time Visitor", toStatus: "Regular Attender", date: "2025-08-01", changedBy: "c-002" },
  { id: "sh-2", contactId: "c-100", fromStatus: "Regular Attender", toStatus: "Active Member", date: "2026-01-15", changedBy: "c-002" },
  { id: "sh-3", contactId: "c-104", fromStatus: "First-Time Visitor", toStatus: "Regular Attender", date: "2025-11-20", changedBy: "c-003" },
];

// -------------- Roles for switcher ----------------
export const demoRoles: Role[] = [
  { kind: "MainPastor", name: "Ps. Emmanuel Okafor" },
  { kind: "BranchPastor", name: "Ps. Samuel Nguyen — Grace North", branchId: "b-north" },
  { kind: "BranchPastor", name: "Ps. Priya Patel — Grace East", branchId: "b-east" },
  { kind: "BranchPastor", name: "Ps. David Martinez — Grace South", branchId: "b-south" },
  { kind: "BranchPastor", name: "Ps. Grace Chen — Grace West", branchId: "b-west" },
  { kind: "YouthLeader", name: "Joshua Bennett — Youth Leader" },
  { kind: "CellGroupLeader", name: "Cell Leader — Grace North CG1", branchId: "b-north", cellGroupId: "es-cg-b-north-1" },
  { kind: "Finance", name: "Finance Admin" },
];

export function roleBranchScope(role: Role): string[] | "all" {
  switch (role.kind) {
    case "MainPastor":
    case "Finance":
      return "all";
    case "BranchPastor":
      return [role.branchId];
    case "CellGroupLeader":
      return [role.branchId];
    case "YouthLeader":
      return "all"; // but only youth-tagged data
  }
}

export function roleLabel(role: Role): string {
  switch (role.kind) {
    case "MainPastor": return "Main Pastor";
    case "BranchPastor": return "Branch Pastor";
    case "CellGroupLeader": return "Cell Group Leader";
    case "YouthLeader": return "Youth Leader";
    case "Finance": return "Finance / Giving";
  }
}
