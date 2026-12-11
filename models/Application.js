// backend/models/Application.js
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import Job from "./Job.js";                     // ✅ Foreign key relation ke liye

const Application = sequelize.define(
  "Application",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    /* ============================================================
       ✅ FOREIGN KEY — Job se link
    ============================================================ */
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Job,                 // ✅ Job table
        key: "id",
      },
      onDelete: "CASCADE",          // ✅ Job delete ho toh applications bhi delete
      onUpdate: "CASCADE",
    },

    jobTitle: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    experience: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    education: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    skills: {
      type: DataTypes.TEXT,
      defaultValue: "",
    },
    message: {
      type: DataTypes.TEXT,
      defaultValue: "",
    },

    /* ============================================================
       ✅ FILE FIELDS — CV UPLOAD
    ============================================================ */
    fileName: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    filePath: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    fileUrl: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    fileSize: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    mimeType: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    // ✅ NAYA FIELD: Base64 Data (Agar disk se file udh jaye toh yeh backup kaam karega)
    fileData: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },

    /* ============================================================
       ✅ STATUS — ENUM
    ============================================================ */
    status: {
      type: DataTypes.ENUM(
        "new",
        "pending",           // ✅ Controller me "pending" bhi allow hai
        "reviewed",
        "shortlisted",
        "rejected",
        "replied"
      ),
      defaultValue: "new",
    },

    /* ============================================================
       ✅ REPLY FIELDS
    ============================================================ */
    replyMessage: {
      type: DataTypes.TEXT,
      defaultValue: "",
    },
    repliedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    tableName: "applications",
    timestamps: true,
  }
);

/* ============================================================
   ✅ RELATION — Job ↔ Application (1-to-Many)
============================================================ */
Job.hasMany(Application, { foreignKey: "jobId", onDelete: "CASCADE" });
Application.belongsTo(Job, { foreignKey: "jobId" });

export default Application;