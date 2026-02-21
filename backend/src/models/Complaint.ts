import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import User from './User';

interface ComplaintAttributes {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: 'ELECTRICITY' | 'WATER' | 'CLEANLINESS' | 'MAINTENANCE' | 'OTHER';
  image_url: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  admin_remark: string | null;
  resolved_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface ComplaintCreationAttributes extends Optional<ComplaintAttributes, 'id' | 'created_at' | 'updated_at' | 'image_url' | 'admin_remark' | 'resolved_at'> {}

class Complaint extends Model<ComplaintAttributes, ComplaintCreationAttributes> implements ComplaintAttributes {
  public id!: string;
  public user_id!: string;
  public title!: string;
  public description!: string;
  public category!: 'ELECTRICITY' | 'WATER' | 'CLEANLINESS' | 'MAINTENANCE' | 'OTHER';
  public image_url!: string | null;
  public status!: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  public admin_remark!: string | null;
  public resolved_at!: Date | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Complaint.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('ELECTRICITY', 'WATER', 'CLEANLINESS', 'MAINTENANCE', 'OTHER'),
      allowNull: false,
    },
    image_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED'),
      defaultValue: 'OPEN',
      allowNull: false,
    },
    admin_remark: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'complaints',
    timestamps: true,
    underscored: true,
  }
);

Complaint.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Complaint, { foreignKey: 'user_id', as: 'complaints' });

export default Complaint;
