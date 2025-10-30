import Dexie, { Table } from 'dexie';
import { 
  Job, 
  Candidate, 
  CandidateStage, 
  Assessment, 
  AssessmentResponse, 
  User 
} from '../../types';

export class TalentFlowDB extends Dexie {
  jobs!: Table<Job, string>;
  candidates!: Table<Candidate, string>;
  assessments!: Table<Assessment, string>;
  assessmentResponses!: Table<AssessmentResponse, string>;
  users!: Table<User, string>;

  constructor() {
    super('TalentFlowDB');
    
    this.version(1).stores({
      jobs: 'id, slug, status, order, title',
      candidates: 'id, email, stage, jobId, appliedAt',
      assessments: 'id, jobId',
      assessmentResponses: 'id, assessmentId, candidateId, jobId',
      users: 'id, email, role'
    });
  }
}

export const db = new TalentFlowDB();

// Seed data utility
export const seedDatabase = async () => {
  // Check if old seed data exists (based on title pattern)
  const oldJobsCount = await db.jobs.where('title').startsWith('Software Engineer').count();
  if (oldJobsCount > 0) {
    // Clear existing data to reseed with variety
    await db.jobs.clear();
    await db.candidates.clear();
    await db.assessments.clear();
    await db.assessmentResponses.clear();
    await db.users.clear();
  } else {
    // Check if already seeded
    const jobCount = await db.jobs.count();
    if (jobCount > 0) return;
  }

  // Diverse data arrays
  const jobTitles = [
    'Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
    'DevOps Engineer', 'Data Scientist', 'Product Manager', 'UI/UX Designer',
    'Mobile App Developer', 'QA Engineer', 'System Administrator', 'Cloud Architect',
    'Machine Learning Engineer', 'Security Engineer', 'Database Administrator',
    'Technical Lead', 'Engineering Manager', 'Scrum Master', 'Business Analyst',
    'Solutions Architect', 'Site Reliability Engineer', 'Blockchain Developer',
    'AI Engineer', 'Game Developer', 'Embedded Systems Engineer'
  ];

  const companies = [
    'TechCorp Inc.', 'InnovateLabs', 'CodeMasters', 'DataDriven Solutions',
    'CloudTech Systems', 'AI Innovations', 'WebFlow Studios', 'MobileFirst Apps',
    'SecureNet Technologies', 'GreenEnergy Tech', 'FinTech Pioneers', 'HealthTech Solutions',
    'EduTech Platforms', 'RetailTech Inc.', 'LogisticsPro', 'MediaTech Corp',
    'GameDev Studios', 'IoT Solutions', 'CyberSec Experts', 'BigData Analytics',
    'StartUp Ventures', 'Enterprise Software Co.', 'OpenSource Labs', 'Agile Teams Inc.',
    'RemoteWork Specialists'
  ];

  const logos = [
    '/logos/techcorp.png', '/logos/innovatelabs.png', '/logos/codemasters.png',
    '/logos/datadriven.png', '/logos/cloudtech.png', '/logos/aiinnovations.png',
    '/logos/webflow.png', '/logos/mobilefirst.png', '/logos/securenet.png',
    '/logos/greenenergy.png', '/logos/fintech.png', '/logos/healthtech.png',
    '/logos/edutech.png', '/logos/retailtech.png', '/logos/logisticspro.png',
    '/logos/mediatech.png', '/logos/gamedev.png', '/logos/iot.png',
    '/logos/cybersec.png', '/logos/bigdata.png', '/logos/startup.png',
    '/logos/enterprise.png', '/logos/opensource.png', '/logos/agile.png',
    '/logos/remotework.png'
  ];

  // Seed jobs
  const jobs: Job[] = Array.from({ length: 25 }, (_, i) => {
    const randomTitle = jobTitles[Math.floor(Math.random() * jobTitles.length)];
    const randomCompany = companies[Math.floor(Math.random() * companies.length)];
    const randomLogo = logos[Math.floor(Math.random() * logos.length)];

    return {
      id: `job-${i + 1}`,
      title: `${randomTitle} ${i + 1}`,
      slug: `${randomTitle.toLowerCase().replace(/\s+/g, '-')}`,
      status: i % 5 === 0 ? 'archived' : 'active',
      tags: ['React', 'TypeScript', 'Node.js', 'Python', 'Data Science', 'Analytics', 'Cloud'].slice(0, Math.floor(Math.random() * 3) + 1),
      order: i + 1,
      description: `We are looking for a skilled ${randomTitle} to join our team. This is position ${i + 1}.`,
      salary: `$${(80000 + Math.random() * 60000).toFixed(0)}`,
      location: ['Remote', 'New York', 'San Francisco', 'London'][i % 4],
      company: randomCompany,
      brandLogo: randomLogo,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  await db.jobs.bulkAdd(jobs);

  // Seed candidates
  const candidates: Candidate[] = Array.from({ length: 1000 }, (_, i) => {
    const stages: CandidateStage[] = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];
    const jobId = `job-${Math.floor(Math.random() * 25) + 1}`;

    return {
      id: `candidate-${i + 1}`,
      name: `Candidate ${i + 1}`,
      email: `candidate${i + 1}@example.com`,
      phone: `+1-555-${String(i + 1).padStart(4, '0')}`,
      stage: stages[Math.floor(Math.random() * stages.length)],
      jobId,
      userId: `candidate-user-${i + 1}`,
      appliedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      notes: [],
      avatar: `https://i.pravatar.cc/150?img=${(i % 70) + 1}`
    };
  });

  await db.candidates.bulkAdd(candidates);

  // Seed assessments
  const assessments: Assessment[] = [
    {
      id: 'assessment-1',
      jobId: 'job-1',
      title: 'Technical Skills Assessment',
      description: 'Evaluate candidate technical skills',
      sections: [
        {
          id: 'section-1',
          title: 'Frontend Development',
          questions: [
            {
              id: 'q1',
              type: 'single-choice',
              question: 'Which React hook is used for side effects?',
              required: true,
              options: ['useEffect', 'useState', 'useContext', 'useReducer']
            },
            {
              id: 'q2',
              type: 'multi-choice',
              question: 'Which of the following are JavaScript frameworks?',
              required: true,
              options: ['React', 'Vue', 'Angular', 'jQuery']
            }
          ]
        }
      ]
    }
  ];

  await db.assessments.bulkAdd(assessments);

  // Seed users
  const users: User[] = [
    {
      id: 'hr-1',
      email: 'hr@talentflow.com',
      name: 'HR Manager',
      role: 'hr'
    },
    {
      id: 'candidate-1',
      email: 'candidate@example.com',
      name: 'Test Candidate',
      role: 'candidate'
    }
  ];

  await db.users.bulkAdd(users);
};