export type Role = "admin" | "petitioner" | "advocate" | "court" | "judge";
export type CaseType = "Civil" | "Criminal" | "Family";
export type CaseStatus = "Open" | "In progress" | "Closed";
export type RequestStatus = "Pending" | "Accepted" | "Rejected";

export interface StoredFile {
  name: string;
  size: number;
  data: string;
}

export interface Petitioner {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  pin: string;
  aadhaar: string;
  photo: string;
  dob: string;
  gender: string;
  status: "Pending" | "Approved" | "Rejected";
}

export interface Advocate {
  id: string;
  name: string;
  email: string;
  password: string;
  dob: string;
  phone: string;
  license: string;
  barNumber: string;
  practice: CaseType;
  experience: number;
  photo: string;
}

export interface Court {
  id: string;
  name: string;
  type: string;
  jurisdiction: string;
  address: string;
  phone: string;
  email: string;
  password: string;
  opens: string;
  closes: string;
  established: string;
}

export interface Judge {
  id: string;
  courtId: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  type: string;
  specialisation: CaseType;
  experience: string;
  photo: string;
  active: boolean;
}

export interface Evidence {
  id: string;
  title: string;
  type: string;
  category: string;
  createdOn: string;
  submittedOn: string;
  file: StoredFile | null;
}

export interface Hearing {
  id: string;
  date: string;
  endDate: string;
  time: string;
  room: string;
  location: string;
}

export interface Order {
  id: string;
  date: string;
  text: string;
}

export interface CourtCase {
  id: string;
  petitionerId: string;
  advocateId: string;
  courtId: string;
  judgeId: string;
  name: string;
  dob: string;
  gender: string;
  address: string;
  phone: string;
  email: string;
  identification: StoredFile | null;
  title: string;
  type: CaseType;
  description: string;
  filingDate: string;
  request: RequestStatus;
  status: CaseStatus;
  evidence: Evidence[];
  hearings: Hearing[];
  orders: Order[];
}

export interface Message {
  id: string;
  caseId: string;
  from: "petitioner" | "advocate";
  text: string;
  at: string;
}

export interface Notification {
  id: string;
  to: string;
  key: string;
  text: string;
  at: string;
  read: boolean;
}

export interface Feedback {
  id: string;
  petitionerId: string;
  caseId: string;
  text: string;
  at: string;
}

export interface Database {
  admin: { username: string; password: string };
  petitioners: Petitioner[];
  advocates: Advocate[];
  courts: Court[];
  judges: Judge[];
  cases: CourtCase[];
  messages: Message[];
  notifications: Notification[];
  feedback: Feedback[];
}

export interface Session {
  role: Role;
  id: string;
  name: string;
}
