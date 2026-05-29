import request from 'supertest';
import { app, initializeApp } from '../src/index';
import { resetDatabase, closeDatabase } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';

describe('API Integration Tests', () => {
  beforeAll(() => {
    resetDatabase();
    seedDatabase();
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');
      
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  });

  describe('Trial Orgs API', () => {
    it('should list trial orgs', async () => {
      const response = await request(app).get('/api/trial-orgs');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toBeDefined();
    });

    it('should get calendar events', async () => {
      const today = new Date();
      const nextMonth = new Date(today);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      
      const response = await request(app)
        .get('/api/trial-orgs/calendar')
        .query({
          startDate: today.toISOString().split('T')[0],
          endDate: nextMonth.toISOString().split('T')[0]
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get impact stats', async () => {
      const response = await request(app).get('/api/trial-orgs/impact-stats');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalOrgs).toBeDefined();
    });
  });

  describe('Recovery Batches API', () => {
    it('should list recovery batches', async () => {
      const response = await request(app).get('/api/recovery-batches');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should create a new batch', async () => {
      const response = await request(app)
        .post('/api/recovery-batches')
        .send({
          plannedDate: '2024-12-31',
          includedOrgSlugs: ['org_001'],
          createdBy: 'Test User',
          operatorMemo: 'Test batch'
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.batchNo).toBeDefined();
    });
  });

  describe('Hold Requests API', () => {
    it('should list hold requests', async () => {
      const response = await request(app).get('/api/hold-requests');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should create a hold request', async () => {
      const response = await request(app)
        .post('/api/hold-requests')
        .send({
          orgSlug: 'org_001',
          featureKey: 'api_calls',
          holdUntil: '2024-12-31',
          holdReason: 'Test hold',
          requestedBy: 'Test User'
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Audits API', () => {
    it('should get audit timeline', async () => {
      const response = await request(app).get('/api/audits/timeline');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get recent actions', async () => {
      const response = await request(app).get('/api/audits/recent');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });
});
