// backend/middlewares/errorHandler.js

/* ============================================================
   NOT FOUND
============================================================ */
export const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

/* ============================================================
   GLOBAL ERROR HANDLER
============================================================ */
export const errorHandler = (err, req, res, next) => {
  console.error("❌ Error:", err.stack);

  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || "Server Error";

  /* ✅ Sequelize Validation Error (e.g. NOT NULL, invalid type) */
  if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    message = err.errors.map((e) => e.message).join(", ");
  }

  /* ✅ Sequelize Unique Constraint Error (duplicate value) */
  // MySQL error code: ER_DUP_ENTRY = 1062
  if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 400;
    const field = err.errors?.[0]?.path || "field";
    message = `Duplicate value for ${field}. Please use another value.`;
  }

  /* ✅ Sequelize Foreign Key Constraint Error */
  // MySQL error code: ER_NO_REFERENCED_ROW_2 / ER_ROW_IS_REFERENCED_2
  if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 400;
    message = "Related record not found or is still in use";
  }

  /* ✅ Sequelize Database Error (generic SQL errors) */
  if (err.name === "SequelizeDatabaseError") {
    statusCode = 400;
    message = "Invalid data provided to the database";
  }

  /* ✅ Invalid ID format (e.g. non-numeric id for INTEGER PK) */
  if (err.name === "SequelizeDatabaseError" && err.parent?.code === "ER_TRUNCATED_WRONG_VALUE") {
    statusCode = 400;
    message = "Invalid ID format";
  }

  /* ✅ JWT Errors (optional — agar middleware se na pakde jayein) */
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please login again";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};