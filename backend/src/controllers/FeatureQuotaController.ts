import { Request, Response } from 'express';
import { FeatureQuotaService } from '../services/FeatureQuotaService';

export class FeatureQuotaController {
  static async getByOrg(req: Request, res: Response) {
    try {
      const { orgSlug } = req.params;
      const quotas = FeatureQuotaService.getQuotasByOrg(orgSlug);
      
      res.json({
        success: true,
        data: quotas
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async freeze(req: Request, res: Response) {
    try {
      const { orgSlug, featureKey } = req.params;
      const quota = FeatureQuotaService.freezeQuota(orgSlug, featureKey);
      
      if (!quota) {
        return res.status(404).json({
          success: false,
          error: 'Quota not found'
        });
      }

      res.json({
        success: true,
        data: quota
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async recover(req: Request, res: Response) {
    try {
      const { orgSlug, featureKey } = req.params;
      const quota = FeatureQuotaService.recoverQuota(orgSlug, featureKey);
      
      if (!quota) {
        return res.status(404).json({
          success: false,
          error: 'Quota not found'
        });
      }

      res.json({
        success: true,
        data: quota
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
