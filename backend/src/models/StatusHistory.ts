import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Complaint from './Complaint';

interface StatusHistoryAttributes {
  id: string;
  complaint_id: string;
  old_status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | null;
  new_status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  changed_by_admin: string | null;
  changed_at: Date;
}

interface StatusHistoryCreationAttributes extends Optional<StatusHistoryAttributes, 'id' | 'changed_at' | 'old_status' | 'changed_by_admin'> {}

class StatusHistory extends Model<StatusHistoryAttributes, StatusHistoryCreationAttributes> implements StatusHistoryAttributes {
  public id!: string;
  public complaint_id!: string;
  public old_status!: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | null;
  public new_status!: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  public changed_by_admin!: string | null;
  public changed_at!: Date;
}

StatusHistory.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    complaint_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: Complaint,
        key: 'id',
      },
    },
    old_status: {
      type: DataTypes.ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED'),
      allowNull: true,
    },
    new_status: {
      type: DataTypes.ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED'),
      allowNull: false,
    },
    changed_by_admin: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    changed_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'status_history',
    timestamps: false,
    underscored: true,
  }
);

StatusHistory.belongsTo(Complaint, { foreignKey: 'complaint_id', as: 'complaint' });
Complaint.hasMany(StatusHistory, { foreignKey: 'complaint_id', as: 'statusHistory' });

export default StatusHistory;
