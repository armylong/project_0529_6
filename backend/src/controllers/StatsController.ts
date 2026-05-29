import { Request, Response } from 'express';
import { StatsService } from '../services/StatsService';

export class StatsController {
  static async getOverallStats(req: Request, res: Response) {
    try {
      const stats = StatsService.getOverallStats();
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

  static async getQuotaStats(req: Request, res: Response) {
    try {
      const stats = StatsService.getQuotaStats();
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

  static async getOrgStatsByPotential(req: Request, res: Response) {
    try {
      const stats = StatsService.getOrgStatsByPotential();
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
