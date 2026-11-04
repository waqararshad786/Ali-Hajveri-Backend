// backend/models/Contact.js
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Contact = sequelize.define(
  "Contact",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    subject: {
      type: DataTypes.STRING,
      defaultValue: "",
    },
    message: {
      type: DataTypes.TEXT,          // ✅ Lambi message ke liye TEXT
      allowNull: false,
    },

    /* ✅ Reply Fields */
    replyMessage: {
      type: DataTypes.TEXT,
      defaultValue: "",
    },
    repliedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },

    status: {
      type: DataTypes.ENUM("new", "read", "replied"),
      defaultValue: "new",
    },
  },
  {
    tableName: "contacts",
    timestamps: true,
  }
);

export default Contact;