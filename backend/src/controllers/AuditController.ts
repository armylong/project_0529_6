import { Request, Response } from 'express';
import { AuditService } from '../services/AuditService';

export class AuditController {
  static async timeline(req: Request, res: Response) {
    try {
      const { batchNo, orgSlug, startDate, endDate } = req.query;
      
      const timeline = AuditService.getTimeline({
        batchNo: batchNo as string,
        orgSlug: orgSlug as string,
        startDate: startDate as string,
        endDate: endDate as string
      });

      res.json({
        success: true,
        data: timeline
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async batchAudits(req: Request, res: Response) {
    try {
      const { batchNo } = req.params;
      const audits = AuditService.getBatchAudits(batchNo);

      res.json({
        success: true,
        data: audits
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async orgAudits(req: Request, res: Response) {
    try {
      const { orgSlug } = req.params;
      const audits = AuditService.getOrgAudits(orgSlug);

      res.json({
        success: true,
        data: audits
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async recent(req: Request, res: Response) {
    try {
      const { limit } = req.query;
      const actions = AuditService.getRecentActions(
        limit ? parseInt(limit as string) : 20
      );

      res.json({
        success: true,
        data: actions
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async stats(req: Request, res: Response) {
    try {
      const { batchNo, orgSlug, startDate, endDate } = req.query;
      
      const stats = AuditService.getAuditStats({
        batchNo: batchNo as string,
        orgSlug: orgSlug as string,
        startDate: startDate as string,
        endDate: endDate as string
      });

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
