import { Response } from 'express';
import Complaint from '../models/Complaint';
import StatusHistory from '../models/StatusHistory';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';

export async function createComplaint(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { title, description, category, image_url } = req.body;

    if (!title || !description || !category) {
      res.status(400).json({ error: 'Title, description, and category are required' });
      return;
    }

    const complaint = await Complaint.create({
      user_id: req.userId!,
      title,
      description,
      category,
      image_url: image_url || null,
      status: 'OPEN',
    });

    await StatusHistory.create({
      complaint_id: complaint.id,
      old_status: null,
      new_status: 'OPEN',
      changed_by_admin: null,
    });

    res.status(201).json(complaint);
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ error: 'Failed to create complaint' });
  }
}

export async function getMyComplaints(req: AuthRequest, res: Response): Promise<void> {
  try {
    const complaints = await Complaint.findAll({
      where: { user_id: req.userId! },
      order: [['created_at', 'DESC']],
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      attributes: ['id', 'user_id', 'title', 'description', 'category', 'status', 'image_url', 'admin_remark', 'created_at', 'updated_at', 'resolved_at'],
    });
    res.json(complaints);
  } catch (error) {
    console.error('Get complaints error:', error);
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

    // Students can only view their own complaints
    if (req.role === 'STUDENT' && complaint.user_id !== req.userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.json(complaint);
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({ error: 'Failed to fetch complaint' });
  }
}
