// backend/controllers/applicationController.js
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import {
  sendApplicationEmail,
  sendApplicationConfirmationEmail,
  sendApplicationReplyEmail,
} from "../utilis/email.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ============================================================
   SUBMIT APPLICATION (WITH EMAIL)
============================================================ */
export const submitApplication = async (req, res, next) => {
  try {
    const {
      jobId,
      fullName,
      email,
      phone,
      country,
      city,
      experience,
      education,
      skills,
      message,
    } = req.body;

    // ✅ SQL: Job.findByPk (Mongoose ke findById ki jagah)
    const job = await Job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job Not Found" });
    }

    // ✅ Nayi file ka Base64 data nikalne ke liye
    let base64Data = null;
    if (req.file && req.file.path) {
      try {
        const fileBuffer = fs.readFileSync(req.file.path);
        base64Data = fileBuffer.toString("base64");
      } catch (err) {
        console.error("File read error for base64 (application):", err);
      }
    }

    // ✅ SQL: Sequelize create
    const application = await Application.create({
      jobId: job.id, // ✅ _id → id
      jobTitle: job.title,
      company: job.company,
      fullName,
      email,
      phone,
      country,
      city: city || "",
      experience,
      education,
      skills: skills || "",
      message: message || "",

      fileName: req.file?.originalname || "",
      filePath: req.file?.path || "",
      fileUrl: req.file?.path ? `/${req.file.path.replace(/\\/g, "/")}` : "",
      fileSize: req.file?.size || 0,
      mimeType: req.file?.mimetype || "",
      fileData: base64Data, // ✅ Database backup save kiya
    });

    /* ============================================================
       📧 SEND EMAILS (After DB save — errors non-blocking)
       ============================================================ */

    try {
      await sendApplicationConfirmationEmail({
        name: application.fullName,
        email: application.email,
        jobTitle: application.jobTitle,
        company: application.company,
        country: application.country,
      });
    } catch (emailError) {
      console.error("⚠️ Candidate confirmation email failed:", emailError);
    }

    try {
      await sendApplicationEmail({
        jobTitle: application.jobTitle,
        company: application.company,
        fullName: application.fullName,
        email: application.email,
        phone: application.phone,
        country: application.country,
        city: application.city,
        experience: application.experience,
        education: application.education,
        skills: application.skills,
        message: application.message,
        fileName: application.fileName,
      });
    } catch (emailError) {
      console.error("⚠️ Admin notification email failed:", emailError);
    }

    res.status(201).json({
      success: true,
      message: "Application Submitted Successfully",
      applicationId: application.id, // ✅ _id → id
    });
  } catch (error) {
    next(error);
  }
};

/* ============================================================
   GET ALL APPLICATIONS
============================================================ */
export const getAllApplications = async (req, res, next) => {
  try {
    // ✅ SQL: Sequelize findAll + order
    const applications = await Application.findAll({
      order: [["createdAt", "DESC"]],
      attributes: { exclude: ["fileData"] }, // ✅ Base64 data heavy hota hai, list me mat bhejo
    });
    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

/* ============================================================
   GET APPLICATION FILE (View / Download) - WITH FALLBACK
============================================================ */
export const getApplicationFile = async (req, res) => {
  try {
    const { id } = req.params;
    const { download } = req.query;

    // ✅ SQL: findById → findByPk
    const application = await Application.findByPk(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const filePath =
      application.filePath || application.cvFilePath || application.cvFile;

    const fileName =
      application.fileName || application.cvFileName || "resume.pdf";

    const mimeType =
      application.mimeType || application.cvMimeType || "application/pdf";

    // 1. Pehle disk pe check karo
    let absolutePath = null;
    let fileExists = false;

    if (filePath) {
      absolutePath = path.isAbsolute(filePath)
        ? filePath
        : path.join(__dirname, "..", filePath);

      if (fs.existsSync(absolutePath)) {
        fileExists = true;
      }
    }

    // 2. Agar disk pe nahi mili, toh Database (Base64) se serve karo
    if (!fileExists) {
      if (application.fileData) {
        const buffer = Buffer.from(application.fileData, "base64");

        if (download === "1") {
          res.setHeader("Content-Type", mimeType);
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="${encodeURIComponent(fileName)}"`,
          );
          return res.send(buffer);
        }

        res.setHeader("Content-Type", mimeType);
        res.setHeader(
          "Content-Disposition",
          `inline; filename="${encodeURIComponent(fileName)}"`,
        );
        return res.send(buffer);
      }

      // Agar na disk pe hai na DB mein
      return res.status(404).json({
        success: false,
        message: "File not found on server",
      });
    }

    // 3. Agar disk pe file mil gayi toh normal serve karo
    if (download === "1") {
      return res.download(absolutePath, fileName);
    }

    res.setHeader("Content-Type", mimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(fileName)}"`,
    );
    return res.sendFile(absolutePath);
  } catch (err) {
    console.error("❌ File Fetch Error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch file",
    });
  }
};

/* ============================================================
   UPDATE STATUS
============================================================ */
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "new",
      "pending",
      "reviewed",
      "shortlisted",
      "rejected",
      "replied",
    ];

    if (!validStatuses.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Status" });
    }

    // ✅ SQL: findByIdAndUpdate → findByPk + update
    const application = await Application.findByPk(req.params.id);
    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application Not Found" });
    }

    await application.update({ status });

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

/* ============================================================
   ✅ REPLY TO APPLICATION — Admin Sends Email Reply
============================================================ */
export const replyToApplication = async (req, res, next) => {
  try {
    const { replyMessage } = req.body;

    if (!replyMessage || !replyMessage.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reply Message Is Required",
      });
    }

    // ✅ SQL: findByPk
    const application = await Application.findByPk(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application Not Found",
      });
    }

    /* ============================================================
       📧 SEND REPLY EMAIL TO APPLICANT
       ============================================================ */
    let emailSent = false;
    try {
      const result = await sendApplicationReplyEmail({
        to: application.email,
        userName: application.fullName,
        subject: `Reply Regarding Your Application — ${application.jobTitle}`,
        replyMessage: replyMessage.trim(),
        originalMessage: application.message,
        jobTitle: application.jobTitle,
      });
      emailSent = result.success;
    } catch (emailError) {
      console.error("⚠️ Application reply email failed:", emailError);
    }

    /* ✅ Save Reply In Database */
    await application.update({
      status: "replied",
      replyMessage: replyMessage.trim(),
      repliedAt: new Date(),
    });

    res.json({
      success: true,
      message: emailSent
        ? "Reply Sent Successfully"
        : "Reply Saved (Email Failed — Check Logs)",
      emailSent,
      application,
    });
  } catch (error) {
    console.error("Application Reply Error:", error);
    next(error);
  }
};

/* ============================================================
   DELETE APPLICATION
============================================================ */
export const deleteApplication = async (req, res, next) => {
  try {
    // ✅ SQL: findByIdAndDelete → findByPk + destroy
    const application = await Application.findByPk(req.params.id);
    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application Not Found" });
    }
    await application.destroy();
    res.json({ success: true, message: "Application Deleted" });
  } catch (error) {
    next(error);
  }
};
