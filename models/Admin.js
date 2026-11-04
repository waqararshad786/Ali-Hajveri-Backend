// backend/models/Admin.js
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Admin = sequelize.define(
  "Admin",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      // ✅ trim + lowercase automatic nahi hota SQL me — controller me handle karna hoga
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,            // ✅ unique constraint
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    resetToken: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
    resetTokenExpiry: {
      type: DataTypes.DATE,    // ✅ Date type (BIGINT nahi)
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    tableName: "admins",       // ✅ MySQL table name
    timestamps: true,          // ✅ createdAt, updatedAt auto-managed
  }
);

export default Admin;