import { http, HttpResponse } from 'msw';
import { db } from '../../database/db';
import { Job, Candidate, Assessment } from '../../../types';

const API_BASE = '/api';

const simulateLatency = () => 
  new Promise(resolve => 
    setTimeout(resolve, 200 + Math.random() * 1000)
  );

const simulateError = () => Math.random() < 0.1;

export const handlers = [
  // Jobs endpoints
  http.get(`${API_BASE}/jobs`, async ({ request }) => {
    await simulateLatency();
    
    const url = new URL(request.url);
    const search = url.searchParams.get('search') || '';
    const status = url.searchParams.get('status') || '';
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
    
    let jobs = await db.jobs.toArray();
    
    // Filter
    if (search) {
      jobs = jobs.filter(job => 
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.tags.some((tag: string) => tag.toLowerCase().includes(search.toLowerCase()))
      );
    }
    
    if (status) {
      jobs = jobs.filter(job => job.status === status);
    }
    
    // Paginate
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedJobs = jobs.slice(start, end);
    
    return HttpResponse.json({
      data: paginatedJobs,
      total: jobs.length,
      page,
      pageSize,
      totalPages: Math.ceil(jobs.length / pageSize)
    });
  }),

  http.post(`${API_BASE}/jobs`, async ({ request }) => {
    await simulateLatency();
    
    if (simulateError()) {
      return HttpResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
    
    const job = await request.json() as Partial<Job>;
    const newJob = {
      ...job,
      id: `job-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.jobs.add(newJob as Job);
    return HttpResponse.json(newJob);
  }),

  http.patch(`${API_BASE}/jobs/:id`, async ({ params, request }) => {
    await simulateLatency();
    
    if (simulateError()) {
      return HttpResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
    
    const { id } = params;
    const updates = await request.json() as Partial<Job>;
    
    await db.jobs.update(id as string, {
      ...updates,
      updatedAt: new Date()
    });
    
    const updatedJob = await db.jobs.get(id as string);
    return HttpResponse.json(updatedJob);
  }),

  http.patch(`${API_BASE}/jobs/:id/reorder`, async ({ params, request }) => {
    await simulateLatency();
    
    if (simulateError()) {
      return HttpResponse.json({ error: 'Reorder failed' }, { status: 500 });
    }
    
    const { id } = params;
    const { fromOrder, toOrder } = await request.json() as { fromOrder: number; toOrder: number };
    
    // Implementation for reorder logic
    return HttpResponse.json({ success: true });
  }),

  // Candidates endpoints
  http.get(`${API_BASE}/candidates`, async ({ request }) => {
    await simulateLatency();
    
    const url = new URL(request.url);
    const search = url.searchParams.get('search') || '';
    const stage = url.searchParams.get('stage') || '';
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20');
    
    let candidates = await db.candidates.toArray();
    
    if (search) {
      candidates = candidates.filter(candidate =>
        candidate.name.toLowerCase().includes(search.toLowerCase()) ||
        candidate.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    if (stage) {
      candidates = candidates.filter(candidate => candidate.stage === stage);
    }
    
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedCandidates = candidates.slice(start, end);
    
    return HttpResponse.json({
      data: paginatedCandidates,
      total: candidates.length,
      page,
      pageSize
    });
  }),

  http.post(`${API_BASE}/candidates`, async ({ request }) => {
    await simulateLatency();
    
    if (simulateError()) {
      return HttpResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
    
    const candidate = await request.json() as Partial<Candidate>;
    const newCandidate = {
      ...candidate,
      id: `candidate-${Date.now()}`,
      appliedAt: new Date(),
      notes: []
    };
    
    await db.candidates.add(newCandidate as Candidate);
    return HttpResponse.json(newCandidate);
  }),

  http.patch(`${API_BASE}/candidates/:id`, async ({ params, request }) => {
    await simulateLatency();
    
    if (simulateError()) {
      return HttpResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
    
    const { id } = params;
    const updates = await request.json() as Partial<Candidate>;
    
    await db.candidates.update(id as string, updates);
    const updatedCandidate = await db.candidates.get(id as string);
    return HttpResponse.json(updatedCandidate);
  }),

  http.get(`${API_BASE}/candidates/:id/timeline`, async ({ params }) => {
    await simulateLatency();
    
    const { id } = params;
    // Mock timeline data
    const timeline = [
      {
        id: '1',
        action: 'applied',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        details: 'Applied for the position'
      },
      {
        id: '2', 
        action: 'screened',
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        details: 'Passed initial screening'
      }
    ];
    
    return HttpResponse.json(timeline);
  }),

  // Assessments endpoints
  http.get(`${API_BASE}/assessments/:jobId`, async ({ params }) => {
    await simulateLatency();
    
    const { jobId } = params;
    const assessment = await db.assessments.get(jobId as string);
    
    return HttpResponse.json(assessment);
  }),

  http.put(`${API_BASE}/assessments/:jobId`, async ({ params, request }) => {
    await simulateLatency();
    
    if (simulateError()) {
      return HttpResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
    
    const { jobId } = params;
    const assessment = await request.json() as Assessment;
    
    await db.assessments.put(assessment);
    return HttpResponse.json(assessment);
  }),

  http.post(`${API_BASE}/assessments/:jobId/submit`, async ({ params, request }) => {
    await simulateLatency();
    
    if (simulateError()) {
      return HttpResponse.json({ error: 'Submission failed' }, { status: 500 });
    }
    
    const response = await request.json();
    // Store response locally
    return HttpResponse.json({ success: true, id: `response-${Date.now()}` });
  }),
];