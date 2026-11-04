// backend/models/Job.js
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Job = sequelize.define(
  "Job",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(
        "Full Time",
        "Part Time",
        "Contract",
        "Temporary"
      ),
      defaultValue: "Full Time",
    },
    category: {
      type: DataTypes.ENUM(
        "Technical",
        "Professional",
        "General",
        "Semi-Skilled"
      ),
      defaultValue: "Technical",
    },
    salary: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    experience: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    education: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    posted: {
      type: DataTypes.STRING,
      defaultValue: "Just now",
    },
    urgent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    /* ============================================================
       ✅ ARRAY FIELDS — SQL me JSON type
    ============================================================ */
    tags: {
      type: DataTypes.JSON,          // ✅ Array of strings
      defaultValue: [],
    },
    description: {
      type: DataTypes.TEXT,          // ✅ Lambi description ke liye TEXT
      defaultValue: "",
    },
    requirements: {
      type: DataTypes.JSON,          // ✅ Array of strings
      defaultValue: [],
    },
  },
  {
    tableName: "jobs",
    timestamps: true,
  }
);

export default Job;