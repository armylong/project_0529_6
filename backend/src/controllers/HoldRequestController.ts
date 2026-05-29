import { Request, Response } from 'express';
import { HoldRequestService } from '../services/HoldRequestService';

export class HoldRequestController {
  static async list(req: Request, res: Response) {
    try {
      const { status, orgSlug } = req.query;
      const result = HoldRequestService.getAllRequests({
        status: status as string,
        orgSlug: orgSlug as string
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
      const { id } = req.params;
      const result = HoldRequestService.getRequestDetail(parseInt(id));

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Request not found'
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
      const { orgSlug, featureKey, holdUntil, holdReason, requestedBy } = req.body;
      
      const result = HoldRequestService.createRequest({
        orgSlug,
        featureKey,
        holdUntil,
        holdReason,
        requestedBy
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

  static async approve(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { reviewedBy } = req.body;

      const result = HoldRequestService.approveRequest(parseInt(id), reviewedBy);

      res.json({
        success: true,
        data: result,
        message: 'Request approved successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async reject(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { reviewedBy } = req.body;

      const result = HoldRequestService.rejectRequest(parseInt(id), reviewedBy);

      res.json({
        success: true,
        data: result,
        message: 'Request rejected'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  static async getByOrg(req: Request, res: Response) {
    try {
      const { orgSlug } = req.params;
      const result = HoldRequestService.getRequestsByOrg(orgSlug);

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
      const { id } = req.params;
      const result = HoldRequestService.deleteRequest(parseInt(id));

      res.json({
        success: true,
        message: 'Request deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
