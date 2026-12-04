import type {
  CampusResource,
  ChatThread,
  RegulationScope,
  UserAccount,
} from "../types";

export const KLH_CREST_PATH =
  "/src/assets/images/klh_university_crest_1796039927905.jpg";

export const REGULATION_SCOPES: RegulationScope[] = [
  "Academic Regulations 2024-25",
  "Exams & Hall Tickets",
  "Hostel & Campus Life",
  "Placement & Career Cell",
];

export const DEFAULT_USER: UserAccount = {
  id: "user-default",
  name: "Student Portal",
  identifier: "2210030148@klh.edu.in",
  role: "student",
  department: "CS 3rd Year · ERP Sync",
  initials: "CS",
};

export interface QuickStarterPrompt {
  id: string;
  icon: string;
  iconColorDark: string;
  label: string;
  prompt: string;
  scope: RegulationScope;
}

export const QUICK_STARTER_PROMPTS: QuickStarterPrompt[] = [
  {
    id: "deans-list",
    icon: "award_star",
    iconColorDark: "text-blue-400",
    label: "What is the CGPA cutoff for Dean's list?",
    prompt: "What is the CGPA cutoff for Dean's list?",
    scope: "Academic Regulations 2024-25",
  },
  {
    id: "hostel-curfew",
    icon: "night_shelter",
    iconColorDark: "text-cyan-400",
    label: "Hostel curfew & leave procedure",
    prompt: "Hostel curfew and leave application procedure",
    scope: "Hostel & Campus Life",
  },
  {
    id: "official-transcript",
    icon: "description",
    iconColorDark: "text-indigo-400",
    label: "How do I request an official transcript?",
    prompt:
      "How do I request an official transcript from university examination branch?",
    scope: "Exams & Hall Tickets",
  },
  {
    id: "attendance-condonation",
    icon: "calculate",
    iconColorDark: "text-emerald-400",
    label: "Calculate attendance eligibility",
    prompt: "Calculate my attendance condonation eligibility and fine bracket",
    scope: "Academic Regulations 2024-25",
  },
];

export interface SubjectCardItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  prompt: string;
  scope: RegulationScope;
}

