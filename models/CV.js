// backend/models/CV.js
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const CV = sequelize.define(
  "CV",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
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
    whatsapp: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    city: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    position: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    experience: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    education: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    passport: {
      type: DataTypes.STRING,
      defaultValue: "",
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
       FILE FIELDS — CV UPLOAD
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
        "pending",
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
    tableName: "cvs",
    timestamps: true,
  }
);

export default CV;