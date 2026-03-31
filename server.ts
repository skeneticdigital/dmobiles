import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import db from "./backend/db.js"; // Ensure it matches backend/db.ts exports

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: "tidb" });
});

  // --- CUSTOMERS ---
  app.get("/api/customers", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM customers ORDER BY createdAt DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/customers", async (req, res) => {
    const { customerName, phoneNumber, address, dob, mobileBrand, mobileModel, faultDescription, deviceImages, barcode } = req.body;
    try {
      const [result] = await db.query(
        "INSERT INTO customers (customerName, phoneNumber, address, dob, mobileBrand, mobileModel, faultDescription, deviceImages, barcode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [customerName, phoneNumber, address, dob || null, mobileBrand, mobileModel, faultDescription, JSON.stringify(deviceImages || []), barcode]
      );
      const insertId = (result as any).insertId;
      res.status(201).json({ id: insertId, ...req.body });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- BILLS ---
  app.get("/api/bills", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM bills WHERE isDeleted = FALSE ORDER BY createdAt DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bills/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const [rows] = await db.query("SELECT * FROM bills WHERE id = ? AND isDeleted = FALSE", [id]);
      res.json(rows[0] || null);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bills/search", async (req, res) => {
    const { phone } = req.query;
    try {
      const [rows] = await db.query("SELECT * FROM bills WHERE phoneNumber = ? AND isDeleted = FALSE ORDER BY createdAt DESC", [phone]);
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bills/barcode/:code", async (req, res) => {
    const { code } = req.params;
    try {
      const [rows] = await db.query("SELECT * FROM bills WHERE (barcodeId = ? OR billId = ?) AND isDeleted = FALSE LIMIT 1", [code, code]);
      res.json(rows[0] || null);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/bills", async (req, res) => {
    const data = req.body;
    try {
      // Calculate visitCount based on existing bills for the phone number
      const [allBills]: any = await db.query(
        "SELECT COUNT(*) as count FROM bills WHERE phoneNumber = ? AND isDeleted = FALSE", 
        [data.phoneNumber]
      );
      const visitCount = (allBills[0]?.count || 0) + 1;

      const [result] = await db.query(
        "INSERT INTO bills (billId, barcodeId, billType, customerName, phoneNumber, address, dob, mobileBrand, mobileModel, productName, quantity, unitPrice, faultDescription, totalAmount, paidAmount, pendingAmount, status, paymentStatus, repairStatus, visitCount, deviceImages) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          data.billId, 
          data.barcodeId, 
          data.billType, 
          data.customerName, 
          data.phoneNumber, 
          data.address, 
          data.dob || null, 
          data.mobileBrand, 
          data.mobileModel, 
          data.productName, 
          data.quantity, 
          data.unitPrice, 
          data.faultDescription, 
          data.totalAmount, 
          data.paidAmount, 
          data.pendingAmount, 
          data.status, 
          data.paymentStatus, 
          data.repairStatus,
          visitCount,
          JSON.stringify(data.deviceImages || [])
        ]
      );
      const insertId = (result as any).insertId;
      res.status(201).json({ id: insertId, ...data, visitCount });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/bills/:id", async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    try {
      await db.query(
        "UPDATE bills SET customerName=?, phoneNumber=?, address=?, dob=?, billType=?, productName=?, quantity=?, unitPrice=?, mobileBrand=?, mobileModel=?, faultDescription=?, repairStatus=?, paidAmount=?, pendingAmount=?, status=?, updatedAt=CURRENT_TIMESTAMP WHERE id=?",
        [data.customerName, data.phoneNumber, data.address, data.dob || null, data.billType, data.productName, data.quantity, data.unitPrice, data.mobileBrand, data.mobileModel, data.faultDescription, data.repairStatus, data.paidAmount, data.pendingAmount, data.status, id]
      );
      res.json({ status: "updated" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/bills/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await db.query("UPDATE bills SET isDeleted = TRUE, deletedAt = CURRENT_TIMESTAMP WHERE id = ?", [id]);
      res.json({ status: "deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- SETTINGS ---
  app.get("/api/settings", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM settings WHERE id = 'business'");
      res.json(rows[0] || {});
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/settings", async (req, res) => {
    const { businessName, tagline, address, phone, email, gstin, footerText, logoUrl } = req.body;
    try {
      await db.query(
        "REPLACE INTO settings (id, businessName, tagline, address, phone, email, gstin, footerText, logoUrl) VALUES ('business', ?, ?, ?, ?, ?, ?, ?, ?)",
        [businessName, tagline, address, phone, email, gstin, footerText, logoUrl]
      );
      res.json({ status: "saved" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- PRODUCTS / INVENTORY ---
  app.get("/api/products", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM products WHERE isDeleted = FALSE ORDER BY name ASC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/products", async (req, res) => {
    const { name, category, price, stock, description } = req.body;
    try {
      const [result] = await db.query(
        "INSERT INTO products (name, category, price, stock, description) VALUES (?, ?, ?, ?, ?)",
        [name, category, price, stock, description]
      );
      res.status(201).json({ id: (result as any).insertId, name, category, price, stock, description });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    const { id } = req.params;
    const { name, category, price, stock, description } = req.body;
    try {
      await db.query(
        "UPDATE products SET name = ?, category = ?, price = ?, stock = ?, description = ? WHERE id = ?",
        [name, category, price, stock, description, id]
      );
      res.json({ id, name, category, price, stock, description });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await db.query("UPDATE products SET isDeleted = TRUE, deletedAt = CURRENT_TIMESTAMP WHERE id = ?", [id]);
      res.json({ status: "deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- SALES ---
  app.get("/api/sales", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM sales ORDER BY createdAt DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/sales", async (req, res) => {
    const { productId, productName, quantity, totalPrice, date } = req.body;
    try {
      await db.query(
        "INSERT INTO sales (productId, productName, quantity, totalPrice, date) VALUES (?, ?, ?, ?, ?)",
        [productId, productName, quantity, totalPrice, date]
      );
      res.status(201).json({ status: "success" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- TRASH ---
  app.get("/api/trash/bills", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM bills WHERE isDeleted = TRUE ORDER BY deletedAt DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/trash/products", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM products WHERE isDeleted = TRUE ORDER BY deletedAt DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/trash/restore/:type/:id", async (req, res) => {
    const { type, id } = req.params;
    const table = type === 'bill' ? 'bills' : 'products';
    try {
      await db.query(`UPDATE ${table} SET isDeleted = FALSE, deletedAt = NULL WHERE id = ?`, [id]);
      res.json({ status: "restored" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/trash/permanent/:type/:id", async (req, res) => {
    const { type, id } = req.params;
    const table = type === 'bill' ? 'bills' : 'products';
    try {
      await db.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
      res.json({ status: "permanently_deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- AUTH ---
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    if (username?.toLowerCase() === 'admin' && password === 'admin@123') {
      res.json({ token: "fake-jwt-token", user: { username: 'admin', role: 'admin' } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Vite middleware for development (only if not on Vercel/Production)
  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }

export default app;