export const SUBJECT_CARDS: SubjectCardItem[] = [
  {
    id: "academic-syllabus",
    icon: "menu_book",
    title: "Academic & Syllabus",
    description:
      "Regulations handbook, CGPA grading scale, credit requirements, backlog criteria & open electives.",
    prompt:
      "What are the academic regulation guidelines for exam grading, credits, and promotion rules across B.Tech degree tracks?",
    scope: "Academic Regulations 2024-25",
  },
  {
    id: "exams-hall-tickets",
    icon: "event_available",
    title: "Exams & Hall Tickets",
    description:
      "End-sem schedules, mid-term evaluation, revaluation submission windows & ERP hall ticket downloads.",
    prompt:
      "Show me the upcoming end-semester timetable, hall ticket release date, and revaluation procedures.",
    scope: "Exams & Hall Tickets",
  },
  {
    id: "campus-life",
    icon: "apartment",
    title: "Campus Life & Facilities",
    description:
      "Hostel leave & warden protocols, digital library access, Wi-Fi configuration & university bus routes.",
    prompt:
      "What are the hostel regulations, digital library portal access steps, and bus transport routes?",
    scope: "Hostel & Campus Life",
  },
  {
    id: "career-placements",
    icon: "work",
    title: "Career & Placements",
    description:
      "Placement Cell portal registration, internship NOC guidelines, resume vetting & recruiting partner visits.",
    prompt:
      "Where can I register for the Placement Cell, and what are the NOC guidelines for semester internships?",
    scope: "Placement & Career Cell",
  },
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: "campus-assistant-chat",
    title: "B.Tech CSE Attendance Criteria",
    group: "Today",
    scope: "Academic Regulations 2024-25",
    updatedAt: "Today, 10:15 AM",
    messages: [
      {
        id: "m-att-1",
        role: "user",
        content:
          "What is the minimum attendance percentage required for B.Tech CSE End-Semester Exams, and how does condonation work?",
        timestamp: "10:15 AM",
        scope: "Academic Regulations 2024-25",
      },
      {
        id: "m-att-2",
        role: "assistant",
        content: `Under **KLH University Academic Regulations (R22 / R24)**, students in B.Tech CSE must maintain a minimum **75% aggregate attendance** across registered theory and lab courses to be eligible for End-Semester Examinations.

### Attendance Eligibility Brackets

| Attendance Range | Eligibility Status | Required Action |
| :--- | :--- | :--- |
| **75.00% and above** | Eligible | Automatic clearance for Hall Ticket generation on KLH ERP |
| **65.00% – 74.99%** | Condonation Eligible | Medical / official duty proof + HOD & Dean Academics approval + Condonation Fee |
| **Below 65.00%** | Detained | Not permitted for End-Sem Exam; must re-register for the course |

### Condonation Submission Steps
1. Download the **Condonation Application Form** from the KLH ERP Student Portal under *Academics -> Attendance*.
2. Attach supporting medical records (from a registered medical practitioner) or university-approved event duty certificates.
3. Obtain verification from your **Faculty Advisor** and **Head of Department (CSE)** before the notified cutoff date.
4. Pay the condonation fee online via ERP once approved by the Dean of Academics.

*Tip: Check your live course-wise attendance percentage in **KLH ERP -> Attendance Summary** before mid-term lock dates.*`,
        timestamp: "10:15 AM",
        scope: "Academic Regulations 2024-25",
        rating: null,
      },
    ],
  },
  {
    id: "end-semester-schedule",
    title: "End Semester Schedule 2025",
    group: "Today",
    scope: "Exams & Hall Tickets",
    updatedAt: "Today, 09:05 AM",
    messages: [
      {
        id: "m-exam-1",
        role: "user",
        content:
          "When are End Semester Exam hall tickets released and how do I download mine?",
        timestamp: "09:05 AM",
        scope: "Exams & Hall Tickets",
      },
      {
        id: "m-exam-2",
        role: "assistant",
        content: `End-Semester Examination schedules and hall tickets are managed directly through the **Controller of Examinations (CoE)** module on the KLH University ERP.

### Key Timeline & Checklist
- **Timetable Publication**: Released **3 weeks** prior to the first theory exam under *ERP -> Examination Notifications*.
- **Hall Ticket Release**: Available **5 days** before exam commencement once tuition, hostel, and library no-dues are cleared.
- **Revaluation Window**: Opens within **5 working days** of result publication via the *Revaluation / Recounting* tab.

### How to Download Your Hall Ticket
1. Sign in to the **KLH University ERP Portal** with your Roll Number.
2. Navigate to **Examinations -> Hall Ticket Download**.
3. Verify your registered course codes, exam slot timings (FN: 9:30 AM – 12:30 PM / AN: 1:30 PM – 4:30 PM), and photo.
4. Print a physical copy and carry your **KLH Student ID Card** to the examination hall.`,
        timestamp: "09:05 AM",
        scope: "Exams & Hall Tickets",
        rating: null,
      },
    ],
  },
  {
    id: "hostel-fee-deadline",
    title: "Hostel Fee Payment Deadline",
    group: "Previous 7 Days",
    scope: "Hostel & Campus Life",
    updatedAt: "3 days ago",
    messages: [
      {
        id: "m-hostel-1",
        role: "user",
        content:
          "What is the hostel fee payment process and curfew rule for weekdays and weekends?",
        timestamp: "3 days ago",
        scope: "Hostel & Campus Life",
      },
      {
        id: "m-hostel-2",
        role: "assistant",
        content: `### Hostel Fee Payment & Renewal
- **Payment Portal**: Log in to **KLH ERP -> Fee Payments -> Hostel & Mess Fee**. Accepted modes include UPI, NetBanking, Debit/Credit Card, and NEFT challan.
- **Receipt Verification**: Download the digital receipt immediately; room allotment confirmation syncs with the Chief Warden's office within 24 hours.
- **Late Payment**: Payments made after the notified semester grace window attract a weekly late fine as published in the circular.

### Curfew & Leave Guidelines
- **In-Campus Curfew**: **8:30 PM** on weekdays and **9:00 PM** on weekends/holidays.
- **Outing / Home Leave**: Submit a digital leave pass in the **Hostel ERP** before **4:00 PM**, which triggers parent SMS/app confirmation prior to Warden approval.`,
        timestamp: "3 days ago",
        scope: "Hostel & Campus Life",
        rating: null,
      },
    ],
  },
  {
    id: "digital-library-portal",
    title: "Library Access & Digital Portal",
    group: "Previous 7 Days",
    scope: "Hostel & Campus Life",
    updatedAt: "5 days ago",
    messages: [
      {
        id: "m-lib-1",
        role: "user",
        content:
          "How do I access IEEE Xplore, Springer, and ACM journals off-campus?",
        timestamp: "5 days ago",
        scope: "Hostel & Campus Life",
      },
      {
        id: "m-lib-2",
        role: "assistant",
        content: `KLH University Central Library provides full-text access to **IEEE Xplore**, **ACM Digital Library**, **SpringerLink**, **Elsevier ScienceDirect**, and **DELNET** both on campus and remotely.

### Off-Campus Remote Access (EZProxy / OpenAthens)
1. Open the **KLH Digital Library Portal** from the Campus Resources directory or university website.
2. Select **Remote Login (Off-Campus Access)**.
3. Authenticate using your institutional \`@klh.edu.in\` email and library portal password.
4. Once authenticated, select your target database (IEEE, ACM, Springer) to download full-text papers without paywalls.

### Central Library Hours
- **Monday – Saturday**: 8:00 AM to 8:00 PM (Extended to 10:00 PM during End-Semester Examinations).
- **Digital Reference Desk**: 9:00 AM to 5:00 PM for plagiarism check (Turnitin) and thesis formatting support.`,
        timestamp: "5 days ago",
        scope: "Hostel & Campus Life",
        rating: null,
      },
    ],
  },
  {
    id: "placement-registration",
    title: "Placement Cell Registration",
    group: "Earlier",
    scope: "Placement & Career Cell",
    updatedAt: "2 weeks ago",
    messages: [
      {
        id: "m-place-1",
        role: "user",
        content:
          "How do I register for the Placement Cell and apply for an internship NOC?",
        timestamp: "2 weeks ago",
        scope: "Placement & Career Cell",
      },
      {
        id: "m-place-2",
        role: "assistant",
        content: `### Placement Cell (CRP) Registration
1. **Eligibility**: Open to B.Tech students entering **Semester VI** with active academic standing and minimum **6.5 CGPA** (7.5+ CGPA recommended for Tier-1 / Super-Dream drives).
2. **Portal Setup**: Complete your profile on the **KLH Placement Portal / Superset** using your \`@klh.edu.in\` ID, upload your verified semester transcripts, and submit your department-vetted resume.
3. **Training Attendance**: Maintain >= 80% attendance in **Career Readiness Program (CRP)** aptitude & coding workshops to remain eligible for campus drives.

### Semester Internship NOC Procedure
1. Receive your official internship offer letter stating duration, stipend/role, and company HR contact.
2. Submit the **Internship NOC Request Form** on ERP with the offer letter attached.
3. Route for digital approval: **Department Placement Coordinator -> HOD -> Dean Placements**.
4. Collect the signed NOC PDF within **3–5 working days** from the Placement Cell.`,
        timestamp: "2 weeks ago",
        scope: "Placement & Career Cell",
        rating: null,
      },
    ],
  },
  {
    id: "faculty-advising-hours",
    title: "Faculty Advising Hours",
    group: "Earlier",
    scope: "Academic Regulations 2024-25",
    updatedAt: "3 weeks ago",
    messages: [
      {
        id: "m-adv-1",
        role: "user",
        content:
          "How do I check my Faculty Mentor's advising hours and book a slot for open elective guidance?",
        timestamp: "3 weeks ago",
        scope: "Academic Regulations 2024-25",
      },
      {
        id: "m-adv-2",
        role: "assistant",
        content: `Every student at KLH University is assigned a **Faculty Mentor / Academic Advisor** for course registration, open elective selection, and attendance mentoring.

### Finding & Booking Advising Hours
1. Open **KLH ERP -> My Mentor / Counseling** to view your assigned faculty advisor's name, cabin number, and weekly office hours.
2. Most CSE & Engineering faculty hold open advising hours on **Tuesdays and Thursdays (3:30 PM – 5:00 PM)** or by prior appointment via \`@klh.edu.in\` email.
3. For **Open Elective & Specialization Track** changes, submit your course preference sheet during the pre-registration window so your mentor can digitally approve credit balance (18–24 credits per semester).`,
        timestamp: "3 weeks ago",
        scope: "Academic Regulations 2024-25",
        rating: null,
      },
    ],
  },
];

