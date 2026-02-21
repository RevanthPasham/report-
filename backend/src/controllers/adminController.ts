import { Response } from 'express';
import { Op } from 'sequelize';
import Complaint from '../models/Complaint';
import StatusHistory from '../models/StatusHistory';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { sendResolutionEmail } from '../services/emailService';

export async function getAllComplaints(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { status, category, startDate, endDate } = req.query;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (category) {
      where.category = category;
    }

    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) {
        where.created_at[Op.gte] = new Date(startDate as string);
      }
      if (endDate) {
        where.created_at[Op.lte] = new Date(endDate as string);
      }
    }

    const complaints = await Complaint.findAll({
      where,
      order: [['created_at', 'DESC']],
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      attributes: ['id', 'user_id', 'title', 'description', 'category', 'status', 'image_url', 'admin_remark', 'created_at', 'updated_at', 'resolved_at'],
    });
    res.json(complaints);
  } catch (error) {
    console.error('Get all complaints error:', error);
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
}

export async function getComplaintById(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: StatusHistory, as: 'statusHistory', order: [['changed_at', 'DESC']] },
      ],
    });

    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    res.json(complaint);
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({ error: 'Failed to fetch complaint' });
  }
}

export async function updateComplaintStatus(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['OPEN', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
      res.status(400).json({ error: 'Valid status is required' });
      return;
    }

    const complaint = await Complaint.findByPk(id, {
      include: [{ model: User, as: 'user' }],
    });

    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    const oldStatus = complaint.status;
    complaint.status = status;

    if (status === 'RESOLVED' && !complaint.resolved_at) {
      complaint.resolved_at = new Date();
    }

    await complaint.save();

    await StatusHistory.create({
      complaint_id: complaint.id,
      old_status: oldStatus,
      new_status: status,
      changed_by_admin: req.userId!,
    });

    // Send email notification when resolved
    if (status === 'RESOLVED' && complaint.user) {
      try {
        await sendResolutionEmail(complaint.user.email, complaint.user.name, complaint.title);
      } catch (emailError) {
        console.error('Failed to send resolution email:', emailError);
      }
    }

    res.json(complaint);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
}

export async function updateComplaintRemark(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { admin_remark } = req.body;

    if (!admin_remark) {
      res.status(400).json({ error: 'Admin remark is required' });
      return;
    }

    const complaint = await Complaint.findByPk(id);

    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    complaint.admin_remark = admin_remark;
    await complaint.save();

    res.json(complaint);
  } catch (error) {
    console.error('Update remark error:', error);
    res.status(500).json({ error: 'Failed to update remark' });
  }
}
