import * as admin from "firebase-admin";
import * as functions from "firebase-functions";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import axios from "axios";
import { nanoid } from "nanoid";

const {
  API_BEARER_TOKEN = "DEMO_TOKEN",
  PAYSTACK_SECRET,
  PAYSTACK_BASE = "https://api.paystack.co",
  CRM_BASE_URL,
  CRM_BEARER_TOKEN,
  NODE_ENV = "sandbox",
  FIREBASE_PROJECT_ID
} = process.env;

if (!admin.apps.length) admin.initializeApp({ projectId: FIREBASE_PROJECT_ID });
const db = admin.firestore();

const app = express();
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: true }));
app.use(express.json({ limit: "512kb" }));
app.use(morgan(":method :url :status - :response-time ms"));

// Auth middleware
app.use((req, res, next) => {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (token !== API_BEARER_TOKEN) {
    return res.status(401).json({ success: false, error: "UNAUTHORIZED" });
  }
  next();
});

const ok = (data) => ({ success: true, data });
const bad = (error, code = 400) => ({ success: false, error, code });
const isProd = () => NODE_ENV === "production";

// 1. Verify OTP
app.post("/verify_otp_firebase", async (req, res) => {
  try {
    const { phone, otp, idToken } = req.body || {};
    if (!phone) return res.status(400).json(bad("PHONE_REQUIRED"));

    if (isProd()) {
      if (!idToken) return res.status(400).json(bad("ID_TOKEN_REQUIRED"));
      const decoded = await admin.auth().verifyIdToken(idToken);
      return res.json(ok({ uid: decoded.uid }));
    } else {
      // Sandbox mode - accept 123456 as valid OTP
      if (otp !== "123456") return res.status(400).json(bad("OTP_INVALID"));
      return res.json(ok({ uid: `demo_${nanoid(8)}` }));
    }
  } catch (e) {
    console.error("verify_otp_firebase", e);
    return res.status(500).json(bad("OTP_VERIFY_ERROR"));
  }
});

// 2. Check Coverage
app.post("/check_coverage", async (req, res) => {
  try {
    const { address_line, suburb, province } = req.body || {};
    if (!address_line || !suburb || !province) {
      return res.status(400).json(bad("ADDRESS_INCOMPLETE"));
    }

    // In prototype, always return both available
    return res.json(ok({
      availability: { fibre: true, wireless: true },
      best_medium: "fibre"
    }));
  } catch (e) {
    console.error("check_coverage", e);
    return res.status(500).json(bad("COVERAGE_ERROR"));
  }
});

// 3. Fetch Plans
app.get("/fetch_plans_firestore", async (req, res) => {
  try {
    const { medium = "fibre", segment = "residential" } = req.query;
    
    const snap = await db.collection("plans_active")
      .where("medium", "==", medium)
      .where("segment", "==", segment)
      .where("active", "==", true)
      .get();

    let plans = [];
    snap.forEach(d => plans.push({ id: d.id, ...d.data() }));

    // Fallback demo plans if none in Firestore
    if (!plans.length) {
      plans = [
        {
          id: "plan_fibre_50",
          name: "50 Mbps Fibre",
          speed_mbps: 50,
          price_zar: 499,
          medium: "fibre",
          segment: "residential",
          active: true
        },
        {
          id: "plan_fibre_100",
          name: "100 Mbps Fibre",
          speed_mbps: 100,
          price_zar: 699,
          medium: "fibre",
          segment: "residential",
          active: true
        },
        {
          id: "plan_fibre_200",
          name: "200 Mbps Fibre",
          speed_mbps: 200,
          price_zar: 899,
          medium: "fibre",
          segment: "residential",
          active: true
        }
      ];
    }

    return res.json(ok({ plans }));
  } catch (e) {
    console.error("fetch_plans_firestore", e);
    return res.status(500).json(bad("PLANS_ERROR"));
  }
});

// 4. Create Invoice and Payment Link
app.post("/create_invoice_and_paylink", async (req, res) => {
  try {
    const { phone, plan_id, address, name } = req.body || {};
    if (!phone || !plan_id || !address) {
      return res.status(400).json(bad("MISSING_FIELDS"));
    }

    const planDoc = await db.collection("plans_active").doc(plan_id).get();
    const amount = planDoc.exists ? Number(planDoc.data().price_zar) : 699;
    const payment_ref = `BQN${nanoid(10)}`;

    await db.collection("transactions").doc(payment_ref).set({
      phone,
      plan_id,
      amount_zar: amount,
      status: "pending",
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    const pay_url = "https://paystack.com/pay/demo123";
    const short_url = "https://bit.ly/bioniq-demo";

    // Auto-mark as paid after 5 seconds (demo mode)
    setTimeout(async () => {
      await db.collection("transactions").doc(payment_ref).set(
        {
          status: "paid",
          paid_at: admin.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      );
    }, 5000);

    return res.json(ok({
      payment_ref,
      pay_url,
      short_url,
      amount_zar: amount
    }));
  } catch (e) {
    console.error("create_invoice_and_paylink", e);
    return res.status(500).json(bad("PAYLINK_ERROR"));
  }
});

// 5. Check Payment Status
app.post("/check_payment_status", async (req, res) => {
  try {
    const { payment_ref } = req.body || {};
    if (!payment_ref) return res.status(400).json(bad("PAYMENT_REF_REQUIRED"));

    const doc = await db.collection("transactions").doc(payment_ref).get();
    const status = doc.exists ? (doc.data().status || "pending") : "pending";

    return res.json(ok({ status }));
  } catch (e) {
    console.error("check_payment_status", e);
    return res.status(500).json(bad("PAY_STATUS_ERROR"));
  }
});

// 6. Activate Service
app.post("/activate_service_crm", async (req, res) => {
  try {
    const { payment_ref, plan_id, address, uid } = req.body || {};
    if (!payment_ref || !plan_id || !address || !uid) {
      return res.status(400).json(bad("MISSING_FIELDS"));
    }

    const txn = await db.collection("transactions").doc(payment_ref).get();
    if (!txn.exists || txn.data().status !== "paid") {
      return res.status(400).json(bad("PAYMENT_NOT_PAID"));
    }

    const account_id = `BQN${nanoid(6)}`.toUpperCase();
    const service_id = `SRV${nanoid(6)}`.toUpperCase();

    await db.collection("users_services").doc(uid).set(
      {
        account_id,
        service_id,
        plan_id,
        status: "active",
        activated_at: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    return res.json(ok({
      activation_status: "active",
      account_id,
      service_id,
      install_notes: "Provisioned in demo environment"
    }));
  } catch (e) {
    console.error("activate_service_crm", e);
    return res.status(500).json(bad("ACTIVATION_ERROR"));
  }
});

// 7. Save CSAT Feedback
app.post("/save_csat_feedback", async (req, res) => {
  try {
    const { account_id, stars } = req.body || {};
    if (!account_id || typeof stars !== "number") {
      return res.status(400).json(bad("INVALID_INPUT"));
    }

    await db.collection("csat").add({
      account_id,
      stars,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    return res.json(ok({}));
  } catch (e) {
    console.error("save_csat_feedback", e);
    return res.status(500).json(bad("CSAT_ERROR"));
  }
});

// Health check
app.get("/healthz", (_req, res) => res.json(ok({ status: "ok" })));

export const api = functions
  .region("africa-south1")
  .runWith({ memory: "512MB", timeoutSeconds: 60 })
  .https.onRequest(app);