export const CAMPUS_RESOURCES: CampusResource[] = [
  {
    id: "res-r24",
    title: "B.Tech Academic Regulations Handbook (R24)",
    category: "Academic",
    summary:
      "Complete curriculum credit structure, CGPA calculation formula, attendance condonation rules, honors/minor tracks, and promotion policies.",
    officeOrPortal: "Dean Academics · KLH ERP",
    updated: "Updated 2024–25",
    suggestedPrompt:
      "Explain the B.Tech R24 credit requirements, Honors/Minor options, and CGPA grading scale.",
  },
  {
    id: "res-exam",
    title: "Examination Branch & Transcript Portal",
    category: "Examinations",
    summary:
      "End-semester timetables, hall ticket issuance guidelines, revaluation & supplementary fee schedules, and official transcript applications.",
    officeOrPortal: "Controller of Examinations (CoE)",
    updated: "Spring / Odd Sem",
    suggestedPrompt:
      "How do I apply for exam revaluation and request an official sealed transcript from the CoE?",
  },
  {
    id: "res-hostel",
    title: "Hostel Rulebook, Curfew & Outing ERP",
    category: "Hostel & Transport",
    summary:
      "Campus hostel fee schedules, mess timings, weekday/weekend curfew hours, digital gate-pass approvals, and emergency warden contacts.",
    officeOrPortal: "Chief Warden Office · Hostel ERP",
    updated: "Academic Year 2024–25",
    suggestedPrompt:
      "Summarize the KLH hostel curfew timings, parent-approved leave workflow, and fee payment rules.",
  },
  {
    id: "res-transport",
    title: "University Bus Routes & Pass Registration",
    category: "Hostel & Transport",
    summary:
      "City-wide bus route timings for Hyderabad (Aziznagar / Bachupally) and Vijayawada campuses, boarding stops, and annual pass renewal.",
    officeOrPortal: "Transport Cell · Student Portal",
    updated: "Route Schedule v2025",
    suggestedPrompt:
      "How do I register for a KLH University bus pass and check boarding point schedules?",
  },
  {
    id: "res-library",
    title: "Central Library & Remote Journal Access",
    category: "Library & Research",
    summary:
      "IEEE Xplore, ACM Digital Library, SpringerLink, Turnitin plagiarism checks, and off-campus EZProxy login instructions.",
    officeOrPortal: "Central Library · EZProxy",
    updated: "24/7 Digital Access",
    suggestedPrompt:
      "Walk me through setting up off-campus access to IEEE Xplore and ACM journals via the KLH Digital Library.",
  },
  {
    id: "res-placement",
    title: "Placement Cell & Internship NOC Guide",
    category: "Placements",
    summary:
      "Campus Recruitment Training (CRP) calendar, dream/super-dream eligibility cutoffs, resume templates, and semester internship NOC approval flow.",
    officeOrPortal: "Career & Placement Cell (CRP)",
    updated: "Placement Cycle 2025",
    suggestedPrompt:
      "What are the CGPA criteria and NOC approval steps for a 6-month final year internship?",
  },
];
