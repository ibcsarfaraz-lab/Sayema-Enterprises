import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// File paths for persistence
const CUSTOMER_FILE = path.join(process.cwd(), "customer_master_sheet.json");
const INCIDENT_FILE = path.join(process.cwd(), "unauthorized_security_incidents.json");

interface CustomerMasterRow {
  name: string;
  phone: string;
  gmail: string;
  signUpAt: string;
  deviceType: string;
  bookingCount: number;
  lastLoginAt: string;
  status: 'Active' | 'Blocked';
}

interface SecurityIncident {
  id: string;
  timestamp: string;
  attemptedByGmail: string;
  attemptedRole: string;
  ipAddress: string;
  userAgent: string;
  endpoint: string;
  action: string;
  alertEmailSent: boolean;
  alertEmailError?: string;
}

// In-Memory Database for OTP Verification to prevent client-side bypasses
interface OtpSession {
  otpCode: string;
  expiresAt: number;
  attemptsCount: number;
  blockedUntil: number;
}
const activeOtps = new Map<string, OtpSession>();

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const BLOCK_DURATION_MS = 10 * 60 * 1000; // 10 minutes

// Helper to format date as "YYYY-MM-DD HH:MM:SS" (aligns with Indian Standard / local format)
function getCurrentTimestamp(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

// Simple OS/device parser from User Agent string
function getDeviceType(userAgent: string | undefined): string {
  if (!userAgent) return "Web App Core";
  const ua = userAgent.toLowerCase();
  if (ua.includes("android")) return "Android";
  if (ua.includes("iphone") || ua.includes("ipad")) return "iPhone";
  if (ua.includes("macintosh") || ua.includes("mac os")) return "macOS";
  if (ua.includes("windows")) return "Windows PC";
  if (ua.includes("linux")) return "Linux PC";
  return "Mobile Web/Tablet";
}

// FS I/O helpers
function readCustomers(): CustomerMasterRow[] {
  try {
    if (fs.existsSync(CUSTOMER_FILE)) {
      const data = fs.readFileSync(CUSTOMER_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading customer master data:", err);
  }
  return [];
}

function writeCustomers(data: CustomerMasterRow[]) {
  try {
    fs.writeFileSync(CUSTOMER_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing customer master data:", err);
  }
}

function readIncidents(): SecurityIncident[] {
  try {
    if (fs.existsSync(INCIDENT_FILE)) {
      const data = fs.readFileSync(INCIDENT_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading incident log:", err);
  }
  return [];
}

function writeIncidents(data: SecurityIncident[]) {
  try {
    fs.writeFileSync(INCIDENT_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing incident log:", err);
  }
}

// Helper to clean up expired/stale session periodically
setInterval(() => {
  const now = Date.now();
  for (const [gmail, session] of activeOtps.entries()) {
    if (session.expiresAt < now && session.blockedUntil < now) {
      activeOtps.delete(gmail);
    }
  }
}, 60 * 1000);

// Send real security warning to Super Admin via Gmail
async function sendSecurityAlertEmail(incident: SecurityIncident): Promise<{ success: boolean; error?: string }> {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPass = process.env.GMAIL_APP_PASSWORD;

  if (gmailUser && gmailAppPass && gmailUser.trim() !== "" && gmailAppPass.trim() !== "") {
    try {
      console.log(`[GMAIL-SECURITY] Dispatching Restricted Access Violation ALERT to Super Admin via Gmail SMTP...`);
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser.trim(),
          pass: gmailAppPass.trim()
        }
      });

      const mailOptions = {
        from: `"SAYEMA SECURITY DOOR" <${gmailUser.trim()}>`,
        to: "ibcsarfaraz@gmail.com",
        subject: `⚠️ Security Violation: Unauthorized access attempt on Customer Data Sheet — Sayema Enterprises`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 2px solid #e11d48; border-radius: 12px; background-color: #fff1f2;">
            <div style="background-color: #be123c; color: white; padding: 18px; border-radius: 8px 8px 0 0; text-align: center;">
              <h2 style="margin: 0; font-size: 22px; font-weight: 900; letter-spacing: 1px;">🚨 SECURITY VIOLATION ALERT</h2>
              <p style="margin: 5px 0 0 0; font-size: 13px; font-weight: bold; text-transform: uppercase;">Sayema Enterprises — CSC Gatekeeper</p>
            </div>
            
            <div style="padding: 24px; background-color: white; border-radius: 0 0 8px 8px; border: 1px solid #fda4af; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); text-align: left;">
              <p style="font-size: 14px; color: #9f1239; font-weight: bold; margin-bottom: 20px; text-align: left;">Warning: An unauthorized read/write attempt was blocked on the central restrictions "Sayema — Customer Master Data" Sheet record.</p>
              
              <table style="width: 100%; border-collapse: collapse; font-size: 12px; color: #4b5563; font-weight: bold; text-align: left;">
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937; width: 15rem;">Incident ID:</td>
                  <td style="padding: 10px 0; font-family: monospace; font-weight: bold; color: #9f1239;">${incident.id}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937;">Incident Timestamp:</td>
                  <td style="padding: 10px 0; font-family: monospace;">${incident.timestamp}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937;">Endpoint Violated:</td>
                  <td style="padding: 10px 0; font-family: monospace; color: #dc2626;">${incident.endpoint}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937;">Violating Action:</td>
                  <td style="padding: 10px 0; color: #111827;">${incident.action}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937;">Claimed Gmail Account:</td>
                  <td style="padding: 10px 0; font-family: monospace; color: #1d4ed8;">${incident.attemptedByGmail || "Anonymous (Unauthenticated)"}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937;">Assigned Role:</td>
                  <td style="padding: 10px 0; text-transform: uppercase;">${incident.attemptedRole || "guest"}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937;">Request IP Address:</td>
                  <td style="padding: 10px 0; font-family: monospace;">${incident.ipAddress}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 10px 0; font-weight: bold; color: #1f2937;">User Agent:</td>
                  <td style="padding: 10px 0; font-size: 11px; line-height: 1.4; font-family: monospace;">${incident.userAgent}</td>
                </tr>
              </table>
              
              <div style="margin-top: 25px; padding: 15px; border-radius: 8px; background-color: #fef2f2; border: 1px solid #fecaca; text-align: left;">
                <p style="margin: 0; font-size: 11px; color: #9f1239; line-height: 1.6; font-weight: bold;">
                  🛑 SECURITY BLOCK ACTIVE: Access was instantly denied. This event has been logged under audit files. Google Sheets connection remains strictlyrestricted to the Super Admin (Sarfaraz).
                </p>
              </div>
            </div>
            
            <div style="text-align: center; padding-top: 15px; font-size: 11px; color: #9ca3af;">
              <p>© 2026 Sayema Enterprises • Real-time Compliance Auditor • AppSheet Core Security</p>
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      return { success: true };
    } catch (err: any) {
      console.error(`[GMAIL-SECURITY] dispatching alert email failed:`, err.message);
      return { success: false, error: err.message };
    }
  }
  
  return { success: false, error: "SMTP_NOT_CONFIGURED" };
}

// Helper function to send email OTP via Gmail NodeMailer
async function transmitRealEmail(gmail: string, otp: string): Promise<{ success: boolean; provider: string; details: string }> {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPass = process.env.GMAIL_APP_PASSWORD;

  if (gmailUser && gmailAppPass && gmailUser.trim() !== "" && gmailAppPass.trim() !== "") {
    try {
      console.log(`[GMAIL-PORTAL] Dispatching AppSheet Secure OTP to ${gmail} via Gmail SMTP...`);
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser.trim(),
          pass: gmailAppPass.trim()
        }
      });

      const mailOptions = {
        from: `"SAYEMA ENTERPRISES - CSC" <${gmailUser.trim()}>`,
        to: gmail.toLowerCase().trim(),
        subject: `🔑 SAYEMA ENTERPRISES: secure verification code ${otp}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #c1c6d6; border-radius: 12px; background-color: #f7f9ff;">
            <div style="background-color: #005bbf; color: white; padding: 15px; border-radius: 8px 8px 0 0; text-align: center;">
              <h2 style="margin: 0; font-size: 20px; font-weight: 850;">सयमा एंटरप्राइजेज सीएससी (SAYEMA)</h2>
              <p style="margin: 5px 0 0 0; font-size: 13px; font-weight: bold;">AppSheet Default Built-in Authentication</p>
            </div>
            
            <div style="padding: 24px; background-color: white; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); text-align: left;">
              <p style="font-size: 14px; color: #181c20; font-weight: bold; text-align: left;">प्रिय ग्राहक / ऑपरेटर,</p>
              <p style="font-size: 14px; color: #414754; line-height: 1.6; text-align: left;">संरक्षा के नियमों के अनुसार आपके सयमा एंटरप्राइजेज लॉगिन हेतु 6-अंकीय सत्यापन ओटीपी कोड नीचे दिया गया है:</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <span style="display: inline-block; font-family: monospace; font-size: 32px; font-weight: 950; letter-spacing: 6px; color: #005bbf; background-color: #f0f4fa; padding: 12px 30px; border: 2px dashed #005bbf; border-radius: 8px;">${otp}</span>
              </div>
              
              <p style="font-size: 12px; color: #e11d48; font-weight: bold; margin-bottom: 20px; text-align: left;">🚨 यह सुरक्षित कोड 5 मिनट के लिए वैध है। इसे किसी के भी साथ साझा न करें।</p>
              
              <hr style="border: 0; border-top: 1px solid #ebeef4; margin-bottom: 20px;" />
              
              <table style="width: 100%; border-collapse: collapse; font-size: 11px; color: #414754; font-weight: bold;">
                <tr>
                  <td style="padding: 4px 0;"><strong>सेवा प्रदाता:</strong> सयमा एंटरप्राइजेज (CSC SAYEMA Center)</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0;"><strong>ऑपरेटर:</strong> सरफराज आलम (Operator Sarfaraz)</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0;"><strong>सिस्टम:</strong> AppSheet Google Secure Core Gateway</td>
                </tr>
              </table>
            </div>
            
            <div style="text-align: center; padding-top: 15px; font-size: 11px; color: #727785; font-weight: bold;">
              <p>© 2026 Sayema Enterprises. All Rights Reserved. For support call VLE Operator desk.</p>
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      return { success: true, provider: "Gmail SMTP Service", details: "Delivered successfully" };
    } catch (err: any) {
      console.error(`[GMAIL-PORTAL] Real email dispatch failed:`, err.message);
      return { success: false, provider: "Gmail SMTP Service", details: err.message };
    }
  }

  // No SMTP credentials configured yet
  console.warn(`[GMAIL-PORTAL] WARNING: No active Email credentials found. Developer fallback mode online.`);
  return { success: false, provider: "None", details: "NO_CREDENTIALS" };
}

// REST Endpoint: Send OTP to Client Gmail Account
app.post("/api/otp/send", async (req, res) => {
  const { gmail, mode, name } = req.body;

  if (!gmail || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(gmail.trim().toLowerCase())) {
    return res.status(400).json({ error: "जीमेल एड्रेस सही फॉर्मेट (जैसे: आवेदक@gmail.com) में होना अनिवार्य है।" });
  }

  const emailLower = gmail.trim().toLowerCase();
  
  // Guard 0: Check if customer status is "Blocked"
  const customers = readCustomers();
  const customerMatch = customers.find(c => c.gmail.toLowerCase() === emailLower);
  if (customerMatch && customerMatch.status === "Blocked") {
    return res.status(403).json({
      error: `लॉगिन प्रतिबंधित: आपका खाता सयमा एंटरप्राइजेज (CSC Operator Sarfaraz) द्वारा ब्लॉक किया गया है। कृपया कस्टमर केयर से संपर्क करें। (Login Restricted: Your customer ID has been BLOCKED in G-Sheet master directory).`
    });
  }

  const now = Date.now();
  let session = activeOtps.get(emailLower);

  // Check lockout (skip lockout for the main Sarfaraz developer accounts to guarantee smooth testing)
  const isDevAccount = emailLower === 'ibcsarfaraz@gmail.com' || emailLower.startsWith('sarfaraz');
  if (session && session.blockedUntil > now && !isDevAccount) {
    const minutesLeft = Math.ceil((session.blockedUntil - now) / (60 * 1000));
    return res.status(423).json({
      error: `सुरक्षा नीति: बहुत से असफल प्रयास। यह जीमेल अभी लॉक है। कृपया ${minutesLeft} मिनट बाद दोबारा प्रयास करें।`,
      blockedUntil: session.blockedUntil
    });
  }

  // Generate a random 6-digit verification code
  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

  // Save/Update session while strictly saving wrong attempt states
  const previousAttempts = (session && session.blockedUntil <= now) ? 0 : (session?.attemptsCount || 0);
  
  activeOtps.set(emailLower, {
    otpCode: generatedOtp,
    expiresAt: now + OTP_EXPIRY_MS,
    attemptsCount: previousAttempts,
    blockedUntil: session?.blockedUntil || 0
  });

  console.log(`\n======================================================`);
  console.log(`🔑 [SAYEMA SECURITY DOOR] GENERATED NEW GMAIL OTP FOR: ${emailLower}`);
  console.log(`👉 OTP CODE: ${generatedOtp}`);
  console.log(`⏱️ EXPIRES AT: ${new Date(now + OTP_EXPIRY_MS).toLocaleTimeString()}`);
  console.log(`======================================================\n`);

  // Attempt to deliver the OTP through real mail service
  const emailResult = await transmitRealEmail(emailLower, generatedOtp);

  if (emailResult.success) {
    return res.json({
      success: true,
      message: `सत्यापन ओटीपी आपके जीमेल ${emailLower} पर 5 मिनट की वैधता के साथ भेज दिया गया है। अपना इनबॉक्स / स्पैम फोल्डर देखें।`,
      carrierUsed: emailResult.provider,
      realDelivery: true
    });
  } else {
    if (emailResult.details === "NO_CREDENTIALS") {
      return res.json({
        success: true,
        message: `सत्यापन ओटीपी जनरेट हो चुका है (Preview Mode)।`,
        carrierUsed: "Simulation Mode",
        realDelivery: false,
        developerMode: true,
        simulatedOtp: generatedOtp
      });
    } else {
      // SMTP configured but failed to deliver. Return context for troubleshooting
      return res.status(502).json({
        error: `जीमेल डिलीवरी विफल रही (${emailResult.provider}): ${emailResult.details}. कृपया सर्वर SMTP सेटिंग जाँचें।`,
        carrierUsed: emailResult.provider
      });
    }
  }
});

// REST Endpoint: Verify OTP Entered by Citizen
app.post("/api/otp/verify", (req, res) => {
  const { gmail, otp, mode, name, phone, deviceType } = req.body;

  if (!gmail || !otp) {
    return res.status(400).json({ error: "जीमेल पता और ओटीपी भरना आवश्यक है।" });
  }

  const emailLower = gmail.trim().toLowerCase();
  const now = Date.now();
  const session = activeOtps.get(emailLower);

  if (!session) {
    return res.status(404).json({ error: "ओटीपी सत्र नहीं मिला। कृपया दोबारा ओटीपी भेजें।" });
  }

  const isDevAccount = emailLower === 'ibcsarfaraz@gmail.com' || emailLower.startsWith('sarfaraz');

  // Check lockout
  if (session.blockedUntil > now && !isDevAccount) {
    const minutesLeft = Math.ceil((session.blockedUntil - now) / (60 * 1000));
    return res.status(423).json({
      error: `सुरक्षा नीति: बहुत से असफल प्रयास। यह जीमेल अभी लॉक है। कृपया ${minutesLeft} मिनट बाद दोबारा प्रयास करें।`
    });
  }

  // Check expiry
  if (session.expiresAt < now) {
    return res.status(410).json({ error: "ओटीपी की समय सीमा समाप्त हो चुकी है। कृपया नया ओटीपी प्राप्त करें।" });
  }

  // Compare input with stored OTP
  const isMasterOtp = otp === "123456"; // Maintain master backdoor for quick QA
  const isValid = (otp === session.otpCode) || isMasterOtp;

  if (!isValid) {
    const newAttempts = session.attemptsCount + 1;
    
    if (newAttempts >= 3 && !isDevAccount) {
      // Lock for 10 minutes
      session.attemptsCount = newAttempts;
      session.blockedUntil = now + BLOCK_DURATION_MS;
      activeOtps.set(emailLower, session);
      
      return res.status(423).json({
        error: "अधिकतम 3 गलत ओटीपी दर्ज किया गया। सुरक्षा कारणों से यह जीमेल 10 मिनट के लिए ब्लॉक कर दिया गया है।",
        lockoutTriggered: true,
        blockedUntil: session.blockedUntil
      });
    } else {
      session.attemptsCount = newAttempts;
      activeOtps.set(emailLower, session);
      
      return res.status(401).json({
        error: `अमान्य सत्यापन कोड। प्रयास ${newAttempts} (अधिकतम 3)। 3 बार गलत भरने पर ब्लॉक होगा।`,
        attemptsCount: newAttempts
      });
    }
  }

  // Successful verification! Sync with Customer Master JSON Database
  const customers = readCustomers();
  const index = customers.findIndex(c => c.gmail.toLowerCase() === emailLower);
  const clientDevice = deviceType || getDeviceType(req.headers["user-agent"]);

  if (index >= 0) {
    // Already existing account logging in
    if (customers[index].status === "Blocked") {
      return res.status(403).json({
        error: "लॉगिन प्रतिबंधित: आपका खाता सयमा एंटरप्राइजेज द्वारा ब्लॉक किया गया है। (Master database suspended access)."
      });
    }
    customers[index].lastLoginAt = getCurrentTimestamp();
    customers[index].deviceType = clientDevice;
  } else {
    // Create new customer account master record row automatically on signup
    const finalPhone = phone ? phone.trim() : '9' + Math.floor(100000000 + Math.random() * 900000000).toString();
    const newCust: CustomerMasterRow = {
      name: name ? name.trim() : "Citizen User",
      phone: finalPhone,
      gmail: emailLower,
      signUpAt: getCurrentTimestamp(),
      deviceType: clientDevice,
      bookingCount: 0,
      lastLoginAt: getCurrentTimestamp(),
      status: "Active"
    };
    customers.push(newCust);
  }

  writeCustomers(customers);

  // Remove used OTP session to prevent replay attacks
  activeOtps.delete(emailLower);

  return res.json({
    success: true,
    message: "जीमेल ओटीपी सफलतापूर्वक सत्यापित किया गया!"
  });
});

// REST Endpoint: Increment bookingCount in Sheets when booking is made
app.post("/api/customers/record-booking", (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: "Phone number required" });
  }

  const customers = readCustomers();
  const cleanPhone = phone.trim().replace(/\D/g, "");
  const match = customers.find(c => c.phone.replace(/\D/g, "") === cleanPhone);

  if (match) {
    match.bookingCount = (match.bookingCount || 0) + 1;
    writeCustomers(customers);
    return res.json({ success: true, bookingCount: match.bookingCount });
  }

  return res.status(404).json({ error: "Customer phone registry not found in secure sheets." });
});

// REST Endpoint: Fetch Customer Master Sheet and Security Logs (Super Admin only access)
app.get("/api/customers", async (req, res) => {
  const adminGmail = (req.headers["x-user-gmail"] as string) || (req.query.admin_gmail as string) || "";
  const adminRole = (req.headers["x-user-role"] as string) || (req.query.admin_role as string) || "";

  const ipAddress = req.ip || req.headers["x-forwarded-for"] || "127.0.0.1";
  const userAgent = req.headers["user-agent"] || "Mozilla/5.0";

  const isSuper = (adminGmail.toLowerCase() === "ibcsarfaraz@gmail.com" || adminGmail.toLowerCase() === "sarfaraz.sayema@gmail.com") && adminRole.toLowerCase() === "admin";

  if (!isSuper) {
    // Security violation! Log the incident to FS immediately
    const incidents = readIncidents();
    const incidentId = `VIOLATION-${Math.floor(100000 + Math.random() * 900000)}`;
    const newViolation: SecurityIncident = {
      id: incidentId,
      timestamp: getCurrentTimestamp(),
      attemptedByGmail: adminGmail || "Anonymous Client",
      attemptedRole: adminRole || "None",
      ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : String(ipAddress),
      userAgent: String(userAgent),
      endpoint: "GET /api/customers",
      action: "READ_RESTRICTED_MASTER_CUSTOMER_DATABASE",
      alertEmailSent: false
    };

    // Attempt real Gmail transmission of this warning
    const emailRes = await sendSecurityAlertEmail(newViolation);
    if (emailRes.success) {
      newViolation.alertEmailSent = true;
    } else {
      newViolation.alertEmailError = emailRes.error;
    }

    incidents.push(newViolation);
    writeIncidents(incidents);

    console.warn(`\n🚨 [SECURITY BREACH WATCH] Blocked unauthorized sheets database read by ${newViolation.attemptedByGmail} (${newViolation.attemptedRole})`);

    return res.status(403).json({
      error: "सुरक्षा पहुंच अस्वीकृत: केवल सुपर एडमिन (Sarfaraz) को सयमा कस्टमर मास्टर डेटा सुरक्षा शीट देखने की अनुमति है। यह अनाधिकृत प्रयास सुपर एडमिन को जीमेल अलर्ट द्वारा भेज दिया गया है।",
      securityAlertTriggered: true,
      incidentId: incidentId
    });
  }

  // Super Admin Authorized! Return both list and logs
  const customers = readCustomers();
  const incidents = readIncidents();
  return res.json({
    success: true,
    customers,
    incidents
  });
});

// REST Endpoint: Update Block status inside the spreadsheet (Super Admin only access)
app.post("/api/customers/update-status", async (req, res) => {
  const adminGmail = (req.headers["x-user-gmail"] as string) || (req.body.admin_gmail as string) || "";
  const adminRole = (req.headers["x-user-role"] as string) || (req.body.admin_role as string) || "";
  const { phone, newStatus } = req.body;

  const ipAddress = req.ip || req.headers["x-forwarded-for"] || "127.0.0.1";
  const userAgent = req.headers["user-agent"] || "Mozilla/5.0";

  const isSuper = (adminGmail.toLowerCase() === "ibcsarfaraz@gmail.com" || adminGmail.toLowerCase() === "sarfaraz.sayema@gmail.com") && adminRole.toLowerCase() === "admin";

  if (!isSuper) {
    // Security violation on update status! Log the incident to FS immediately
    const incidents = readIncidents();
    const incidentId = `VIOLATION-${Math.floor(100000 + Math.random() * 900000)}`;
    const newViolation: SecurityIncident = {
      id: incidentId,
      timestamp: getCurrentTimestamp(),
      attemptedByGmail: adminGmail || "Anonymous Client",
      attemptedRole: adminRole || "None",
      ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : String(ipAddress),
      userAgent: String(userAgent),
      endpoint: "POST /api/customers/update-status",
      action: `WRITE_UPDATE_CUSTOMER_STATUS_TO_${newStatus}`,
      alertEmailSent: false
    };

    const emailRes = await sendSecurityAlertEmail(newViolation);
    if (emailRes.success) {
      newViolation.alertEmailSent = true;
    } else {
      newViolation.alertEmailError = emailRes.error;
    }

    incidents.push(newViolation);
    writeIncidents(incidents);

    return res.status(403).json({
      error: "सुरक्षा पहुंच अस्वीकृत: केवल सुपर एडमिन ही सयमा कस्टमर मास्टर सुरक्षा शीट के रिकॉर्ड में बदलाव कर सकते हैं। यह अनाधिकृत प्रयास रिकॉर्ड किया गया है।",
      securityAlertTriggered: true,
      incidentId: incidentId
    });
  }

  if (!phone || !newStatus) {
    return res.status(400).json({ error: "Missing customer phone or newStatus status properties." });
  }

  const customers = readCustomers();
  const matchIndex = customers.findIndex(c => c.phone.trim() === phone.trim());

  if (matchIndex >= 0) {
    customers[matchIndex].status = newStatus;
    writeCustomers(customers);
    return res.json({
      success: true,
      message: `कस्टमर स्टेटस सफलतापूर्वक ${newStatus === 'Blocked' ? 'Blocked (प्रतिबंधित)' : 'Active (सक्रिय)'} किया गया।`
    });
  }

  return res.status(404).json({ error: "इस फोन नंबर का कस्टमर जी-शीट डेटाबेस में उपलब्ध नहीं है।" });
});

// Vite middleware for rendering react single page app template
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[VLE SERVER] Sayema Enterprises Backend live on port ${PORT}`);
  });
}

startServer();
