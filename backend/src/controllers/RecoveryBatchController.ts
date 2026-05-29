import { Request, Response } from 'express';
import { RecoveryBatchService } from '../services/RecoveryBatchService';

export class RecoveryBatchController {
  static async list(req: Request, res: Response) {
    try {
      const { state, plannedDate } = req.query;
      const result = RecoveryBatchService.getAllBatches({
        state: state as string,
        plannedDate: plannedDate as string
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
      const { batchNo } = req.params;
      const result = RecoveryBatchService.getBatchDetail(batchNo);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Batch not found'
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
      const { plannedDate, includedOrgSlugs, createdBy, operatorMemo } = req.body;
      
      const result = RecoveryBatchService.createBatch({
        plannedDate,
        includedOrgSlugs,
        createdBy,
        operatorMemo
      });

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
      const { batchNo } = req.params;
      const data = req.body;
      const result = RecoveryBatchService.updateBatch(batchNo, data);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Batch not found'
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

  static async addOrg(req: Request, res: Response) {
    try {
      const { batchNo } = req.params;
      const { orgSlug } = req.body;

      const result = RecoveryBatchService.addOrgToBatch(batchNo, orgSlug);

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

  static async removeOrg(req: Request, res: Response) {
    try {
      const { batchNo, orgSlug } = req.params;

      const result = RecoveryBatchService.removeOrgFromBatch(batchNo, orgSlug);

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

  static async execute(req: Request, res: Response) {
    try {
      const { batchNo } = req.params;
      const { operator } = req.body;

      const result = RecoveryBatchService.executeBatch(batchNo, operator);

      res.json({
        success: true,
        data: result,
        message: 'Batch executed successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async cancel(req: Request, res: Response) {
    try {
      const { batchNo } = req.params;

      const result = RecoveryBatchService.cancelBatch(batchNo);

      res.json({
        success: true,
        data: result,
        message: 'Batch cancelled successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async summary(req: Request, res: Response) {
    try {
      const { batchNo } = req.params;
      const result = RecoveryBatchService.getBatchSummary(batchNo);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Batch not found'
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

  static async recalculate(req: Request, res: Response) {
    try {
      const { batchNo } = req.params;
      const result = RecoveryBatchService.recalculateBatchStats(batchNo);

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

  static async delete(req: Request, res: Response) {
    try {
      const { batchNo } = req.params;
      const result = RecoveryBatchService.deleteBatch(batchNo);

      res.json({
        success: true,
        message: 'Batch deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
