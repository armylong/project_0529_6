import { Request, Response } from 'express';
import { TrialOrgService } from '../services/TrialOrgService';

export class TrialOrgController {
  static async list(req: Request, res: Response) {
    try {
      const { status, csmName, potential, page, pageSize } = req.query;
      const result = TrialOrgService.getOrgList({
        status: status as string,
        csmName: csmName as string,
        potential: potential as string,
        page: page ? parseInt(page as string) : 1,
        pageSize: pageSize ? parseInt(pageSize as string) : 20
      });

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async detail(req: Request, res: Response) {
    try {
      const { orgSlug } = req.params;
      const result = TrialOrgService.getOrgDetail(orgSlug);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Organization not found'
        });
      }

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const data = req.body;
      const result = TrialOrgService.createOrg(data);

      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { orgSlug } = req.params;
      const data = req.body;
      const result = TrialOrgService.updateOrg(orgSlug, data);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Organization not found'
        });
      }

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const { orgSlug } = req.params;
      const result = TrialOrgService.deleteOrg(orgSlug);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Organization not found'
        });
      }

      res.json({
        success: true,
        message: 'Organization deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async calendar(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return res.status(400).json({
          success: false,
          error: 'startDate and endDate are required'
        });
      }

      const events = TrialOrgService.getCalendarEvents(
        startDate as string,
        endDate as string
      );

      res.json({
        success: true,
        data: events
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async impactStats(req: Request, res: Response) {
    try {
      const { orgSlugs } = req.query;
      const slugArray = orgSlugs ? (orgSlugs as string).split(',') : undefined;
      
      const stats = TrialOrgService.getImpactStats(slugArray);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
