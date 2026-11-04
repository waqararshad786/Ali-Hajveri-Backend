app.get("/api/seed-now", async (req, res) => {
  try {
    // ✅ Production me seed band
    if (process.env.NODE_ENV === "production") {
      return res.status(403).json({
        success: false,
        message: "Seeding is disabled in production",
      });
    }

    const Admin = (await import("./models/Admin.js")).default;
    const bcrypt = (await import("bcryptjs")).default;

    const username = (process.env.ADMIN_USERNAME || "admin")
      .toLowerCase()
      .trim();
    const email = (process.env.ADMIN_EMAIL || "admin@example.com")
      .toLowerCase()
      .trim();
    const rawPassword = process.env.ADMIN_PASSWORD || "admin123";
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    // ✅ Sequelize: deleteMany → destroy + truncate
    await Admin.destroy({ where: {}, truncate: true });

    // ✅ Sequelize: create (same rehta hai)
    await Admin.create({
      username,
      email,
      password: hashedPassword,
    });

    res.json({
      success: true,
      message: "Admin created/reset successfully!",
      username,
      email,
      password: rawPassword,   // ⚠️ Sirf dev me — production me hata dein
    });
  } catch (error) {
    console.error("Seed error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});