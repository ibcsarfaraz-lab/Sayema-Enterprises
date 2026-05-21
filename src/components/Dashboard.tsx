import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Search, 
  Plus, 
  LogOut, 
  Bell, 
  X, 
  Info, 
  AlertTriangle, 
  CheckCircle2, 
  Fingerprint, 
  CreditCard, 
  FileText, 
  Zap, 
  ShoppingBag, 
  HeartPulse, 
  Printer, 
  Calendar, 
  Phone, 
  ArrowRight, 
  Send, 
  Clock, 
  SlidersHorizontal,
  Sliders,
  UserCheck,
  ChevronRight,
  ShieldAlert,
  Train,
  Ticket,
  Globe,
  Trash2,
  Image,
  Upload,
  PlusCircle,
  Edit2,
  Percent,
  Tag,
  Check,
  Sparkles,
  MapPin,
  User,
  Mail,
  Map,
  MessageSquare
} from 'lucide-react';
import { Role, Language, Application, ServiceType, ServiceStatus, Offer, Notification, ApplicationDocument, AdminUser, AdminRole, AdminActivityLog } from '../types';
import { SERVICES, INITIAL_APPLICATIONS, INITIAL_NOTIFICATIONS, DICTIONARY } from '../data';

interface DashboardProps {
  userRole: Role;
  userPhone: string;
  language: Language;
  setLanguage: (lang: Language) => void;
  onLogout: () => void;
}

export default function Dashboard({ userRole, userPhone, language, setLanguage, onLogout }: DashboardProps) {
  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('sayema_applications');
    return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
  });
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('sayema_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    localStorage.setItem('sayema_applications', JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem('sayema_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  // Dynamic state for Services (allowing VLE admin full background image & text customizable control)
  const [services, setServices] = useState<ServiceType[]>(() => {
    const saved = localStorage.getItem('sayema_services_v2');
    return saved ? JSON.parse(saved) : SERVICES;
  });

  useEffect(() => {
    localStorage.setItem('sayema_services_v2', JSON.stringify(services));
  }, [services]);

  // Helper to resolve high contrast default background images based on requested keyword categories
  const getFallbackServiceImage = (id: string): string => {
    const normId = id.toLowerCase();
    if (normId.includes('train') || normId.includes('tatkal') || normId.includes('ticket')) {
      // Train Ticket (General & Tatkal) -> Railway/Train image on Unsplash
      return 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&q=80&w=600';
    }
    if (normId.includes('passport')) {
      // Passport Apply -> travel passport booklet on Unsplash
      return 'https://images.unsplash.com/photo-1569098696627-3d89555e2e30?auto=format&fit=crop&q=80&w=600';
    }
    if (normId.includes('pan')) {
      // PAN Card Apply -> PAN / identity cards or paperwork theme on Unsplash
      return 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=600';
    }
    if (normId.includes('aadhar') || normId.includes('identity')) {
      // Aadhaar Seva -> identification check / biometrics on Unsplash
      return 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600';
    }
    // Other electronic services / Computer online service desk on Unsplash
    return 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600';
  };

  // Dynamic State for Special Offers & Announcements
  const [offers, setOffers] = useState<Offer[]>(() => {
    const saved = localStorage.getItem('sayema_offers_v3');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'off-1',
        titleEN: '🇮🇳 Shramik Card Special Support Allotment',
        titleHI: '🇮🇳 श्रमिक कार्ड विशेष सहायता योजना',
        descriptionEN: 'Zero operator processing charge on e-Shram Card renewals this week. Submit your documents online now.',
        descriptionHI: 'इस सप्ताह ई-श्रमिक कार्ड नवीनीकरण पर शून्य ऑपरेटर प्रोसेसिंग शुल्क। अपने दस्तावेज अभी ऑनलाइन जमा करें।',
        bannerUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=600',
        startDate: '2026-05-15',
        endDate: '2026-06-30',
        isActive: true
      },
      {
        id: 'off-2',
        titleEN: '⚡ Tatkal Superfast Ticket Priority Helpline',
        titleHI: '⚡ तत्काल सुपरफास्ट टिकट प्राथमिकता बुकिंग हेल्पडेस्क',
        descriptionEN: 'Special multi-queue support for express luxury trains during extreme summer vacations. Pre-book securely!',
        descriptionHI: 'गर्मियों की अत्यधिक छुट्टियों के दौरान एक्सप्रेस लक्जरी ट्रेनों के लिए विशेष मल्टी-कतार सहायता। सुरक्षित रूप से प्री-बुक करें!',
        bannerUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&q=80&w=600',
        startDate: '2026-05-20',
        endDate: '2026-06-15',
        isActive: true
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('sayema_offers_v3', JSON.stringify(offers));
  }, [offers]);

  // Navigation active view: 'dashboard' | 'about'
  const [currentView, setCurrentView] = useState<'dashboard' | 'about'>('dashboard');

  // Admin Active Management Tab: 'services' | 'offers' | 'automation' | 'admins' | 'customers'
  const [adminTab, setAdminTab ] = useState<'services' | 'offers' | 'automation' | 'admins' | 'customers'>('services');

  // Multi-Admin Management System
  const [admins, setAdmins] = useState<AdminUser[]>(() => {
    const saved = localStorage.getItem('sayema_admins');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // failed parse
      }
    }
    const defaultAdmins: AdminUser[] = [
      {
        id: 'adm-101',
        name: 'Sarfaraz',
        phone: '9304523995',
        email: 'ibcsarfaraz@gmail.com',
        role: 'Super Admin',
        isSuspended: false,
        createdAt: '2026-05-18'
      },
      {
        id: 'adm-102',
        name: 'Sayema Manager',
        phone: '9296857754',
        email: 'manager@sayema.com',
        role: 'Manager',
        isSuspended: false,
        createdAt: '2026-05-18'
      },
      {
        id: 'adm-103',
        name: 'VLE Operator Desk',
        phone: '7488439220',
        email: 'operator@sayema.com',
        role: 'Operator',
        isSuspended: false,
        createdAt: '2026-05-18'
      }
    ];
    localStorage.setItem('sayema_admins', JSON.stringify(defaultAdmins));
    return defaultAdmins;
  });

  const [adminActivityLogs, setAdminActivityLogs] = useState<AdminActivityLog[]>(() => {
    const saved = localStorage.getItem('sayema_admin_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // failed parse
      }
    }
    const defaultLogs: AdminActivityLog[] = [
      {
        id: 'log-1',
        adminPhone: '9304523995',
        adminName: 'Sarfaraz',
        action: 'System Boot',
        timestamp: '2026-05-21 12:00:00',
        details: 'Super Admin initialized the system and loaded primary roles.'
      }
    ];
    localStorage.setItem('sayema_admin_logs', JSON.stringify(defaultLogs));
    return defaultLogs;
  });

  // FRONT-END STATES FOR GOOGLE SHEETS "SAYEMA - CUSTOMER MASTER DATA"
  const [customerRows, setCustomerRows] = useState<any[]>([]);
  const [securityIncidents, setSecurityIncidents] = useState<any[]>([]);
  const [sheetPassword, setSheetPassword] = useState("");
  const [isSheetUnlocked, setIsSheetUnlocked] = useState(false);
  const [sheetUnlockError, setSheetUnlockError] = useState("");
  const [customerFetchLoading, setCustomerFetchLoading] = useState(false);
  const [customerFetchError, setCustomerFetchError] = useState("");
  const [securityBreachTriggered, setSecurityBreachTriggered] = useState(false);

  // Stats calculation for Super Admin
  const sheetStats = useMemo(() => {
    if (!customerRows.length) return { total: 0, todaySignups: 0, mostActive: [], blockedCount: 0 };
    const todayStr = new Date().toISOString().split('T')[0];
    const total = customerRows.length;
    const todaySignups = customerRows.filter(c => c.signUpAt && c.signUpAt.startsWith(todayStr)).length;
    const blockedCount = customerRows.filter(c => c.status === 'Blocked').length;
    
    // Sort buy bookingCount descending
    const mostActive = [...customerRows]
      .filter(c => c.bookingCount > 0)
      .sort((a, b) => b.bookingCount - a.bookingCount)
      .slice(0, 3);
      
    return { total, todaySignups, mostActive, blockedCount };
  }, [customerRows]);

  useEffect(() => {
    localStorage.setItem('sayema_admins', JSON.stringify(admins));
  }, [admins]);

  useEffect(() => {
    localStorage.setItem('sayema_admin_logs', JSON.stringify(adminActivityLogs));
  }, [adminActivityLogs]);

  // Find logged in admin profile
  const currentAdminProfile = useMemo(() => {
    if (userRole !== 'admin') return null;
    return admins.find(a => a.phone === userPhone) || {
      id: 'adm-unknown',
      name: 'Authorized Personnel',
      phone: userPhone,
      email: 'authorized@sayema.com',
      role: 'Support' as const,
      isSuspended: false,
      createdAt: '2026-05-21'
    };
  }, [admins, userRole, userPhone]);

  // Log function for admin actions
  const logAdminActivity = (action: string, details: string) => {
    const newLog: AdminActivityLog = {
      id: `log-${Date.now()}`,
      adminPhone: currentAdminProfile?.phone || userPhone,
      adminName: currentAdminProfile?.name || 'DESK_ADMIN',
      action,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      details
    };
    setAdminActivityLogs(prev => [newLog, ...prev]);
  };

  // Synchronize Google Sheets customer data
  const fetchCustomerMasterData = async () => {
    setCustomerFetchLoading(true);
    setCustomerFetchError("");
    setSecurityBreachTriggered(false);
    try {
      const resp = await fetch("/api/customers", {
        method: "GET",
        headers: {
          "x-user-gmail": currentAdminProfile?.email || "anonymous@sayema.com",
          "x-user-role": currentAdminProfile?.role === "Super Admin" ? "admin" : "other"
        }
      });
      const data = await resp.json();
      if (!resp.ok) {
        if (resp.status === 403 || data.securityAlertTriggered) {
          setSecurityBreachTriggered(true);
        }
        throw new Error(data.error || "Access Denied: Highlyrestricted database layer");
      }
      setCustomerRows(data.customers || []);
      setSecurityIncidents(data.incidents || []);
    } catch (err: any) {
      setCustomerFetchError(err.message || "Unauthorized access error");
    } finally {
      setCustomerFetchLoading(false);
    }
  };

  useEffect(() => {
    if (adminTab === 'customers' && userRole === 'admin') {
      fetchCustomerMasterData();
    }
  }, [adminTab, userRole]);

  // Handle spreadsheet password verification (Sheet protection: "SarfarazSecurespace108")
  const handleVerifySheetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSheetUnlockError("");
    if (sheetPassword === "SarfarazSecurespace108") {
      setIsSheetUnlocked(true);
      logAdminActivity("Decrypt G-Sheet Protection", "Password accepted for 'Sayema — Customer Master Data' Sheet.");
    } else {
      setSheetUnlockError(language === 'EN' ? "Wrong Protected Sheet Password! Try again." : "गलत प्रोटेक्टेड शीट पासवर्ड! पुनः प्रयास करें।");
    }
  };

  // Toggle citizen status inside spreadsheet
  const handleToggleCustomerBlock = async (phone: string, currentStatus: string) => {
    setCustomerFetchLoading(true);
    try {
      const targetStatus = currentStatus === "Blocked" ? "Active" : "Blocked";
      const resp = await fetch("/api/customers/update-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-gmail": currentAdminProfile?.email || "anonymous@sayema.com",
          "x-user-role": currentAdminProfile?.role === "Super Admin" ? "admin" : "other"
        },
        body: JSON.stringify({
          phone: phone,
          newStatus: targetStatus
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Failed to update customer status");
      }

      logAdminActivity(
        `${targetStatus === "Blocked" ? "Blocked" : "Activated"} Customer status`,
        `G-Sheet data updated: Customer ${phone} is now ${targetStatus}`
      );
      
      // Refresh Sheet
      await fetchCustomerMasterData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setCustomerFetchLoading(false);
    }
  };

  // Dynamic customer name resolution and scrolling indexes
  const [currentOfferIndex, setCurrentOfferIndex] = useState(0);

  const customerFirstName = useMemo(() => {
    if (userRole !== 'user') return '';
    // Find matching application
    const match = applications.find(app => app.applicantPhone === userPhone);
    if (match && match.applicantName) {
      return match.applicantName.trim().split(' ')[0];
    }
    // Check if there is a saved name
    const saved = localStorage.getItem(`sayema_customer_name_${userPhone}`);
    if (saved) return saved;

    // Hardcoded defaults
    if (userPhone === '9876543210') return 'Rajesh';
    if (userPhone === '8765432109') return 'Priyal';
    if (userPhone === '7654321098') return 'Mohammad';
    if (userPhone === '9555123456') return 'Anjali';
    if (userPhone === '9123456780') return 'Ramesh';

    return 'नागरिक'; 
  }, [applications, userRole, userPhone]);

  const activeOffers = useMemo(() => offers.filter(o => o.isActive), [offers]);

  useEffect(() => {
    if (activeOffers.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentOfferIndex(prev => (prev + 1) % activeOffers.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [activeOffers]);

  // State values for adding admins
  const [adminNameInput, setAdminNameInput] = useState('');
  const [adminPhoneInput, setAdminPhoneInput] = useState('');
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminRoleInput, setAdminRoleInput] = useState<AdminRole>('Support');

  // Invite alert tracking for visual SMS prompt
  const [invitedAdminAlert, setInvitedAdminAlert] = useState<{ name: string; phone: string; role: string } | null>(null);

  // Service form states
  const [servId, setServId] = useState(''); // Empty string = ADD mode, otherwise EDIT mode
  const [servNameEN, setServNameEN] = useState('');
  const [servNameHI, setServNameHI] = useState('');
  const [servDescEN, setServDescEN] = useState('');
  const [servDescHI, setServDescHI] = useState('');
  const [servPrice, setServPrice] = useState<number>(0);
  const [servProcEN, setServProcEN] = useState('3-5 Working Days');
  const [servProcHI, setServProcHI] = useState('3-5 कार्य दिवस');
  const [servCatEN, setServCatEN] = useState('Identity Services');
  const [servCatHI, setServCatHI] = useState('पहचान सेवाएं');
  const [servIcon, setServIcon] = useState('fingerprint');
  const [servReqsEN, setServReqsEN] = useState('');
  const [servReqsHI, setServReqsHI] = useState('');
  const [servImgUrl, setServImgUrl] = useState('');
  const [servIsActive, setServIsActive] = useState(true);

  // Offer form states
  const [offId, setOffId] = useState(''); // Empty string = ADD mode, otherwise EDIT mode
  const [offTitleEN, setOffTitleEN] = useState('');
  const [offTitleHI, setOffTitleHI] = useState('');
  const [offDescEN, setOffDescEN] = useState('');
  const [offDescHI, setOffDescHI] = useState('');
  const [offBannerUrl, setOffBannerUrl] = useState('');
  const [offStartDate, setOffStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [offEndDate, setOffEndDate] = useState(() => {
    const end = new Date();
    end.setDate(end.getDate() + 30);
    return end.toISOString().split('T')[0];
  });
  const [offIsActive, setOffIsActive] = useState(true);

  // AppSheet Automation & WATI integration states
  const [isWatiConnected, setIsWatiConnected] = useState<boolean>(() => {
    const saved = localStorage.getItem('sayema_wati_connected');
    return saved !== null ? saved === 'true' : true;
  });
  const [isAppSheetActive, setIsAppSheetActive] = useState<boolean>(() => {
    const saved = localStorage.getItem('sayema_appsheet_active');
    return saved !== null ? saved === 'true' : true;
  });
  const [automationLogs, setAutomationLogs] = useState<Array<{
    id: string;
    timestamp: string;
    type: 'service' | 'offer';
    name: string;
    status: string;
    appsheetStatus: 'success' | 'failed' | 'disabled';
    watiStatus: 'success' | 'failed' | 'disabled';
    appsheetBody: string;
    watiBody: string;
  }>>(() => {
    const saved = localStorage.getItem('sayema_automation_logs');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'log-seed-1',
        timestamp: '2026-05-21 11:20:00 AM',
        type: 'service',
        name: 'रेलवे ई-टिकट बुकिंग (Tatkal)',
        status: 'Active',
        appsheetStatus: 'success',
        watiStatus: 'success',
        appsheetBody: 'Title: "नई सेवा उपलब्ध! 🎉"\nBody: "सयमा एंटरप्राइजेज में अब रेलवे ई-टिकट बुकिंग (Tatkal) की सुविधा शुरू हो गई है। अभी बुक करें!"',
        watiBody: '🟢 broadcastTemplate: service_offer_added_alert\n💬 Message: "सयमा एंटरप्राइजेज में अब रेलवे ई-टिकट बुकिंग (Tatkal) की सुविधा शुरू हो गई है। अभी बुक करें!"'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('sayema_wati_connected', String(isWatiConnected));
  }, [isWatiConnected]);

  useEffect(() => {
    localStorage.setItem('sayema_appsheet_active', String(isAppSheetActive));
  }, [isAppSheetActive]);

  useEffect(() => {
    localStorage.setItem('sayema_automation_logs', JSON.stringify(automationLogs));
  }, [automationLogs]);

  const triggerNewItemAutomation = (type: 'service' | 'offer', item: any) => {
    if (!isAppSheetActive) return;

    // Trigger only if active
    const isActive = item.isActive !== false;
    if (!isActive) return;

    let titleHI = '';
    let bodyHI = '';
    let titleEN = '';
    let bodyEN = '';

    if (type === 'service') {
      titleHI = 'नई सेवा उपलब्ध! 🎉';
      bodyHI = `सयमा एंटरप्राइजेज में अब ${item.nameHI} की सुविधा शुरू हो गई है। अभी बुक करें!`;
      titleEN = 'New Service Available! 🎉';
      bodyEN = `Sayema Enterprises has now started ${item.nameEN} service. Book now!`;
    } else {
      titleHI = 'खास ऑफर! 🔥';
      bodyHI = `${item.titleHI} — आज ही फायदा उठाएं! सयमा एंटरप्राइजेज`;
      titleEN = 'Special Offer! 🔥';
      bodyEN = `${item.titleEN} — take advantage today! Sayema Enterprises`;
    }

    // Dispatch push notification to all users
    const pushNotice: Notification = {
      id: `push-auto-${Date.now()}`,
      titleEN,
      titleHI,
      messageEN: bodyEN,
      messageHI: bodyHI,
      timestamp: 'Just now',
      type: 'success'
    };

    setNotifications(prev => [pushNotice, ...prev]);

    // Dispatch simulated WATI WhatsApp Broadcast
    const watiStatusVal = isWatiConnected ? ('success' as const) : ('disabled' as const);

    const newLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleString(),
      type,
      name: type === 'service' ? item.nameHI : item.titleHI,
      status: 'Active',
      appsheetStatus: 'success' as const,
      watiStatus: watiStatusVal,
      appsheetBody: `Title: "${titleHI}"\nBody: "${bodyHI}"`,
      watiBody: isWatiConnected
        ? `🟢 broadcastTemplate: service_offer_added_alert\n📞 Recipients: All registered user contacts (+91 9304523995, +91 7488439220, etc.)\n💬 Message: "${bodyHI}"`
        : 'WATI Integration Offline. Toggle connection to broadcast.'
    };

    setAutomationLogs(prev => [newLog, ...prev]);
  };

  // Helper helper states for selection lists
  const [customizerServiceId, setCustomizerServiceId] = useState<string>('');
  const [customizerImageUrl, setCustomizerImageUrl] = useState<string>('');
  const [customizerNameEN, setCustomizerNameEN] = useState<string>('');
  const [customizerNameHI, setCustomizerNameHI] = useState<string>('');

  useEffect(() => {
    if (userRole === 'admin') {
      const match = services.find(s => s.id === customizerServiceId);
      if (match) {
        setCustomizerImageUrl(match.imageUrl || '');
        setCustomizerNameEN(match.nameEN);
        setCustomizerNameHI(match.nameHI);
      } else if (services.length > 0 && !customizerServiceId) {
        const firstS = services[0];
        setCustomizerServiceId(firstS.id);
        setCustomizerImageUrl(firstS.imageUrl || '');
        setCustomizerNameEN(firstS.nameEN);
        setCustomizerNameHI(firstS.nameHI);
      }
    }
  }, [customizerServiceId, services, userRole]);
  
  // Application Form States
  const [isApplying, setIsApplying] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [formDataInputs, setFormDataInputs] = useState<Record<string, string>>({});
  const [applicantName, setApplicantName] = useState('');
  const [targetPhone, setTargetPhone] = useState(userRole === 'user' ? userPhone : '');

  // 5 Document File Upload States
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, {
    file: File | null;
    progress: number;
    uploaded: boolean;
    error: string | null;
    dataUrl: string;
  }>>({
    doc1: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
    doc2: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
    doc3: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
    doc4: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
    doc5: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
  });

  const [documentProgressMessage, setDocumentProgressMessage] = useState('');

  const handleFileChange = (fieldKey: string, file: File | null) => {
    if (!file) {
      setUploadingFiles(prev => ({
        ...prev,
        [fieldKey]: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' }
      }));
      return;
    }

    // Allowed file types: JPG, PNG, PDF only
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setUploadingFiles(prev => ({
        ...prev,
        [fieldKey]: {
          file: null,
          progress: 0,
          uploaded: false,
          error: language === 'EN' ? 'Allowed file types are JPG, PNG, PDF only' : 'केवल JPG, PNG, PDF फ़ाइल प्रकारों की अनुमति है',
          dataUrl: ''
        }
      }));
      return;
    }

    // File size limit: 5MB maximum
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setUploadingFiles(prev => ({
        ...prev,
        [fieldKey]: {
          file: null,
          progress: 0,
          uploaded: false,
          error: language === 'EN' ? 'File size exceeds 5MB limit' : 'फ़ाइल का आकार 5MB की सीमा से अधिक है',
          dataUrl: ''
        }
      }));
      return;
    }

    // Setup Reader and simulate download/upload progress
    setUploadingFiles(prev => ({
      ...prev,
      [fieldKey]: { file, progress: 10, uploaded: false, error: null, dataUrl: '' }
    }));

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string || '';
      
      let prog = 10;
      const interval = setInterval(() => {
        prog += 20;
        if (prog >= 100) {
          prog = 100;
          clearInterval(interval);
          setUploadingFiles(prev => {
            const nextFiles = {
              ...prev,
              [fieldKey]: {
                ...prev[fieldKey],
                progress: 100,
                uploaded: true,
                dataUrl
              }
            };
            
            // If at least one file represents as uploaded, trigger the confirmation prompt
            const uploadedCount = Object.keys(nextFiles).filter(k => nextFiles[k].uploaded && nextFiles[k].file).length;
            if (uploadedCount > 0) {
              setDocumentProgressMessage(language === 'EN' ? 'Your documents successfully uploaded ✅' : 'आपके दस्तावेज़ सफलतापूर्वक अपलोड हो गए ✅');
            }
            return nextFiles;
          });
        } else {
          setUploadingFiles(prev => ({
            ...prev,
            [fieldKey]: {
              ...prev[fieldKey],
              progress: prog
            }
          }));
        }
      }, 120);
    };
    reader.readAsDataURL(file);
  };
  
  // Receipt State
  const [receiptToShow, setReceiptToShow] = useState<Application | null>(null);
  
  // Custom delete state
  const [appToDelete, setAppToDelete] = useState<Application | null>(null);

  // VLE Admin States for updating status
  const [adminEditingApp, setAdminEditingApp] = useState<Application | null>(null);
  const [adminStatus, setAdminStatus] = useState<ServiceStatus>('Pending');
  const [adminRemarksEN, setAdminRemarksEN] = useState('');
  const [adminRemarksHI, setAdminRemarksHI] = useState('');
  const [adminRefNo, setAdminRefNo] = useState('');

  // Dashboard Live Control Panel Dedicated States
  const [panelAppId, setPanelAppId] = useState<string>('');
  const [panelStatus, setPanelStatus] = useState<ServiceStatus>('Pending');
  const [panelRemarksEN, setPanelRemarksEN] = useState('');
  const [panelRemarksHI, setPanelRemarksHI] = useState('');
  const [panelRefNo, setPanelRefNo] = useState('');

  // Automatically load application values when panelAppId starts or changes
  useEffect(() => {
    if (userRole === 'admin') {
      const app = applications.find(a => a.id === panelAppId);
      if (app) {
        setPanelStatus(app.status);
        setPanelRemarksEN(app.remarksEN || '');
        setPanelRemarksHI(app.remarksHI || '');
        setPanelRefNo(app.referenceNumber || '');
      } else if (applications.length > 0 && !panelAppId) {
        // Default to first application if none chosen
        const firstApp = applications[0];
        setPanelAppId(firstApp.id);
        setPanelStatus(firstApp.status);
        setPanelRemarksEN(firstApp.remarksEN || '');
        setPanelRemarksHI(firstApp.remarksHI || '');
        setPanelRefNo(firstApp.referenceNumber || '');
      }
    }
  }, [panelAppId, applications, userRole]);

  const dict = DICTIONARY[language];

  // Map service ID to a suitable Lucide-react Icon
  const renderServiceIcon = (iconName: string, className = "w-6 h-6") => {
    switch (iconName) {
      case 'fingerprint':
        return <Fingerprint className={`text-[#005bbf] ${className}`} />;
      case 'credit_card':
        return <CreditCard className={`text-[#005bbf] ${className}`} />;
      case 'description':
        return <FileText className={`text-[#005bbf] ${className}`} />;
      case 'electric_bolt':
        return <Zap className={`text-[#005bbf] ${className}`} />;
      case 'shopping_bag':
        return <ShoppingBag className={`text-[#005bbf] ${className}`} />;
      case 'medical_services':
        return <HeartPulse className={`text-[#005bbf] ${className}`} />;
      case 'train':
        return <Train className={`text-[#005bbf] ${className}`} />;
      case 'ticket':
        return <Ticket className={`text-[#005bbf] ${className}`} />;
      case 'globe':
        return <Globe className={`text-[#005bbf] ${className}`} />;
      default:
        return <FileText className={`text-[#005bbf] ${className}`} />;
    }
  };

  // Get status bag matching theme colors in design guidelines
  const getStatusBadge = (status: ServiceStatus) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            {dict.pending}
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            {dict.inProgress}
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            {dict.completed}
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            {dict.cancelled}
          </span>
        );
      default:
        return null;
    }
  };

  // Filter application listings
  const filteredApplications = applications.filter(app => {
    // 1. Role filter: standard user can only see applications submitted under their logged-in phone number
    if (userRole === 'user' && app.applicantPhone !== userPhone) {
      return false;
    }

    // 2. Improved search query filter supporting applicant name, service names (EN & HI), and application ID
    const searchLower = searchQuery.toLowerCase().trim();
    const matchesSearch = !searchLower ||
      app.id.toLowerCase().includes(searchLower) ||
      app.serviceNameEN.toLowerCase().includes(searchLower) ||
      app.serviceNameHI.toLowerCase().includes(searchLower) ||
      app.applicantName.toLowerCase().includes(searchLower) ||
      app.applicantPhone.includes(searchLower);

    // 3. Status filter
    const matchesStatus = selectedStatusFilter === 'All' || app.status === selectedStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Handle opening application form
  const handleOpenApply = (service: ServiceType) => {
    setSelectedService(service);
    setApplicantName('');
    setTargetPhone(userRole === 'user' ? userPhone : '');
    // Prep dummy fields
    const initialInputs: Record<string, string> = {};
    const requirements = language === 'EN' ? service.requirementsEN : service.requirementsHI;
    requirements.forEach((req, idx) => {
      initialInputs[`Document Proof ${idx + 1} (${req})`] = '';
    });
    setFormDataInputs(initialInputs);
    
    // Reset file upload state
    setUploadingFiles({
      doc1: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
      doc2: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
      doc3: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
      doc4: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
      doc5: { file: null, progress: 0, uploaded: false, error: null, dataUrl: '' },
    });
    setDocumentProgressMessage('');
    
    setIsApplying(true);
  };

  // Submit Application Form logic
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    if (!applicantName.trim()) {
      alert(language === 'EN' ? 'Please provide applicant name' : 'कृपया आवेदक का नाम प्रदान करें');
      return;
    }
    if (targetPhone.length !== 10) {
      alert(language === 'EN' ? 'Phone number must be exactly 10 digits' : 'फ़ोन नंबर ठीक 10 अंकों का होना चाहिए');
      return;
    }

    // Capture and validate file uploads: min 1, max 5 documents
    const docsToUpload: ApplicationDocument[] = [];
    const docLabels = [
      'Document 1: Aadhaar Card',
      'Document 2: Photo (passport size)',
      'Document 3: Supporting Document 1',
      'Document 4: Supporting Document 2',
      'Document 5: Any other document'
    ];

    // Check if Aadhaar Card (doc1) is uploaded to satisfy min 1 file requirement
    if (!uploadingFiles.doc1.uploaded || !uploadingFiles.doc1.file) {
      alert(language === 'EN' 
        ? 'Minimum 1 document required: Please upload "Document 1: Aadhaar Card" to proceed!' 
        : 'न्यूनतम 1 दस्तावेज़ आवश्यक: कृपया आगे बढ़ने के लिए "दस्तावेज़ 1: आधार कार्ड" अपलोड करें!');
      return;
    }

    const newAppId = `APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const todayStr = new Date().toISOString().split('T')[0];

    const docKeys = ['doc1', 'doc2', 'doc3', 'doc4', 'doc5'];
    docKeys.forEach((key, index) => {
      const entry = uploadingFiles[key];
      if (entry.uploaded && entry.file) {
        const fileObj = entry.file;
        const ext = fileObj.name.substring(fileObj.name.lastIndexOf('.')) || '.png';
        const cleanCustName = applicantName.trim().replace(/\s+/g, '');
        const docNumStr = `Doc${index + 1}`;
        // Automatically named as: {BookingID}{CustomerName}{DocumentNumber}
        const autoCustomName = `${newAppId}${cleanCustName}${docNumStr}${ext}`;

        docsToUpload.push({
          name: fileObj.name,
          customName: autoCustomName,
          contentType: fileObj.type || 'image/png',
          size: fileObj.size,
          content: entry.dataUrl,
          fieldLabel: docLabels[index]
        });
      }
    });

    if (docsToUpload.length < 1) {
      alert(language === 'EN' ? 'Please upload at least 1 document.' : 'कृपया कम से कम 1 दस्तावेज़ अपलोड करें।');
      return;
    }
    if (docsToUpload.length > 5) {
      alert(language === 'EN' ? 'Maximum 5 files allowed.' : 'अधिकतम 5 फाइलों की अनुमति है।');
      return;
    }

    const newApp: Application = {
      id: newAppId,
      serviceId: selectedService.id,
      serviceNameEN: selectedService.nameEN,
      serviceNameHI: selectedService.nameHI,
      applicantName,
      applicantPhone: targetPhone,
      submissionDate: todayStr,
      status: 'Pending',
      remarksEN: 'Application received online. Digital processing triggered.',
      remarksHI: 'आवेदन ऑनलाइन प्राप्त हुआ। डिजिटल प्रसंस्करण शुरू किया गया।',
      formData: {
        'Applicant Name (आवेदक का नाम)': applicantName,
        'Mobile Number (मोबाइल नंबर)': targetPhone,
        ...formDataInputs
      },
      documents: docsToUpload
    };

    // Update state
    setApplications([newApp, ...applications]);
    
    // Auto-update booking count column on G-Sheet Customer Master Data
    fetch("/api/customers/record-booking", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ phone: targetPhone })
    })
      .then(r => r.json())
      .then(d => {
        console.log("G-Sheet Booking Counter Synced:", d);
      })
      .catch(err => console.error("Error syncing G-Sheet booking:", err));

    if (userRole === 'user' && targetPhone === userPhone) {
      localStorage.setItem(`sayema_customer_name_${userPhone}`, applicantName.trim().split(' ')[0]);
    }
    setIsApplying(false);
    setSelectedService(null);
    setFormDataInputs({});
    
    // Auto-display Soft Receipt for confirmation
    setReceiptToShow(newApp);

    // Add a positive simulated system alert notification
    const newNotice = {
      id: `nt-${Date.now()}`,
      titleEN: `App Submitted: ${newAppId}`,
      titleHI: `आवेदन प्रस्तुत: ${newAppId}`,
      messageEN: `Service request for ${selectedService.nameEN} registered successfully under secure records.`,
      messageHI: `${selectedService.nameHI} के लिए सेवा अनुरोध सुरक्षित रिकॉर्ड के तहत सफलतापूर्वक पंजीकृत किया गया।`,
      timestamp: 'Just now',
      type: 'info' as const
    };
    setNotifications([newNotice, ...notifications]);
  };

  const renderUploadFieldUI = (key: string, inputId: string) => {
    const entry = uploadingFiles[key];
    
    // Default / Empty State
    if (!entry.file) {
      return (
        <div className="space-y-1">
          <label 
            htmlFor={inputId}
            className="flex items-center justify-center border border-dashed border-slate-300 hover:border-[#005bbf] bg-white rounded-xl p-3 text-xs text-slate-500 hover:text-[#005bbf] cursor-pointer transition-all select-none gap-2 font-semibold"
          >
            <span>📤</span>
            <span>{language === 'EN' ? 'Drag & Drop or Tap to Upload' : 'फ़ाइल चुनें या यहाँ खींचें'}</span>
          </label>
          {entry.error && (
            <p className="text-[10px] text-red-650 font-medium pl-1">⚠️ {entry.error}</p>
          )}
        </div>
      );
    }

    // Upload status or in-progress State
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-slate-200">
          <div className="flex items-center gap-1.5 truncate max-w-[70%]">
            <span className="text-xs">{entry.file.type === 'application/pdf' ? '📄' : '🖼️'}</span>
            <span className="font-mono text-[11px] truncate text-slate-700" title={entry.file.name}>
              {entry.file.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-mono font-bold">
              {(entry.file.size / 1024 / 1024).toFixed(2)} MB
            </span>
            <button
              type="button"
              onClick={() => handleFileChange(key, null)}
              className="p-1 px-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-slate-50 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Upload Progress Bar container */}
        <div className="space-y-1 font-sans">
          <div className="flex justify-between text-[10px] font-bold">
            <span className={entry.uploaded ? 'text-emerald-600' : 'text-slate-400'}>
              {entry.uploaded 
                ? (language === 'EN' ? '✓ Uploaded successfully' : '✓ सफलतापूर्वक अपलोड हुआ') 
                : (language === 'EN' ? `Uploading... ${entry.progress}%` : `अपलोड हो रहा है... ${entry.progress}%`)}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-150 ${entry.uploaded ? 'bg-emerald-500' : 'bg-indigo-600'}`}
              style={{ width: `${entry.progress}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  // VLE Admin: Open updating module
  const handleOpenAdminEdit = (app: Application) => {
    setAdminEditingApp(app);
    setAdminStatus(app.status);
    setAdminRemarksEN(app.remarksEN);
    setAdminRemarksHI(app.remarksHI);
    setAdminRefNo(app.referenceNumber || '');

    // Synchronize to dashboard live control panel as well
    setPanelAppId(app.id);
    setPanelStatus(app.status);
    setPanelRemarksEN(app.remarksEN || '');
    setPanelRemarksHI(app.remarksHI || '');
    setPanelRefNo(app.referenceNumber || '');

    // Scroll smoothly to dashboard control panel
    setTimeout(() => {
      const el = document.getElementById('admin-control-panel-dashboard');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  // VLE Admin: Save edits via Modal
  const handleAdminSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEditingApp) return;

    if (currentAdminProfile?.role === 'Support') {
      alert(language === 'EN' 
        ? 'Access Denied: Support role has view-only access and cannot update applications.' 
        : 'पहुंच अस्वीकृत: सपोर्ट रोल के पास केवल देखने की सुविधा है और वह आवेदन अपडेट नहीं कर सकता।');
      return;
    }

    const updated = applications.map(app => {
      if (app.id === adminEditingApp.id) {
        return {
          ...app,
          status: adminStatus,
          remarksEN: adminRemarksEN || 'Status updated by desk administrator.',
          remarksHI: adminRemarksHI || 'डेस्क प्रशासक द्वारा स्थिति अपडेट की गई।',
          referenceNumber: adminStatus === 'Completed' ? (adminRefNo || `REF-${Math.floor(100000 + Math.random() * 900000)}`) : undefined
        };
      }
      return app;
    });

    setApplications(updated);
    
    // Log success update and close
    const noticeApp = updated.find(a => a.id === adminEditingApp.id);
    if (noticeApp && selectedApplication?.id === adminEditingApp.id) {
      setSelectedApplication(noticeApp);
    }

    logAdminActivity(
      'Update Booking Status (Modal)',
      `Updated application ${adminEditingApp.id} status to ${adminStatus} with remarks: "${adminRemarksEN || 'No remarks provided'}"`
    );

    setAdminEditingApp(null);
  };

  // VLE Admin: Save edits via Live Dashboard Control Panel
  const handlePanelSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!panelAppId) return;

    if (currentAdminProfile?.role === 'Support') {
      alert(language === 'EN' 
        ? 'Access Denied: Support role has view-only access and cannot update applications.' 
        : 'पहुंच अस्वीकृत: सपोर्ट रोल के पास केवल देखने की सुविधा है और वह आवेदन अपडेट नहीं कर सकता।');
      return;
    }

    const updated = applications.map(app => {
      if (app.id === panelAppId) {
        return {
          ...app,
          status: panelStatus,
          remarksEN: panelRemarksEN || 'Status updated by dashboard control panel.',
          remarksHI: panelRemarksHI || 'डैशबोर्ड नियंत्रण कक्ष द्वारा स्थिति अपडेट की गई।',
          referenceNumber: panelStatus === 'Completed' ? (panelRefNo || `REF-${Math.floor(100000 + Math.random() * 900000)}`) : undefined
        };
      }
      return app;
    });

    setApplications(updated);

    // Sync state back to selectedApplication detail view if that application is active
    const selectedApp = updated.find(a => a.id === panelAppId);
    if (selectedApp && selectedApplication?.id === panelAppId) {
      setSelectedApplication(selectedApp);
    }

    logAdminActivity(
      'Update Booking Status (Panel)',
      `Updated application ${panelAppId} status to ${panelStatus} via dashboard control panel.`
    );

    // Append beautiful alert log inside notification channel
    const newNotice = {
      id: `nt-${Date.now()}`,
      titleEN: `App Updated via Dashboard Panel: ${panelAppId}`,
      titleHI: `डैशबोर्ड पैनल द्वारा अपडेट किया गया: ${panelAppId}`,
      messageEN: `Status changed to '${panelStatus}' for ${selectedApp?.applicantName || 'Applicant'}.`,
      messageHI: `${selectedApp?.applicantName || 'आवेदक'} की स्थिति बदलकर '${panelStatus}' कर दी गई है।`,
      timestamp: 'Just now',
      type: 'success' as const
    };
    setNotifications([newNotice, ...notifications]);

    alert(language === 'EN' 
      ? `Application ${panelAppId} has been successfully updated via Live Control Panel!` 
      : `आवेदन ${panelAppId} लाइव नियंत्रण कक्ष के माध्यम से सफलतापूर्वक अपडेट किया गया है!`);
  };

  // ==========================================
  // MANAGE SERVICES HANDLERS
  // ==========================================
  const handleAddNewService = (e: React.FormEvent) => {
    e.preventDefault();

    if (currentAdminProfile?.role !== 'Super Admin' && currentAdminProfile?.role !== 'Manager') {
      alert(language === 'EN' 
        ? 'Access Denied: You do not have permissions to manage services.' 
        : 'पहुंच अस्वीकृत: आपके पास सेवाओं को प्रबंधित करने की अनुमति नहीं है।');
      return;
    }
    if (!servNameEN.trim() || !servNameHI.trim()) {
      alert(language === 'EN' ? 'Please fill in required fields.' : 'कृपया आवश्यक क्षेत्रों को भरें।');
      return;
    }

    const requirementsEN = servReqsEN ? servReqsEN.split(',').map(s => s.trim()).filter(Boolean) : [];
    const requirementsHI = servReqsHI ? servReqsHI.split(',').map(s => s.trim()).filter(Boolean) : [];

    if (servId) {
      // EDIT MODE
      const updated = services.map(s => {
        if (s.id === servId) {
          return {
            ...s,
            nameEN: servNameEN.trim(),
            nameHI: servNameHI.trim(),
            categoryEN: servCatEN,
            categoryHI: servCatHI,
            price: Number(servPrice),
            processingTimeEN: servProcEN,
            processingTimeHI: servProcHI,
            icon: servIcon,
            requirementsEN,
            requirementsHI,
            imageUrl: servImgUrl.trim() || undefined,
            isActive: servIsActive,
            descriptionEN: servDescEN.trim() || undefined,
            descriptionHI: servDescHI.trim() || undefined,
          };
        }
        return s;
      });
      setServices(updated);
      logAdminActivity('Edit Catalog Service', `Modified catalog service "${servNameEN.trim()}" (ID: ${servId}).`);

      const notice = {
        id: `srv-${Date.now()}`,
        titleEN: 'Service Edited Successfully',
        titleHI: 'सेवा सफलतापूर्वक संपादित की गई',
        messageEN: `Service "${servNameEN}" was updated in the digital registry.`,
        messageHI: `डिजिटल रजिस्ट्री में सेवा "${servNameHI}" को अपडेट किया गया।`,
        timestamp: 'Just now',
        type: 'success' as const
      };
      setNotifications([notice, ...notifications]);

      alert(language === 'EN' ? 'Service updated successfully!' : 'सेवा सफलतापूर्वक अपडेट की गई!');
    } else {
      // ADD MODE
      const newId = `custom-service-${Date.now()}`;
      const newService: ServiceType = {
        id: newId,
        nameEN: servNameEN.trim(),
        nameHI: servNameHI.trim(),
        categoryEN: servCatEN,
        categoryHI: servCatHI,
        price: Number(servPrice),
        processingTimeEN: servProcEN,
        processingTimeHI: servProcHI,
        icon: servIcon,
        requirementsEN,
        requirementsHI,
        imageUrl: servImgUrl.trim() || undefined,
        isActive: servIsActive,
        descriptionEN: servDescEN.trim() || undefined,
        descriptionHI: servDescHI.trim() || undefined,
      };

      setServices([newService, ...services]);
      logAdminActivity('Create Catalog Service', `Added new catalog service "${servNameEN.trim()}" (ID: ${newId}).`);

      if (servIsActive) {
        triggerNewItemAutomation('service', newService);
      } else {
        const notice = {
          id: `srv-${Date.now()}`,
          titleEN: 'New Service Setup (Draft)',
          titleHI: 'नई सेवा स्थापित (ड्राफ़्ट)',
          messageEN: `Service "${servNameEN}" was added as standard draft.`,
          messageHI: `सेवा "${servNameHI}" को ड्राफ़्ट के रूप में जोड़ा गया था।`,
          timestamp: 'Just now',
          type: 'info' as const
        };
        setNotifications([notice, ...notifications]);
      }

      alert(language === 'EN' ? 'New service added successfully!' : 'नई सेवा सफलतापूर्वक जोड़ी गई!');
    }

    resetServiceForm();
  };

  const resetServiceForm = () => {
    setServId('');
    setServNameEN('');
    setServNameHI('');
    setServDescEN('');
    setServDescHI('');
    setServPrice(0);
    setServProcEN('3-5 Working Days');
    setServProcHI('3-5 कार्य दिवस');
    setServCatEN('Identity Services');
    setServCatHI('पहचान सेवाएं');
    setServIcon('fingerprint');
    setServReqsEN('');
    setServReqsHI('');
    setServImgUrl('');
    setServIsActive(true);
  };

  const handleEditServiceSelect = (s: ServiceType) => {
    setServId(s.id);
    setServNameEN(s.nameEN);
    setServNameHI(s.nameHI);
    setServDescEN(s.descriptionEN || '');
    setServDescHI(s.descriptionHI || '');
    setServPrice(s.price);
    setServProcEN(s.processingTimeEN);
    setServProcHI(s.processingTimeHI);
    setServCatEN(s.categoryEN);
    setServCatHI(s.categoryHI);
    setServIcon(s.icon);
    setServReqsEN(s.requirementsEN.join(', '));
    setServReqsHI(s.requirementsHI.join(', '));
    setServImgUrl(s.imageUrl || '');
    setServIsActive(s.isActive !== false);

    // Scroll to form target
    setTimeout(() => {
      const target = document.getElementById('manage-service-offer-panel-form');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleDeleteService = (id: string, name: string) => {
    if (currentAdminProfile?.role !== 'Super Admin' && currentAdminProfile?.role !== 'Manager') {
      alert(language === 'EN' 
        ? 'Access Denied: You do not have permissions to delete services.' 
        : 'पहुंच अस्वीकृत: आपके पास सेवाओं को हटाने की अनुमति नहीं है।');
      return;
    }

    const confirmMsg = language === 'EN' 
      ? `Are you sure you want to delete service "${name}"? This action cannot be undone.`
      : `क्या आप वाकई सेवा "${name}" को हटाना चाहते हैं? यह कार्रवाई पूर्ववत नहीं की जा सकती।`;
    if (!window.confirm(confirmMsg)) return;

    setServices(services.filter(s => s.id !== id));
    logAdminActivity('Delete Catalog Service', `Permanently deleted catalog service "${name}" (ID: ${id}).`);

    const notice = {
      id: `srv-del-${Date.now()}`,
      titleEN: 'Service Removed',
      titleHI: 'सेवा हटा दी गई',
      messageEN: `Service "${name}" was permanently removed.`,
      messageHI: `सेवा "${name}" स्थायी रूप से हटा दी गई।`,
      timestamp: 'Just now',
      type: 'warning' as const
    };
    setNotifications([notice, ...notifications]);
  };

  // ==========================================
  // MANAGE OFFERS HANDLERS
  // ==========================================
  const handleAddNewOffer = (e: React.FormEvent) => {
    e.preventDefault();

    if (currentAdminProfile?.role !== 'Super Admin' && currentAdminProfile?.role !== 'Manager') {
      alert(language === 'EN' 
        ? 'Access Denied: You do not have permissions to manage offers.' 
        : 'पहुंच अस्वीकृत: आपके पास ऑफ़र प्रबंधित करने की अनुमति नहीं है।');
      return;
    }

    if (!offTitleEN.trim() || !offTitleHI.trim()) {
      alert(language === 'EN' ? 'Please enter a valid title' : 'कृपया वैध शीर्षक दर्ज करें');
      return;
    }

    if (offId) {
      // EDIT MODE
      const updated = offers.map(o => {
        if (o.id === offId) {
          return {
            ...o,
            titleEN: offTitleEN.trim(),
            titleHI: offTitleHI.trim(),
            descriptionEN: offDescEN.trim(),
            descriptionHI: offDescHI.trim(),
            bannerUrl: offBannerUrl.trim() || undefined,
            startDate: offStartDate,
            endDate: offEndDate,
            isActive: offIsActive
          };
        }
        return o;
      });
      setOffers(updated);
      logAdminActivity('Edit Offer Campaign', `Modified promotional announcement "${offTitleEN.trim()}" (ID: ${offId}).`);

      const notice = {
        id: `off-${Date.now()}`,
        titleEN: 'Offer/Announcement Updated',
        titleHI: 'ऑफर/घोषणा अपडेट की गई',
        messageEN: `Offer "${offTitleEN}" has been modified.`,
        messageHI: `ऑफर "${offTitleHI}" को संशोधित किया गया है।`,
        timestamp: 'Just now',
        type: 'success' as const
      };
      setNotifications([notice, ...notifications]);

      alert(language === 'EN' ? 'Offer updated successfully!' : 'ऑफर सफलतापूर्वक अपडेट किया गया!');
    } else {
      // ADD MODE
      const newId = `custom-offer-${Date.now()}`;
      const newOffer: Offer = {
        id: newId,
        titleEN: offTitleEN.trim(),
        titleHI: offTitleHI.trim(),
        descriptionEN: offDescEN.trim(),
        descriptionHI: offDescHI.trim(),
        bannerUrl: offBannerUrl.trim() || undefined,
        startDate: offStartDate,
        endDate: offEndDate,
        isActive: offIsActive
      };

      setOffers([newOffer, ...offers]);
      logAdminActivity('Create Offer Campaign', `Added promotional announcement "${offTitleEN.trim()}" (ID: ${newId}).`);

      if (offIsActive) {
        triggerNewItemAutomation('offer', newOffer);
      } else {
        const notice = {
          id: `off-${Date.now()}`,
          titleEN: 'New Offer Setup (Draft)',
          titleHI: 'नया ऑफर स्थापित (ड्राफ़्ट)',
          messageEN: `Scheme "${offTitleEN}" was added as standard draft.`,
          messageHI: `योजना "${offTitleHI}" को ड्राफ़्ट के रूप में जोड़ा गया था।`,
          timestamp: 'Just now',
          type: 'info' as const
        };
        setNotifications([notice, ...notifications]);
      }

      alert(language === 'EN' ? 'New offer added successfully!' : 'नया ऑफर सफलतापूर्वक जोड़ा गया!');
    }

    resetOfferForm();
  };

  const resetOfferForm = () => {
    setOffId('');
    setOffTitleEN('');
    setOffTitleHI('');
    setOffDescEN('');
    setOffDescHI('');
    setOffBannerUrl('');
    setOffStartDate(() => new Date().toISOString().split('T')[0]);
    setOffEndDate(() => {
      const end = new Date();
      end.setDate(end.getDate() + 30);
      return end.toISOString().split('T')[0];
    });
    setOffIsActive(true);
  };

  const handleEditOfferSelect = (o: Offer) => {
    setOffId(o.id);
    setOffTitleEN(o.titleEN);
    setOffTitleHI(o.titleHI);
    setOffDescEN(o.descriptionEN);
    setOffDescHI(o.descriptionHI);
    setOffBannerUrl(o.bannerUrl || '');
    setOffStartDate(o.startDate);
    setOffEndDate(o.endDate);
    setOffIsActive(o.isActive);

    // Scroll to form target
    setTimeout(() => {
      const target = document.getElementById('manage-service-offer-panel-form');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleDeleteOffer = (id: string, title: string) => {
    if (currentAdminProfile?.role !== 'Super Admin' && currentAdminProfile?.role !== 'Manager') {
      alert(language === 'EN' 
        ? 'Access Denied: You do not have permissions to delete offers.' 
        : 'पहुंच अस्वीकृत: आपके पास ऑफ़र हटाने की अनुमति नहीं है।');
      return;
    }

    const confirmMsg = language === 'EN' 
      ? `Are you sure you want to delete offer "${title}"? This action cannot be undone.`
      : `क्या आप वाकई ऑफर "${title}" को हटाना चाहते हैं? यह कार्रवाई पूर्ववत नहीं की जा सकती।`;
    if (!window.confirm(confirmMsg)) return;

    setOffers(offers.filter(o => o.id !== id));
    logAdminActivity('Delete Offer Campaign', `Permanently deleted promotional campaign "${title}" (ID: ${id}).`);

    const notice = {
      id: `off-del-${Date.now()}`,
      titleEN: 'Offer/Promo Removed',
      titleHI: 'ऑफर/प्रचार हटा दिया गया',
      messageEN: `Offer Campaign "${title}" was deleted.`,
      messageHI: `ऑफर अभियान "${title}" हटा दिया गया।`,
      timestamp: 'Just now',
      type: 'warning' as const
    };
    setNotifications([notice, ...notifications]);
  };

  // Print soft copy receipt helper
  const handlePrintReceipt = () => {
    window.print();
  };

  // ==========================================
  // MULTI-ADMIN MANAGEMENT FOR SUPER ADMIN
  // ==========================================
  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminNameInput.trim() || !adminPhoneInput.trim() || !adminEmailInput.trim()) {
      alert(language === 'EN' ? 'Please fill in all admin fields' : 'कृपया सभी एडमिन फ़ील्ड भरें');
      return;
    }

    if (currentAdminProfile?.role !== 'Super Admin') {
      alert(language === 'EN' ? 'Only Super Admin can manage admins' : 'केवल सुपर एडमिन ही एडमिन प्रबंधित कर सकते हैं');
      return;
    }

    // Phone validation (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(adminPhoneInput.trim())) {
      alert(language === 'EN' ? 'Please enter a valid 10-digit mobile number' : 'कृपया एक वैध 10-अंकीय मोबाइल नंबर दर्ज करें');
      return;
    }

    // Check pre-registered
    const exists = admins.some(a => a.phone === adminPhoneInput.trim() || a.email.toLowerCase() === adminEmailInput.trim().toLowerCase());
    if (exists) {
      alert(language === 'EN' 
        ? 'Duplicate Error: An Admin with this Phone or Email already exists!' 
        : 'डुप्लिकेट त्रुटि: इस फोन या ईमेल वाला एडमिन पहले से मौजूद है!');
      return;
    }

    const newAdm: AdminUser = {
      id: `adm-${Date.now()}`,
      name: adminNameInput.trim(),
      phone: adminPhoneInput.trim(),
      email: adminEmailInput.trim().toLowerCase(),
      role: adminRoleInput,
      isSuspended: false,
      createdAt: new Date().toISOString().substring(0, 10)
    };

    const updatedAdmins = [...admins, newAdm];
    setAdmins(updatedAdmins);

    logAdminActivity(
      'Invite Admin',
      `Super Admin invited new admin "${newAdm.name}" with role "${newAdm.role}" & Phone: ${newAdm.phone}`
    );

    // Let's dispatch the SMS and email notifications in the simulation!
    // "आपको सयमा एंटरप्राइजेज ऐप में Admin बनाया गया है। Role: {Role Name}। App खोलें और login करें।"
    const msg = `आपको सयमा एंटरप्राइजेज ऐप में Admin बनाया गया है। Role: ${newAdm.role === 'Super Admin' ? 'सुपर एडमिन' : newAdm.role === 'Manager' ? 'प्रबंधक' : newAdm.role === 'Operator' ? 'ऑपरेटर' : 'सहायक'}। App खोलें और login करें।`;
    
    // Add to circular notifications so citizens/system knows
    const notice = {
      id: `notice-adm-${Date.now()}`,
      titleEN: `New Admin Appointed: ${newAdm.name}`,
      titleHI: `नया एडमिन नियुक्त: ${newAdm.name}`,
      messageEN: `A administrative appointment has been allocated to ${newAdm.name} as ${newAdm.role} role.`,
      messageHI: `${newAdm.name} को ${newAdm.role === 'Manager' ? 'प्रबंधक' : newAdm.role === 'Operator' ? 'ऑपरेटर' : 'सहायक'} के रूप में प्रशासनिक नियुक्ति सौंपी गई है।`,
      timestamp: 'Just now',
      type: 'info' as const
    };
    setNotifications([notice, ...notifications]);

    // Show simulated SMS alert popup
    setInvitedAdminAlert({
      name: newAdm.name,
      phone: newAdm.phone,
      role: newAdm.role
    });

    // Reset input states
    setAdminNameInput('');
    setAdminPhoneInput('');
    setAdminEmailInput('');
    setAdminRoleInput('Support');
  };

  const handleToggleSuspendAdmin = (adminId: string) => {
    if (currentAdminProfile?.role !== 'Super Admin') {
      alert(language === 'EN' ? 'Only Super Admin can manage admins' : 'केवल सुपर एडमिन ही एडमिन प्रबंधित कर सकते हैं');
      return;
    }

    const adminToToggle = admins.find(a => a.id === adminId);
    if (!adminToToggle) return;

    if (adminToToggle.role === 'Super Admin' || adminToToggle.phone === '9304523995') {
      alert(language === 'EN' ? 'Super Admin cannot be suspended.' : 'सुपर एडमिन को निलंबित नहीं किया जा सकता।');
      return;
    }

    const updated = admins.map(a => {
      if (a.id === adminId) {
        return { ...a, isSuspended: !a.isSuspended };
      }
      return a;
    });

    setAdmins(updated);
    
    const wasSuspended = !adminToToggle.isSuspended;
    logAdminActivity(
      wasSuspended ? 'Suspend Admin' : 'Unsuspend Admin',
      `${wasSuspended ? 'Suspended' : 'Unsuspended'} Admin account of "${adminToToggle.name}" (${adminToToggle.role})`
    );

    alert(language === 'EN' 
      ? `Admin status updated successfully for ${adminToToggle.name}!` 
      : `${adminToToggle.name} के लिए एडमिन स्थिति सफलतापूर्वक अपडेट की गई!`);
  };

  const handleRemoveAdmin = (adminId: string) => {
    if (currentAdminProfile?.role !== 'Super Admin') {
      alert(language === 'EN' ? 'Only Super Admin can manage admins' : 'केवल सुपर एडमिन ही एडमिन प्रबंधित कर सकते हैं');
      return;
    }

    const adminToToggle = admins.find(a => a.id === adminId);
    if (!adminToToggle) return;

    if (adminToToggle.role === 'Super Admin' || adminToToggle.phone === '9304523995') {
      alert(language === 'EN' ? 'Super Admin cannot be deleted.' : 'सुपर एडमिन को नहीं हटाया जा सकता।');
      return;
    }

    const confirmMsg = language === 'EN'
      ? `Are you sure you want to completely remove administrative access for ${adminToToggle.name}?`
      : `क्या आप वाकई ${adminToToggle.name} के लिए प्रशासनिक पहुँच को पूरी तरह से हटाना चाहते हैं?`;

    if (!window.confirm(confirmMsg)) return;

    const filtered = admins.filter(a => a.id !== adminId);
    setAdmins(filtered);

    logAdminActivity(
      'Remove Admin',
      `Super Admin removed admin entry "${adminToToggle.name}" (${adminToToggle.role}) from registration records.`
    );

    alert(language === 'EN' 
      ? `Admin "${adminToToggle.name}" removed successfully!` 
      : `एडमिन "${adminToToggle.name}" को सफलतापूर्वक हटा दिया गया!`);
  };

  const renderAboutUsView = () => {
    return (
      <div className="space-y-8 animate-fade-in text-[#181c20] select-none">
        
        {/* Back and Navigation Header */}
        <div className="flex items-center justify-between pb-2 border-b border-[#c1c6d6]">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#005bbf] bg-blue-50 hover:bg-blue-100 rounded-xl transition cursor-pointer"
          >
            &larr; {language === 'EN' ? 'Back to Services' : 'मुख्य सेवाएं'}
          </button>
          <span className="text-xs text-slate-500 font-mono">
            {language === 'EN' ? 'CSC ID: 417793644464' : 'सीएससी आईडी: 417793644464'}
          </span>
        </div>

        {/* Hero Section */}
        <div id="about-hero-card" className="bg-gradient-to-r from-[#005bbf] to-[#1a73e8] rounded-3xl p-6 md:p-10 text-white shadow-md relative overflow-hidden flex flex-col items-center text-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)]"></div>
          
          <div className="relative z-10 space-y-4 max-w-2xl">
            <span className="inline-block text-xs bg-white/20 px-3.5 py-1 rounded-full font-bold uppercase tracking-widest text-[#f0f9ff]">
              {language === 'EN' ? 'About Us' : 'हमारे बारे में'}
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              सयमा एंटरप्राइजेज
            </h2>
            <p className="text-yellow-300 font-bold text-base md:text-lg italic tracking-wide">
              "आपकी सरकारी सेवाएं — आसान, तेज़ और भरोसेमंद"
            </p>
            <p className="text-xs md:text-sm text-blue-50/90 leading-relaxed font-semibold">
              {language === 'EN'
                ? 'We are your dedicated Common Service Center (CSC) offering dynamic processing of passenger train bookings, identity cards, travel passports, and administrative support with absolute transparency.'
                : 'हम आपके समर्पित जन सेवा एवं सीएससी (Common Service Center) केंद्र हैं, जो आपके ट्रेन टिकट आरक्षण, डिजिटल दस्तावेजों, और सरकारी सेवाओं को तीव्र व सुरक्षित तकनीक से संपन्न करने में सदैव तत्पर रहते हैं।'}
            </p>
          </div>
        </div>

        {/* Bento Grid layout containing the details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Box 1: Owner Spotlight & Contact Coordinates */}
          <div className="bg-white border border-[#c1c6d6] rounded-3xl p-6 md:p-8 shadow-sm space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 text-[#005bbf] rounded-2xl border border-blue-100">
                  <User className="w-6 h-6 shrink-0 text-[#005bbf]" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    {language === 'EN' ? 'FOUNDER & DESK OPERATOR' : 'संचालक एवं मुख्य संचालक'}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#181c20]">
                    सरफराज़ <span className="text-xs font-bold text-slate-500 font-sans tracking-tight">(Sarfaraz)</span>
                  </h3>
                </div>
              </div>

              <div className="w-full h-[1px] bg-slate-100"></div>

              {/* Geographic and Communication Coordinates */}
              <div className="space-y-4 text-xs font-bold">
                {/* Physical Location */}
                <div className="flex items-start gap-3">
                  <MapPin className="text-[#005bbf] w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-left">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase mb-0.5">
                      {language === 'EN' ? 'OFFICE ADDRESS' : 'कार्यालय का पता'}
                    </span>
                    <p className="text-[#181c20] leading-relaxed whitespace-pre-line font-extrabold text-sm">
                      चारेबाना वार्ड नं. 01{"\n"}
                      दीघली प्लासी, अररिया{"\n"}
                      बिहार, भारत
                    </p>
                  </div>
                </div>

                {/* Mobile Identity */}
                <div className="flex items-center gap-3">
                  <Phone className="text-[#005bbf] w-5 h-5 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase mb-0.5">
                      {language === 'EN' ? 'MOBILE PHONE' : 'मोबाइल नंबर'}
                    </span>
                    <a href="tel:+919304523995" className="text-blue-600 hover:underline text-sm font-extrabold font-mono">
                      +91 9304523995
                    </a>
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex items-center gap-3">
                  <Mail className="text-[#005bbf] w-5 h-5 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase mb-0.5">
                      {language === 'EN' ? 'EMAIL ADDRESS' : 'जीमेल पता'}
                    </span>
                    <a href="mailto:ibcsarfaraz@gmail.com" className="text-blue-600 hover:underline text-sm font-extrabold font-mono">
                      ibcsarfaraz@gmail.com
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Digital Actions */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <a
                href="tel:+919304523995"
                className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs text-center rounded-xl flex items-center justify-center gap-2 transition-all shadow-3xs hover:shadow-xs active:scale-95 cursor-pointer"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>अभी कॉल करें</span>
              </a>

              <a
                href="https://wa.me/919304523995"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs text-center rounded-xl flex items-center justify-center gap-2 transition-all shadow-3xs hover:shadow-xs active:scale-95 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>WhatsApp पर संपर्क करें</span>
              </a>
            </div>
          </div>

          {/* Box 2: Services List & Operational Hours */}
          <div className="bg-white border border-[#c1c6d6] rounded-3xl p-6 md:p-8 shadow-sm space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 text-[#005bbf] rounded-2xl border border-blue-100">
                  <Building2 className="w-6 h-6 shrink-0 text-[#005bbf]" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    {language === 'EN' ? 'DIGITAL SCHEME PORTFOLIO' : 'हमारी मुख्य सेवाएं'}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#181c20]">
                    {language === 'EN' ? 'Services We Offer' : 'सेवाएं जो हम प्रदान करते हैं'}
                  </h3>
                </div>
              </div>

              <div className="w-full h-[1px] bg-slate-100"></div>

              {/* Exact Bullet List as Requested */}
              <ul className="space-y-2 text-xs md:text-sm text-slate-700 font-extrabold">
                <li className="flex items-center gap-2 bg-gradient-to-r from-blue-50/50 to-transparent p-2 rounded-xl">
                  <CheckCircle2 className="text-[#005bbf] w-5 h-5 shrink-0" />
                  <span>ट्रेन टिकट बुकिंग (जनरल + तत्काल)</span>
                </li>
                <li className="flex items-center gap-2 bg-gradient-to-r from-blue-50/50 to-transparent p-2 rounded-xl">
                  <CheckCircle2 className="text-[#005bbf] w-5 h-5 shrink-0" />
                  <span>पासपोर्ट आवेदन</span>
                </li>
                <li className="flex items-center gap-2 bg-gradient-to-r from-blue-50/50 to-transparent p-2 rounded-xl">
                  <CheckCircle2 className="text-[#005bbf] w-5 h-5 shrink-0" />
                  <span>PAN कार्ड आवेदन</span>
                </li>
                <li className="flex items-center gap-2 bg-gradient-to-r from-blue-50/50 to-transparent p-2 rounded-xl">
                  <CheckCircle2 className="text-[#005bbf] w-5 h-5 shrink-0" />
                  <span>आधार सेवाएं</span>
                </li>
                <li className="flex items-center gap-2 bg-gradient-to-r from-blue-50/50 to-transparent p-2 rounded-xl">
                  <CheckCircle2 className="text-[#005bbf] w-5 h-5 shrink-0" />
                  <span>सभी प्रकार की ऑनलाइन सेवाएं</span>
                </li>
              </ul>
            </div>

            {/* Operational working hours & Google Map Button */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-start gap-2 text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <Clock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-xs font-bold text-[#181c20] text-left">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold mb-0.5">
                    {language === 'EN' ? 'WORKING TIMINGS' : 'कार्य का समय'}
                  </span>
                  <p className="leading-relaxed font-bold">
                    सोमवार से शनिवार: सुबह 9 बजे से शाम 6 बजे तक{"\n"}
                    <span className="text-red-650 font-extrabold">रविवार: बंद (CLOSED)</span>
                  </p>
                </div>
              </div>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Sayema+Enterprises,+Chareba+Ward+01,+Dighli+Plasi,+Araria,+Bihar"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs text-center rounded-xl flex items-center justify-center gap-2 transition-all shadow-3xs hover:shadow-xs active:scale-95 cursor-pointer"
              >
                <Map className="w-4 h-4 shrink-0" />
                <span>हमें Maps पर देखें</span>
              </a>
            </div>
          </div>
        </div>

        {/* Brand Integrity Footer Note Card */}
        <div id="about-us-note-card" className="bg-indigo-50/45 border border-indigo-150/50 rounded-2xl p-5 text-center shadow-3xs">
          <p className="text-xs font-black text-blue-900">
            सयमा एंटरप्राइजेज — आपका अपना CSC सेंटर
          </p>
          <p className="text-[11px] text-slate-500 mt-1 font-bold">
            हम हर एक डिजिटल और सरकारी आवेदन में 100% सटीकता, पारदर्शिता और सुरक्षा का विशेष ध्यान रखते हैं।
          </p>
        </div>
      </div>
    );
  };

  const renderCitizenView = () => {
    return (
      <div className="space-y-8 animate-fade-in text-[#181c20] select-none">
        {/* 1. Personalized greeting with customer name */}
        <div id="personalized-greeting-card" className="bg-gradient-to-r from-[#005bbf] to-[#1a73e8] rounded-3xl p-6 md:p-8 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="z-10 relative">
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider select-none">
              {language === 'EN' ? 'Interactive Service Gateway' : 'इंटरएक्टिव सेवा गेटवे'}
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold mt-3 tracking-tight">
              नमस्ते, {customerFirstName}! 🙏
            </h2>
            <p className="text-sm text-blue-50 mt-2 max-w-xl leading-relaxed font-bold">
              सयमा एंटरप्राइजेज में आपका स्वागत है
            </p>
          </div>
          
          <button
            onClick={() => {
              const element = document.getElementById('services-selection-section');
              if (element) element.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-6 py-3 bg-white text-[#005bbf] font-extrabold rounded-xl shadow-xs hover:shadow-md hover:bg-blue-50 active:scale-98 transition-all z-10 text-xs cursor-pointer whitespace-nowrap self-start md:self-center font-bold"
          >
            {dict.applyNew} &rarr;
          </button>
        </div>

        {/* 2. Offers/announcements banner (scrolling) */}
        {activeOffers.length > 0 && (
          <div id="offers-scrolling-container" className="w-full relative bg-slate-900 text-white rounded-3xl shadow-lg border border-indigo-500/35 overflow-hidden select-none">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-black pointer-events-none opacity-40"></div>
            
            <AnimatePresence mode="wait">
              {activeOffers.map((offer, idx) => {
                if (idx !== currentOfferIndex) return null;
                const title = language === 'EN' ? offer.titleEN : offer.titleHI;
                const desc = language === 'EN' ? offer.descriptionEN : offer.descriptionHI;
                return (
                  <motion.div
                    key={offer.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                    className="relative z-10 p-5 md:p-7 flex flex-col md:flex-row gap-6 items-center min-h-[180px]"
                  >
                    {/* Offer Image */}
                    {offer.bannerUrl && (
                      <div className="w-full md:w-1/4 h-28 md:h-32 rounded-2xl overflow-hidden relative shrink-0 shadow-md">
                        <img 
                          src={offer.bannerUrl} 
                          alt={title} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-[9px] uppercase tracking-widest font-black px-2.5 py-0.5 rounded shadow-sm">
                          {language === 'EN' ? 'OFFER' : 'ऑफर'}
                        </div>
                      </div>
                    )}

                    {/* Offer Details */}
                    <div className="flex-grow space-y-2 w-full text-left">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="text-[10px] text-yellow-300 font-extrabold uppercase tracking-widest block mb-0.5">
                            ⚡ {language === 'EN' ? 'Special Scheme Announcement' : 'विशेष योजना घोषणा'}
                          </span>
                          <h3 className="text-base md:text-lg font-black text-white leading-tight">
                            {title}
                          </h3>
                        </div>
                        
                        {/* Dot counters */}
                        {activeOffers.length > 1 && (
                          <div className="flex items-center gap-1 shrink-0 mt-1">
                            {activeOffers.map((_, dotIdx) => (
                              <button
                                key={dotIdx}
                                type="button"
                                onClick={() => setCurrentOfferIndex(dotIdx)}
                                className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                                  dotIdx === currentOfferIndex 
                                    ? 'bg-yellow-300 w-4 shadow-xs' 
                                    : 'bg-white/30 hover:bg-white/50'
                                }`}
                                title={`Slide ${dotIdx + 1}`}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      <p className="text-xs md:text-sm text-slate-200 leading-relaxed max-w-2xl font-medium line-clamp-2 md:line-clamp-none">
                        {desc}
                      </p>

                      <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[10px] md:text-xs font-mono text-slate-400 font-bold">
                        <span className="flex items-center gap-1.5 bg-indigo-500/15 border border-indigo-400/20 px-2.5 py-1 rounded">
                          📅 {language === 'EN' ? 'Validity Period:' : 'वैधता अवधि:'} {offer.startDate} {language === 'EN' ? 'to' : 'से'} {offer.endDate}
                        </span>
                        <span className="text-emerald-400 font-bold font-sans tracking-wide flex items-center gap-1">
                          <Check className="w-3 h-3 stroke-[3]" /> Live Promotional Campaign
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* 3. Service selection cards (with images) */}
        <div id="services-selection-section" className="bg-white border border-[#c1c6d6] rounded-3xl p-6 shadow-sm space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-[#181c20]">
              {language === 'EN' ? 'Government & Identity Digital Catalog' : 'सरकारी एवं पहचान डिजिटल सेवा सूची'}
            </h3>
            <p className="text-xs text-[#414754]">
              {language === 'EN' 
                ? 'Select any visual service card below to initiate secure application dispatch.' 
                : 'सुरक्षित आवेदन जमा करने की प्रक्रिया शुरू करने के लिए नीचे किसी भी सेवा कार्ड पर क्लिक करें।'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {services.filter(s => s.isActive !== false).map((serv) => {
              const servName = language === 'EN' ? serv.nameEN : serv.nameHI;
              const bNameSub = language === 'EN' ? serv.nameHI : serv.nameEN;
              const servTime = language === 'EN' ? serv.processingTimeEN : serv.processingTimeHI;
              const servCat = language === 'EN' ? serv.categoryEN : serv.categoryHI;
              const bgUrl = serv.imageUrl || getFallbackServiceImage(serv.id);

              return (
                <div 
                  key={serv.id}
                  onClick={() => handleOpenApply(serv)}
                  className="group relative h-52 rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl hover:scale-101 active:scale-99 transition-all duration-300 border border-slate-200/40"
                >
                  <img 
                    src={bgUrl} 
                    alt={servName}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/25 group-hover:from-black/100 group-hover:via-black/75 group-hover:to-black/35 transition-all duration-300"></div>

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex justify-between items-center z-10">
                    <span className="text-[10px] font-black tracking-widest text-[#f8fafc] bg-white/10 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full uppercase select-none font-bold">
                      {servCat}
                    </span>
                    <div className="p-1.5 bg-white/10 backdrop-blur-md rounded-xl text-white border border-white/20">
                      {renderServiceIcon(serv.icon, "w-4 h-4")}
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 w-full p-4 flex flex-col justify-end text-white z-10 space-y-1.5 select-none font-sans">
                    <div>
                      <h4 className="text-base md:text-lg font-black tracking-tight text-white leading-tight drop-shadow-lg group-hover:text-amber-300 transition-colors">
                        {servName}
                      </h4>
                      <p className="text-xs font-semibold text-slate-300 leading-normal line-clamp-1 opacity-90">
                        {bNameSub}
                      </p>
                    </div>

                    <div className="w-full h-[1px] bg-white/15"></div>

                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span className="flex items-center gap-1 bg-slate-800/65 backdrop-blur-xs px-2 py-1 rounded-md border border-white/5">
                        🕒 {servTime}
                      </span>
                      <span className="text-xs font-black text-amber-300 flex items-center gap-1 hover:text-white transition-colors cursor-pointer">
                        {language === 'EN' ? 'Apply Details' : 'विवरण भेजें'} &rarr;
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. My recent bookings */}
        <div id="citizen-recent-bookings" className="bg-white border border-[#c1c6d6] rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#f1f4fa]">
            <div>
              <h3 className="text-lg font-bold text-[#181c20]">
                {language === 'EN' ? 'My Recent Bookings' : 'मेरे हालिया बुकिंग्स व आवेदन स्थिति'}
              </h3>
              <p className="text-xs text-[#414754]">
                {language === 'EN' ? 'Realtime progress trackers for your registered digital requests' : 'आपके पंजीकृत डिजिटल अनुरोधों के लिए रीयल-टाइम प्रगति ट्रैकर्स'}
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-1.5 select-none">
              {['All', 'Pending', 'In Progress', 'Completed', 'Cancelled'].map((statusOption) => {
                let label = statusOption === 'All' ? dict.all : statusOption;
                if (statusOption === 'Pending') label = dict.pending;
                if (statusOption === 'In Progress') label = dict.inProgress;
                if (statusOption === 'Completed') label = dict.completed;
                if (statusOption === 'Cancelled') label = dict.cancelled;

                const catCount = applications.filter(app => {
                  if (app.applicantPhone !== userPhone) return false;
                  return statusOption === 'All' || app.status === statusOption;
                }).length;

                const isSelected = selectedStatusFilter === statusOption;

                return (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() => setSelectedStatusFilter(statusOption)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#005bbf] text-white shadow-xs font-extrabold'
                        : 'bg-slate-50 border border-slate-200 text-[#414754] hover:bg-slate-100'
                    }`}
                  >
                    <span>{label}</span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-[#414754]'
                    }`}>
                      {catCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-3xs">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-[#f7f9ff] text-[#414754] border-b border-[#c1c6d6] text-xs font-bold uppercase select-none">
                  <th className="p-3 w-32">{dict.registrationNo}</th>
                  <th className="p-3">{dict.service}</th>
                  <th className="p-3 w-36">Applicant Name</th>
                  <th className="p-3 w-28">{dict.date}</th>
                  <th className="p-3 w-28">{dict.status}</th>
                  <th className="p-3 text-right w-24">{dict.actions}</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-slate-100">
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-xs font-bold text-slate-400 select-none">
                      <SlidersHorizontal className="w-8 h-8 mx-auto stroke-slate-300 mb-2" />
                      {dict.emptySearch}
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((app) => {
                    const appService = language === 'EN' ? app.serviceNameEN : app.serviceNameHI;
                    return (
                      <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#005bbf]">{app.id}</td>
                        <td className="p-3 font-semibold text-[#181c20]">{appService}</td>
                        <td className="p-3 font-medium text-slate-700">{app.applicantName}</td>
                        <td className="p-3 font-mono text-slate-500">{app.submissionDate}</td>
                        <td className="p-3">{getStatusBadge(app.status)}</td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-1.5 font-bold">
                            <button 
                              onClick={() => setSelectedApplication(app)}
                              className="p-1.5 text-slate-500 hover:text-[#005bbf] hover:bg-slate-100 rounded transition cursor-pointer"
                              title={dict.viewDetails}
                            >
                              <Info className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setReceiptToShow(app)}
                              className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded transition cursor-pointer"
                              title={language === 'EN' ? 'Print / Save Receipt' : 'रसीद प्रिंट / सहेजें'}
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5. Contact/Help button */}
        <div id="citizen-contact-center" className="bg-gradient-to-r from-slate-100 to-slate-50 border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 select-none">
          <div className="text-left">
            <h4 className="font-bold text-[#181c20] text-sm md:text-base flex items-center gap-2">
              <Phone className="text-[#005bbf] w-5 h-5 shrink-0" />
              {language === 'EN' ? 'CSC Sayema Digital Center Helpline' : 'CSC सयमा डिजिटल सेंटर हेल्पलाइन'}
            </h4>
            <p className="text-xs text-[#414754] mt-1 leading-relaxed max-w-xl">
              {language === 'EN' 
                ? 'Facing challenges with documentation or forms? Directly reach out to our primary operator Sarfaraz for instant redressal.' 
                : 'दस्तावेजों या फॉर्म के साथ समस्याओं का सामना कर रहे हैं? त्वरित समाधान के लिए सीधे हमारे मुख्य ऑपरेटर सरफराज से संपर्क करें।'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <a 
              href="tel:+919304523995"
              className="w-full sm:w-auto px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-3xs active:scale-95"
            >
              <Phone className="w-4 h-4" />
              <span>{language === 'EN' ? 'Call Center desk' : 'कॉल सेंटर डेस्क'}</span>
            </a>
            <a 
              href="https://wa.me/919304523995"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-3xs active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="dashboard-app" className="min-h-screen bg-[#f7f9ff] text-[#181c20] font-sans flex flex-col pt-16">
      
      {/* Top Application Bar */}
      <header className="flex items-center justify-between px-6 h-16 w-full fixed top-0 left-0 z-50 bg-white border-b border-[#c1c6d6] shadow-sm select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 cursor-pointer transition active:scale-95" onClick={() => setCurrentView('dashboard')}>
            <Building2 className="text-[#005bbf] w-6 h-6 shrink-0" />
            <div>
              <h1 className="font-bold text-base md:text-lg text-[#005bbf] leading-tight">
                {dict.appName}
              </h1>
              <p className="text-[10px] md:text-xs text-[#414754]/80 font-medium hidden sm:block">
                {dict.tagline}
              </p>
            </div>
          </div>

          <div className="h-6 w-px bg-[#c1c6d6] hidden md:block"></div>

          {/* Navigation Links inside Header */}
          <nav className="flex items-center gap-1.5 text-xs font-extrabold uppercase">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer select-none ${
                currentView === 'dashboard'
                  ? 'bg-blue-50 text-[#005bbf]'
                  : 'text-[#414754] hover:bg-[#ebeef4]'
              }`}
            >
              {language === 'EN' ? 'Home' : 'होम'}
            </button>
            <button
              id="view-about-us-nav"
              onClick={() => setCurrentView('about')}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer select-none flex items-center gap-1 ${
                currentView === 'about'
                  ? 'bg-blue-50 text-[#005bbf]'
                  : 'text-[#414754] hover:bg-[#ebeef4]'
              }`}
            >
              <span>{language === 'EN' ? 'About Us' : 'हमारे बारे में'}</span>
            </button>
          </nav>
        </div>
        
        <div id="header-user-actions" className="flex items-center gap-2 md:gap-4">
          {/* Identity Info Panel */}
          <div className="hidden sm:flex flex-col items-end text-xs font-medium">
            <span className="text-[#181c20] font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              {userRole === 'admin' ? dict.vle : dict.citizen}
            </span>
            <span className="text-[#414754] text-[11px] font-mono">+91 {userPhone}</span>
          </div>

          <div className="h-6 w-px bg-[#c1c6d6] hidden sm:block"></div>

          {/* Language Switch */}
          <button 
            onClick={() => setLanguage(language === 'EN' ? 'HI' : 'EN')}
            className="text-xs hover:bg-[#ebeef4] px-2.5 py-1.5 rounded-lg border border-[#c1c6d6] text-[#414754] font-bold cursor-pointer transition-all active:scale-95"
          >
            {language === 'EN' ? 'HI' : 'EN'}
          </button>

          {/* Logout Trigger */}
          <button 
            onClick={onLogout}
            title={language === 'EN' ? 'Logout / साइन आउट' : 'साइन आउट / Logout'}
            className="flex items-center gap-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-750 px-3 py-1.5 rounded-lg border border-red-200 transition-all active:scale-95 cursor-pointer font-bold shrink-0 shadow-3xs"
          >
            <LogOut className="w-4 h-4 font-black" />
            <span>{language === 'EN' ? 'Logout / साइन आउट' : 'साइन आउट / Logout'}</span>
          </button>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        {currentView === 'about' ? renderAboutUsView() : (
          userRole === 'user' ? renderCitizenView() : (
            <>
            {/* Dashboard Bilingual Welcome Banner */}
            <div className="bg-gradient-to-r from-[#005bbf] to-[#1a73e8] rounded-2xl p-6 md:p-8 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="z-10 relative">
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider select-none">
              {language === 'EN' ? 'Interactive Service Gateway' : 'इंटरएक्टिव सेवा गेटवे'}
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold mt-3 tracking-tight animate-fade-in">
              {language === 'EN' 
                ? `Namaste, ${currentAdminProfile?.name || 'Admin'} (${currentAdminProfile?.role || 'Admin'})` 
                : `नमस्ते, ${currentAdminProfile?.name || 'एडमिन'} (${(currentAdminProfile?.role === 'Super Admin' ? 'सुपर एडमिन' : currentAdminProfile?.role === 'Manager' ? 'प्रबंधक' : currentAdminProfile?.role === 'Operator' ? 'ऑपरेटर' : 'सहायक')})`}
            </h2>
            <p className="text-sm text-blue-50 mt-2 max-w-xl leading-relaxed">
              {language === 'EN' 
                ? `Overview portal for ${currentAdminProfile?.name || 'Admin'}. Manage service documents, track applications, and update citizen statuses instantly.` 
                : `पोर्टल ${currentAdminProfile?.name || 'एडमिन'} के लिए। सेवा दस्तावेजों को प्रबंधित करें, आवेदनों को ट्रैक करें और नागरिकों की स्थिति को तुरंत अपडेट करें।`}
            </p>
          </div>
        </div>

        {/* Info Notification Advisory Carousel (Bilingual Notice banner) */}
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl text-[#181c20] shadow-2xs flex items-start gap-3">
          <AlertTriangle className="text-amber-600 w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs md:text-sm">
            <p className="font-bold text-amber-900">
              {language === 'EN' ? 'User Safety Directive / सुरक्षा निर्देश' : 'सुरक्षा निर्देश / User Safety Directive'}
            </p>
            <p className="text-amber-800 mt-1">
              {dict.citizenNotice}
            </p>
          </div>
        </div>

        {/* Dashboard Two Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* LEFT: Core Service catalog (Only shown/prioritized for citizens) */}
          <div className={`lg:col-span-2 space-y-6 ${userRole === 'admin' ? 'order-last lg:order-first' : ''}`}>
            
            {/* Live Banner & Offers Carousel */}
            {offers.filter(o => o.isActive).length > 0 && (
              <div id="offers-bulletin-shelf" className="bg-gradient-to-br from-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-lg space-y-4 border border-indigo-500/30 overflow-hidden relative select-none animate-fade-in">
                {/* Decorative background gradients */}
                <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-indigo-500/10 blur-xl"></div>
                <div className="absolute -left-16 -bottom-16 w-48 h-48 rounded-full bg-emerald-500/10 blur-xl"></div>

                <div className="flex items-center justify-between z-10 relative">
                  <div className="flex items-center gap-2">
                    <Sparkles className="text-yellow-300 w-5 h-5 animate-pulse shrink-0" />
                    <h3 className="font-extrabold text-xs md:text-sm text-white tracking-tight uppercase">
                      {language === 'EN' ? 'Exclusive Offers & Government Announcements' : 'विशेष ऑफर और सरकार की घोषणाएं'}
                    </h3>
                  </div>
                  <span className="text-[9px] font-black tracking-widest text-[#f8fafc] bg-indigo-500/35 border border-indigo-400/40 px-2.5 py-1 rounded-full uppercase">
                    {offers.filter(o => o.isActive).length} {language === 'EN' ? 'LIVE' : 'सक्रिय'}
                  </span>
                </div>

                {/* Grid Lists for Active Offers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 z-10 relative">
                  {offers.filter(o => o.isActive).map(offer => {
                    const title = language === 'EN' ? offer.titleEN : offer.titleHI;
                    const desc = language === 'EN' ? offer.descriptionEN : offer.descriptionHI;
                    return (
                      <div 
                        key={offer.id} 
                        className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-300 flex flex-col h-full hover:border-indigo-400/30"
                      >
                        {offer.bannerUrl && (
                          <div className="h-28 w-full relative">
                            <img 
                              src={offer.bannerUrl} 
                              alt={title} 
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>
                          </div>
                        )}
                        <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                          <div>
                            <h4 className="font-extrabold text-xs text-yellow-300 line-clamp-2 leading-snug">
                              {title}
                            </h4>
                            <p className="text-[11px] text-slate-300 font-medium leading-relaxed mt-1.5 line-clamp-3">
                              {desc}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400">
                            <span className="flex items-center gap-1.5 bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-400/20">
                              📅 Limit: {offer.endDate}
                            </span>
                            <span className="text-emerald-400 font-bold font-sans">✓ Active</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Citizen Services Shelf (Visible to both citizens and operator testing) */}
            <div id="services-grid" className="bg-white border border-[#c1c6d6] rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex justify-between items-center pb-3 border-b border-[#f1f4fa]">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#181c20]">
                      {language === 'EN' ? 'Government & Identity Digital Catalog' : 'सरकारी एवं पहचान डिजिटल सेवा सूची'}
                    </h3>
                    <p className="text-xs text-[#414754]">
                      {language === 'EN' 
                        ? 'Select any visual service card below to initiate secure application dispatch.' 
                        : 'सुरक्षित आवेदन जमा करने की प्रक्रिया शुरू करने के लिए नीचे किसी भी सेवा कार्ड पर क्लिक करें।'}
                    </p>
                  </div>
                  <span className="text-xs px-3 py-1 bg-[#005bbf]/10 text-[#005bbf] font-extrabold rounded-full">
                    {services.filter(s => userRole === 'admin' || s.isActive !== false).length} {language === 'EN' ? 'Active Services' : 'सक्रिय सेवाएं'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {services.filter(s => userRole === 'admin' || s.isActive !== false).map((serv) => {
                    const servName = language === 'EN' ? serv.nameEN : serv.nameHI;
                    const bNameSub = language === 'EN' ? serv.nameHI : serv.nameEN;
                    const servTime = language === 'EN' ? serv.processingTimeEN : serv.processingTimeHI;
                    const servCat = language === 'EN' ? serv.categoryEN : serv.categoryHI;
                    const bgUrl = serv.imageUrl || getFallbackServiceImage(serv.id);

                    return (
                      <div 
                        key={serv.id}
                        onClick={() => handleOpenApply(serv)}
                        className={`group relative h-52 rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl hover:scale-101 active:scale-99 transition-all duration-300 border ${
                          serv.isActive === false 
                            ? 'border-rose-400 opacity-80 bg-rose-50/10' 
                            : 'border-slate-200/40'
                        }`}
                      >
                        {/* Background Image with referrerPolicy */}
                        <img 
                          src={bgUrl} 
                          alt={servName}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        
                        {/* Gradient Dark Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/25 group-hover:from-black/100 group-hover:via-black/75 group-hover:to-black/35 transition-all duration-300"></div>

                        {/* Inactive Banner */}
                        {serv.isActive === false && (
                          <div className="absolute top-12 left-3.5 z-10">
                            <span className="text-[9px] font-black tracking-wider text-rose-100 bg-rose-600 border border-rose-400 px-2 py-0.5 rounded shadow-sm uppercase">
                              ⚠️ {language === 'EN' ? 'Inactive (Desk Only)' : 'निष्क्रिय (डेस्क केवल)'}
                            </span>
                          </div>
                        )}

                        {/* Category & Icon Floating Badges */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex justify-between items-center z-10">
                          <span className="text-[10px] font-black tracking-widest text-[#f8fafc] bg-white/10 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full uppercase select-none">
                            {servCat}
                          </span>
                          <div className="p-1.5 bg-white/10 backdrop-blur-md rounded-xl text-white border border-white/20">
                            {renderServiceIcon(serv.icon, "w-4 h-4")}
                          </div>
                        </div>

                        {/* Title & Metadata Overlay content at the bottom */}
                        <div className="absolute bottom-0 left-0 w-full p-4 flex flex-col justify-end text-white z-10 space-y-1.5 select-none font-sans">
                          <div>
                            {/* Service Name (Bilingual bold display) */}
                            <h4 className="text-base md:text-lg font-black tracking-tight text-white leading-tight drop-shadow-lg group-hover:text-amber-300 transition-colors">
                              {servName}
                            </h4>
                            {/* Secondary Bilingual subtitle */}
                            <p className="text-xs font-semibold text-slate-300 leading-normal line-clamp-1 opacity-90">
                              {bNameSub}
                            </p>
                          </div>

                          {/* Divider */}
                          <div className="w-full h-[1px] bg-white/15"></div>

                          {/* Footer parameters inside the Card */}
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                            <span className="flex items-center gap-1 bg-slate-800/65 backdrop-blur-xs px-2 py-1 rounded-md border border-white/5">
                              🕒 {servTime}
                            </span>
                            <span className="text-xs font-black text-amber-300 flex items-center gap-1 hover:text-white transition-colors">
                              {language === 'EN' ? 'Apply Details' : 'विवरण भेजें'} &rarr;
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            {/* VLE Dedicated Dashboard Control Panel Section */}
            {userRole === 'admin' && (
              <div id="admin-control-panel-dashboard" className="bg-white border-2 border-indigo-600 rounded-3xl p-6 shadow-md relative overflow-hidden animate-fade-in space-y-4">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600"></div>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#f1f4fa]">
                  <div>
                    <h3 className="text-base md:text-lg font-extrabold text-[#181c20] flex items-center gap-2">
                      <Sliders className="text-indigo-600 w-5 h-5 animate-pulse" />
                      {language === 'EN' ? 'VLE Live Application Control Panel' : 'VLE लाइव आवेदन नियंत्रण कक्ष'}
                    </h3>
                    <p className="text-xs text-[#414754]">
                      {language === 'EN' 
                        ? 'Quickly select and update status, remarks, or reference numbers for any citizen request.' 
                        : 'किसी भी नागरिक अनुरोध के लिए स्थिति, टिप्पणी या संदर्भ संख्या तुरंत चुनें और अपडेट करें।'}
                    </p>
                  </div>
                  <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-bold select-none uppercase tracking-wider">
                    {language === 'EN' ? 'Dashboard Control' : 'डैशबोर्ड नियंत्रण'}
                  </span>
                </div>

                <form onSubmit={handlePanelSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Dropdown for selecting application */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {language === 'EN' ? 'Select Active Application *' : 'सक्रिय आवेदन का चयन करें *'}
                    </label>
                    <select
                      value={panelAppId}
                      onChange={(e) => setPanelAppId(e.target.value)}
                      className="w-full p-3 bg-[#f7f9ff] border-2 border-[#c1c6d6] focus:border-indigo-600 rounded-xl text-xs font-bold text-[#181c20] outline-none transition-all cursor-pointer"
                    >
                      <option value="" disabled>
                        -- {language === 'EN' ? 'Choose an application to update' : 'अपडेट करने के लिए एक आवेदन चुनें'} --
                      </option>
                      {applications.map((app) => (
                        <option key={app.id} value={app.id}>
                          {app.id} - {app.applicantName} ({language === 'EN' ? app.serviceNameEN : app.serviceNameHI}) [{app.status}]
                        </option>
                      ))}
                    </select>
                  </div>

                  {panelAppId ? (
                    <>
                      {/* Status Dropdown / Buttons */}
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {language === 'EN' ? 'Select New Status *' : 'नई स्थिति का चयन करें *'}
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(['Pending', 'In Progress', 'Completed', 'Cancelled'] as ServiceStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setPanelStatus(st)}
                              className={`py-2 px-2 text-center rounded-xl text-xs font-bold border-2 transition-all cursor-pointer select-none ${
                                panelStatus === st 
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-extrabold shadow-3xsScale'
                                  : 'border-slate-200 text-slate-500 bg-slate-50 hover:bg-slate-100'
                              }`}
                            >
                              {st === 'Pending' ? (language === 'EN' ? '⌛ Pending' : '⌛ लंबित (Pending)') :
                               st === 'In Progress' ? (language === 'EN' ? '⚙️ In Progress' : '⚙️ प्रगति पर (In Progress)') :
                               st === 'Completed' ? (language === 'EN' ? '✅ Completed' : '✅ पूर्ण (Completed)') :
                               (language === 'EN' ? '❌ Cancelled' : '❌ निरस्त (Cancelled)')}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Reference/Receipt Dispatch Token (Active when status is Completed) */}
                      <div className="md:col-span-2">
                        <div className="p-3.5 bg-indigo-50/40 rounded-xl border border-indigo-100/80">
                          <label className="block text-xs font-bold text-indigo-950 mb-1.5 flex items-center gap-1.5 select-none">
                            <span className="p-1 bg-indigo-100 rounded-md text-indigo-700">📌</span>
                            {language === 'EN' 
                              ? 'Reference / Dispatch Receipt Number (Required for Completed status)' 
                              : 'संदर्भ / प्रेषण रसीद संख्या (पूर्ण स्थिति के लिए आवश्यक)'}
                          </label>
                          <input 
                            type="text"
                            required={panelStatus === 'Completed'}
                            placeholder={language === 'EN' ? "e.g. TXN-123456789-A" : "उदा. TXN-123456789-A"}
                            value={panelRefNo}
                            onChange={(e) => setPanelRefNo(e.target.value)}
                            className="w-full p-2.5 bg-white border border-[#c1c6d6] focus:border-indigo-600 rounded-xl text-xs font-mono font-bold tracking-wider outline-none transition-all placeholder:text-[#c1c6d6]/80 text-[#181c20]"
                          />
                        </div>
                      </div>

                      {/* English Remarks */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {language === 'EN' ? 'Internal/Public Remarks (English)' : 'आंतरिक/सार्वजनिक टिप्पणी (अंग्रेज़ी)'}
                        </label>
                        <textarea 
                          rows={3}
                          value={panelRemarksEN}
                          onChange={(e) => setPanelRemarksEN(e.target.value)}
                          placeholder={language === 'EN' ? "Explain the current state or reason for decision" : "वर्तमान स्थिति या निर्णय का कारण बताएं"}
                          className="w-full p-3 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl text-xs font-semibold outline-none focus:bg-white focus:border-indigo-600 transition-all text-[#181c20]"
                        />
                      </div>

                      {/* Hindi Remarks */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {language === 'EN' ? 'Internal/Public Remarks (Hindi)' : 'आंतरिक/सार्वजनिक टिप्पणी (हिंदी)'}
                        </label>
                        <textarea 
                          rows={3}
                          value={panelRemarksHI}
                          onChange={(e) => setPanelRemarksHI(e.target.value)}
                          placeholder={language === 'EN' ? "Explain state in Hindi" : "वर्तमान स्थिति या निर्णय का कारण हिंदी में लिखें"}
                          className="w-full p-3 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl text-xs font-semibold outline-none focus:bg-white focus:border-indigo-600 transition-all text-[#181c20]"
                        />
                      </div>

                      {/* Save Action button */}
                      <div className="md:col-span-2 pt-2 flex justify-end">
                        <button
                          type="submit"
                          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md active:scale-98 transition-all select-none"
                        >
                          <span>{language === 'EN' ? '💾 Apply Control Panel Update' : '💾 नियंत्रण कक्ष अपडेट लागू करें'}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="md:col-span-2 p-5 bg-slate-50 border border-dashed border-[#c1c6d6] rounded-2xl text-center select-none">
                      <p className="text-xs font-extrabold text-[#414754] leading-relaxed">
                        {language === 'EN' 
                          ? '👉 Please choose an application from the dropdown selector above (or click on the sliders button in the table below) to inspect or modify its parameters live.' 
                          : '👉 इसके पैरामीटर्स को लाइव देखने या बदलने के लिए कृपया ऊपर ड्रॉपडाउन चयनकर्ता से एक आवेदन चुनें (या नीचे दी गई तालिका में स्लाइडर बटन पर क्लिक करें)।'}
                      </p>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* VLE Dedicated Services & Offers Management Panel */}
            {userRole === 'admin' && (
              <div id="admin-services-offers-manager" className="bg-white border-2 border-indigo-600 rounded-3xl p-6 shadow-md relative overflow-hidden animate-fade-in space-y-6">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600"></div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#f1f4fa]">
                  <div>
                    <h3 className="text-base md:text-xl font-extrabold text-[#181c20] flex items-center gap-2">
                      <Sliders className="text-indigo-600 w-5 h-5" />
                      {language === 'EN' ? 'Manage Services & Offers' : 'सेवाएं और ऑफर प्रबंधित करें'}
                    </h3>
                    <p className="text-xs text-[#414754]">
                      {language === 'EN'
                        ? 'Sarfaraz Admin Suite: Add, edit, or delete catalog services and promotional banners live.'
                        : 'सरफराज एडमिन सूट: कैटलॉग सेवाओं और प्रचार बैनर को लाइव जोड़ें, संपादित करें या हटाएं।'}
                    </p>
                  </div>
                  
                  {/* Admin Tab Selectors */}
                  <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setAdminTab('services')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        adminTab === 'services'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-[#414754] hover:text-[#181c20]'
                      }`}
                    >
                      📁 {language === 'EN' ? 'Services' : 'सेवाएं'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('offers')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        adminTab === 'offers'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-[#414754] hover:text-[#181c20]'
                      }`}
                    >
                      🎁 {language === 'EN' ? 'Promos' : 'ऑफर'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('automation')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        adminTab === 'automation'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-[#414754] hover:text-[#181c20]'
                      }`}
                    >
                      🔌 {language === 'EN' ? 'Bot' : 'बोट'}
                    </button>
                    {currentAdminProfile?.role === 'Super Admin' && (
                      <button
                        type="button"
                        onClick={() => setAdminTab('admins')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          adminTab === 'admins'
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'text-[#414754] hover:text-[#181c20]'
                        }`}
                      >
                        👥 {language === 'EN' ? 'Admins & Logs' : 'एडमिन और लॉग्स'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setAdminTab('customers')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        adminTab === 'customers'
                          ? 'bg-[#be123c] text-white shadow-xs'
                          : 'text-rose-600 hover:text-rose-800'
                      }`}
                    >
                      🛡️ {language === 'EN' ? 'Customer G-Sheet (Sarfaraz Admin)' : 'कस्टमर मास्टर जी-शीट'}
                    </button>
                  </div>
                </div>

                {/* FORM AREA */}
                <div id="manage-service-offer-panel-form" className="bg-[#f7f9ff] border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                    <h4 className="text-xs font-black uppercase text-indigo-700 tracking-wider">
                      {adminTab === 'services' ? (
                        servId ? `✏️ Edit Service: ${servId}` : '➕ Add Global Service'
                      ) : adminTab === 'offers' ? (
                        offId ? `✏️ Edit Offer: ${offId}` : '➕ Add New Promo Scheme'
                      ) : adminTab === 'admins' ? (
                        language === 'EN' ? '👥 Admin Access Controls & Audit Logs' : '👥 एडमिन एक्सेस कंट्रोल्स और ऑडिट लॉग्स'
                      ) : (
                        '🔌 AppSheet Automation Bot & WATI WhatsApp Broadcast'
                      )}
                    </h4>
                    {((adminTab === 'services' && servId) || (adminTab === 'offers' && offId)) && (
                      <button
                        type="button"
                        onClick={adminTab === 'services' ? resetServiceForm : resetOfferForm}
                        className="text-[10px] bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-2.5 py-1 rounded"
                      >
                        {language === 'EN' ? 'Cancel Edit' : 'संपादित करना रद्द करें'}
                      </button>
                    )}
                  </div>

                  {adminTab === 'services' && (
                    <form onSubmit={handleAddNewService} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name EN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Service Title (English) *
                        </label>
                        <input
                          type="text"
                          required
                          value={servNameEN}
                          onChange={(e) => setServNameEN(e.target.value)}
                          placeholder="e.g. Smart Ration Card Application"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Name HI */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          सेवा का नाम (Hindi) *
                        </label>
                        <input
                          type="text"
                          required
                          value={servNameHI}
                          onChange={(e) => setServNameHI(e.target.value)}
                          placeholder="उदाहरण: स्मार्ट राशन कार्ड आवेदन"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Description EN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Description (English)
                        </label>
                        <textarea
                          rows={2}
                          value={servDescEN}
                          onChange={(e) => setServDescEN(e.target.value)}
                          placeholder="Detail briefing of service timeline or credentials..."
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Description HI */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          विवरण (Hindi)
                        </label>
                        <textarea
                          rows={2}
                          value={servDescHI}
                          onChange={(e) => setServDescHI(e.target.value)}
                          placeholder="सेवा की समय सीमा या प्रमाण पत्रों की विस्तृत जानकारी..."
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Category EN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Category (English) *
                        </label>
                        <select
                          value={servCatEN}
                          onChange={(e) => {
                            setServCatEN(e.target.value);
                            // Auto map Hindi Category
                            const map: Record<string, string> = {
                              'Identity Services': 'पहचान सेवाएं',
                              'Tax & Identity': 'कर और पहचान',
                              'Revenue Services': 'राजस्व सेवाएं',
                              'Public Utility': 'सार्वजनिक उपयोगिता',
                              'Food & Civil Supplies': 'खाद्य और नागरिक आपूर्ति',
                              'Healthcare': 'स्वास्थ्य योजना',
                              'Travel Services': 'यात्रा सेवाएं'
                            };
                            if (map[e.target.value]) setServCatHI(map[e.target.value]);
                          }}
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        >
                          <option value="Identity Services">Identity Services</option>
                          <option value="Tax & Identity">Tax & Identity</option>
                          <option value="Revenue Services">Revenue Services</option>
                          <option value="Public Utility">Public Utility</option>
                          <option value="Food & Civil Supplies">Food & Civil Supplies</option>
                          <option value="Healthcare">Healthcare</option>
                          <option value="Travel Services">Travel Services</option>
                        </select>
                      </div>

                      {/* Category HI */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          श्रेणी (Hindi) *
                        </label>
                        <input
                          type="text"
                          required
                          value={servCatHI}
                          onChange={(e) => setServCatHI(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Price / Charges */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Service Charges / Price (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={servPrice}
                          onChange={(e) => setServPrice(Number(e.target.value))}
                          placeholder="0 for FREE / Govt. only"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Icon selection */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Visual Icon *
                        </label>
                        <select
                          value={servIcon}
                          onChange={(e) => setServIcon(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        >
                          <option value="fingerprint">Fingerprint (Aadhaar)</option>
                          <option value="credit_card">Credit Card (PAN)</option>
                          <option value="description">Description (Certificates)</option>
                          <option value="electric_bolt">Electric Bolt (Utility Bills)</option>
                          <option value="shopping_bag">Shopping Bag (Ration)</option>
                          <option value="medical_services">Medical Services (Ayushman)</option>
                          <option value="train">Train Booking</option>
                          <option value="ticket">Ticket General</option>
                          <option value="globe">Globe (Passport)</option>
                        </select>
                      </div>

                      {/* Processing Time EN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Processing Timeline (English) *
                        </label>
                        <input
                          type="text"
                          required
                          value={servProcEN}
                          onChange={(e) => setServProcEN(e.target.value)}
                          placeholder="e.g. 3-5 Working Days"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Processing Time HI */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          प्रसंस्करण समय सीमा (Hindi) *
                        </label>
                        <input
                          type="text"
                          required
                          value={servProcHI}
                          onChange={(e) => setServProcHI(e.target.value)}
                          placeholder="e.g. 3-5 कार्य दिवस"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Image Source Input */}
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                          <span>Custom Service Card Unsplash Image URL</span>
                          <span className="text-[10px] text-slate-400 italic">Leave empty for auto fallback</span>
                        </label>
                        <input
                          type="url"
                          value={servImgUrl}
                          onChange={(e) => setServImgUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono text-[#181c20] outline-none focus:border-indigo-600"
                        />
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {[
                            { name: '🚂 Railway', url: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&q=80&w=600' },
                            { name: '🛂 Passport Booklet', url: 'https://images.unsplash.com/photo-1569098696627-3d89555e2e30?auto=format&fit=crop&q=80&w=600' },
                            { name: '💳 Identity Cards Desk', url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=600' },
                            { name: '🌾 Agriculture Services', url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=600' }
                          ].map((pref) => (
                            <button
                              key={pref.name}
                              type="button"
                              onClick={() => setServImgUrl(pref.url)}
                              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-[9px] font-bold text-slate-700 transition"
                            >
                              {pref.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Requirements EN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Requirements (English, comma-separated)
                        </label>
                        <input
                          type="text"
                          value={servReqsEN}
                          onChange={(e) => setServReqsEN(e.target.value)}
                          placeholder="Proof of Identity, Proof of Address"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Requirements HI */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          आवश्यकताएं (Hindi, अल्पविराम से अलग करें)
                        </label>
                        <input
                          type="text"
                          value={servReqsHI}
                          onChange={(e) => setServReqsHI(e.target.value)}
                          placeholder="पहचान का प्रमाण, पता का प्रमाण"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Slide toggle state active */}
                      <div className="md:col-span-2 flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
                        <input
                          id="servIsActiveToggle"
                          type="checkbox"
                          checked={servIsActive}
                          onChange={(e) => setServIsActive(e.target.checked)}
                          className="w-4.5 h-4.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <label htmlFor="servIsActiveToggle" className="text-xs font-extrabold text-[#181c20] cursor-pointer select-none">
                          {language === 'EN'
                            ? 'Toggle Active (Check to make visible in Customer List, uncheck to hide)'
                            : 'सक्रिय चालू करें (ग्राहकों को दिखाने के लिए टिक करें, छिपाने के लिए अनटिक करें)'}
                        </label>
                      </div>

                      {/* Submit service button */}
                      <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={resetServiceForm}
                          className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-200 hover:bg-slate-300 rounded-xl transition cursor-pointer"
                        >
                          🗑️ {language === 'EN' ? 'Clear Form' : 'फॉर्म साफ़ करें'}
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition shadow-xs hover:shadow-md cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>
                            {servId
                              ? (language === 'EN' ? '💾 Apply Service Changes' : '💾 सेवा परिवर्तन लागू करें')
                              : (language === 'EN' ? '➕ Register New Service' : '➕ नई सेवा पंजीकृत करें')}
                          </span>
                        </button>
                      </div>
                    </form>
                  )}

                  {adminTab === 'offers' && (
                    <form onSubmit={handleAddNewOffer} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Offer Title EN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Offer Title (English) *
                        </label>
                        <input
                          type="text"
                          required
                          value={offTitleEN}
                          onChange={(e) => setOffTitleEN(e.target.value)}
                          placeholder="e.g. Monsoon Special Aadhaar Correction Allotment"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Offer Title HI */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          ऑफर शीर्षक (Hindi) *
                        </label>
                        <input
                          type="text"
                          required
                          value={offTitleHI}
                          onChange={(e) => setOffTitleHI(e.target.value)}
                          placeholder="उदाहरण: मानसून विशेष आधार सुधार अवसर"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Offer Description EN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Description Banner text (English)
                        </label>
                        <textarea
                          rows={2}
                          value={offDescEN}
                          onChange={(e) => setOffDescEN(e.target.value)}
                          placeholder="Monsoon support is live. Change your phone with zero delay from dynamic desk."
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Offer Description HI */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          विवरण बैनर टेक्स्ट (Hindi)
                        </label>
                        <textarea
                          rows={2}
                          value={offDescHI}
                          onChange={(e) => setOffDescHI(e.target.value)}
                          placeholder="मानसून हेल्पडेस्क लाइव है। अपने फ़ोन नंबर में बिना किसी देरी के त्वरित सुधार करवाएं..."
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Offer Image URL */}
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                          <span>Offer Banner Image Unsplash URL</span>
                          <span className="text-[10px] text-slate-400 italic">Optional but highly recommended</span>
                        </label>
                        <input
                          type="url"
                          value={offBannerUrl}
                          onChange={(e) => setOffBannerUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono text-[#181c20] outline-none focus:border-indigo-600"
                        />
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {[
                            { name: '🔥 Mega Festival', url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=600' },
                            { name: '⚡ Tatkal Booking', url: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&q=80&w=600' },
                            { name: '✈️ High speed Travel', url: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=600' },
                            { name: '📜 Public Document desk', url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=600' }
                          ].map((pref) => (
                            <button
                              key={pref.name}
                              type="button"
                              onClick={() => setOffBannerUrl(pref.url)}
                              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-[9px] font-bold text-slate-700 transition"
                            >
                              {pref.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Start Date */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Campaign Start Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={offStartDate}
                          onChange={(e) => setOffStartDate(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* End Date */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Campaign Expiry End Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={offEndDate}
                          onChange={(e) => setOffEndDate(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#181c20] outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Toggle active state */}
                      <div className="md:col-span-2 flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
                        <input
                          id="offIsActiveToggle"
                          type="checkbox"
                          checked={offIsActive}
                          onChange={(e) => setOffIsActive(e.target.checked)}
                          className="w-4.5 h-4.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <label htmlFor="offIsActiveToggle" className="text-xs font-extrabold text-[#181c20] cursor-pointer select-none">
                          {language === 'EN'
                            ? 'Toggle Active Status (If uncheck, this offer will instantly disappear for Citizens)'
                            : 'सक्रिय स्थिति चालू करें (यदि खाली छोड़ते हैं, तो यह ऑफर तुरंत ग्राहकों के लिए गायब हो जाएगा)'}
                        </label>
                      </div>

                      {/* Action buttons */}
                      <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={resetOfferForm}
                          className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-200 hover:bg-slate-300 rounded-xl transition cursor-pointer"
                        >
                          🗑️ {language === 'EN' ? 'Clear Form' : 'फॉर्म साफ़ करें'}
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition shadow-xs hover:shadow-md cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>
                            {offId
                              ? (language === 'EN' ? '💾 Apply Offer Changes' : '💾 ऑफर परिवर्तन लागू करें')
                              : (language === 'EN' ? '➕ Release Live Offer' : '➕ लाइव ऑफर जारी करें')}
                          </span>
                        </button>
                      </div>
                    </form>
                  )}

                  {adminTab === 'automation' && (
                    <div className="space-y-6 animate-fade-in text-slate-900 select-none">
                      {/* Connection Management Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* AppSheet Bot control */}
                        <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-3xs flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <span className="inline-flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wide">
                                🤖 AppSheet Automation Bot
                              </span>
                              <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                                isAppSheetActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-205' : 'bg-slate-100 text-slate-500 border border-slate-300'
                              }`}>
                                {isAppSheetActive ? '● STATUS: ACTIVE' : '○ STATUS: DISABLED'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                              Fires push notification rule whenever a row is inserted in <strong>Services</strong> or <strong>Offers</strong> tables with status value equal to <code>"Active"</code>.
                            </p>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 font-mono text-[10px] text-slate-600 mb-4 space-y-1">
                              <div><strong>Table Hook:</strong> Services, Offers</div>
                              <div><strong>Trigger Event:</strong> ADD_ONLY</div>
                              <div><strong>Condition:</strong> [isActive] = TRUE</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsAppSheetActive(!isAppSheetActive)}
                            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isAppSheetActive 
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200' 
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-3xs'
                            }`}
                          >
                            {isAppSheetActive ? '⏸️ Pause AppSheet Bot Trigger' : '▶️ Resume AppSheet Bot Trigger'}
                          </button>
                        </div>

                        {/* WATI WhatsApp gateway control */}
                        <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-3xs flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <span className="inline-flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wide">
                                💬 WATI WhatsApp Gateway
                              </span>
                              <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                                isWatiConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-205' : 'bg-amber-50 text-amber-600 border border-amber-200'
                              }`}>
                                {isWatiConnected ? '● GATEWAY: CONNECTED' : '○ GATEWAY: OFFLINE'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                              Broadcasts instant WhatsApp templates to registered user contact numbers on service launch if connection status is online.
                            </p>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 font-mono text-[10px] text-slate-600 mb-4 space-y-1">
                              <div><strong>Status API:</strong> OK (200)</div>
                              <div><strong>Account Plan:</strong> Sayema Ent. VIP Broadcast</div>
                              <div><strong>Secret:</strong> wati_live_sk_8f7b...99a1</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsWatiConnected(!isWatiConnected)}
                            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isWatiConnected 
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200' 
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-3xs'
                            }`}
                          >
                            {isWatiConnected ? '🔌 Disconnect WATI API Gateway' : '🔌 Connect WATI API Gateway'}
                          </button>
                        </div>
                      </div>

                      {/* Formatting Specification Cards */}
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3.5">
                        <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                          <label className="block text-[11px] font-black uppercase tracking-wider text-indigo-700">
                            📋 Automation Push & Broadcast Formats
                          </label>
                          <span className="text-[10px] bg-slate-100 text-slate-500 rounded px-2 py-0.5 font-bold font-sans">Standard Spec</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Service specification format */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                            <span className="inline-block text-[9px] font-bold tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">
                              New Service Notification Schema
                            </span>
                            <div className="space-y-1 text-xs">
                              <div><strong>Title:</strong> <span className="font-semibold text-emerald-700">नई सेवा उपलब्ध! 🎉</span></div>
                              <div><strong>Body:</strong> <span className="text-slate-700">सयमा एंटरप्राइजेज में अब <code className="bg-slate-200 px-1 py-0.5 font-mono rounded font-bold text-[10px]">{`{Service Name}`}</code> की सुविधा शुरू हो गई है। अभी बुक करें!</span></div>
                            </div>
                          </div>

                          {/* Offer specification format */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                            <span className="inline-block text-[9px] font-bold tracking-wider text-pink-600 bg-pink-50 px-2 py-0.5 rounded uppercase font-sans">
                              New Offer Notification Schema
                            </span>
                            <div className="space-y-1 text-xs">
                              <div><strong>Title:</strong> <span className="font-semibold text-pink-700">खास ऑफर! 🔥</span></div>
                              <div><strong>Body:</strong> <span className="text-slate-700"><code className="bg-slate-200 px-1 py-0.5 font-mono rounded font-bold text-[10px]">{`{Offer Title}`}</code> — आज ही फायदा उठाएं! सयमा एंटरप्राइजेज</span></div>
                            </div>
                          </div>
                        </div>

                        {/* Interactive testing simulator trigger action buttons */}
                        <div className="pt-2">
                          <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-sans">⚡ Interactive Test Actions (Simulate AppSheet Bot Fire)</span>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const mockService = {
                                  nameEN: 'Ayushman Card (PMJAY)',
                                  nameHI: 'आयुष्मान कार्ड (PMJAY)',
                                  isActive: true
                                };
                                triggerNewItemAutomation('service', mockService);
                                alert(language === 'EN' ? 'Simulated AppSheet Trigger fired for mock service "Ayushman Card"!' : 'पंजीकृत सिम्युलेटेड आयुष्मान कार्ड सेवा के लिए बोट ट्रिगर चलाया गया!');
                              }}
                              className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition-all active:scale-98 cursor-pointer shadow-3xs"
                            >
                              🔥 Test Fire: New Service Broadcast
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const mockOffer = {
                                  titleEN: '🇮🇳 50% Cashback on Passport Registration Fee',
                                  titleHI: '🇮🇳 पासपोर्ट पंजीकरण शुल्क पर 50% कैशबैक',
                                  isActive: true
                                };
                                triggerNewItemAutomation('offer', mockOffer);
                                alert(language === 'EN' ? 'Simulated AppSheet Trigger fired for mock offer "50% Passport Cashback"!' : 'पासपोर्ट कैशबैक ऑफर के लिए सिम्युलेटेड बोट ट्रिगर चलाया गया!');
                              }}
                              className="px-3.5 py-2 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 rounded-xl text-xs font-bold transition-all active:scale-98 cursor-pointer shadow-3xs"
                            >
                              🔥 Test Fire: New Offer Broadcast
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(language === 'EN' ? 'Clear all simulation logs?' : 'क्या आप वाकई सभी सिमुलेशन लॉग साफ़ करना चाहते हैं?')) {
                                  setAutomationLogs([]);
                                }
                              }}
                              className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-3xs"
                            >
                              ⟲ Clear History logs
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Automation Trigger Runs History Logs */}
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700">
                            📜 AppSheet & WATI Automated Trigger Log
                          </label>
                          <span className="text-[10px] bg-indigo-50 text-indigo-600 rounded px-2.5 py-0.5 font-bold">
                            {automationLogs.length} Triggered Runs
                          </span>
                        </div>

                        {automationLogs.length === 0 ? (
                          <div className="p-8 text-center text-xs font-bold text-slate-400 border border-dashed rounded-xl bg-slate-50">
                            No trigger events recorded in this session. Create a new service/offer or use test triggers above to watch them live!
                          </div>
                        ) : (
                          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                            {automationLogs.map((log) => (
                              <div key={log.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2.5 relative hover:shadow-3xs transition border-l-4 border-l-indigo-600">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-400 font-bold font-mono text-[10px]">🕒 {log.timestamp}</span>
                                    <span className={`px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wider ${
                                      log.type === 'service' ? 'bg-indigo-100 text-indigo-700' : 'bg-pink-100 text-pink-700'
                                    }`}>
                                      {log.type === 'service' ? 'Service Added' : 'Offer Added'}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-wrap font-sans font-black">
                                    <span className="text-slate-500 text-[10px]">AppSheet Push:</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                                      log.appsheetStatus === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                                    }`}>
                                      {log.appsheetStatus === 'success' ? '✓ SENT TO USERS' : 'SKIPPED'}
                                    </span>
                                    <span className="text-slate-500 text-[10px] ml-1">WATI WhatsApp:</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                                      log.watiStatus === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                    }`}>
                                      {log.watiStatus === 'success' ? '✓ BROADCASTED' : 'OFFLINE'}
                                    </span>
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                                  <div className="space-y-1">
                                    <span className="block font-black text-[#181c20] uppercase text-[9px] tracking-wide text-indigo-750">🤖 AppSheet Notification payload</span>
                                    <pre className="bg-slate-950 text-slate-100 p-2.5 rounded-lg text-[10px] font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap select-text">
                                      {log.appsheetBody}
                                    </pre>
                                  </div>
                                  <div className="space-y-1">
                                    <span className="block font-black text-[#181c20] uppercase text-[9px] tracking-wide text-emerald-750">💬 WATI WhatsApp Broadcast Template Specs</span>
                                    <pre className="bg-slate-950 text-slate-100 p-2.5 rounded-lg text-[10px] font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap select-text">
                                      {log.watiBody}
                                    </pre>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {adminTab === 'admins' && (
                    <div className="space-y-6 animate-fade-in text-slate-900 select-none">
                      {/* Invite New Admin Section */}
                      <div className="bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm space-y-4">
                        <h5 className="text-xs font-black uppercase text-indigo-700 tracking-wider flex items-center gap-1.5 border-b pb-2">
                          👤 Invite New Administrator / नया एडमीन आमंत्रित करें
                        </h5>

                        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Admin Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={adminNameInput}
                              onChange={(e) => setAdminNameInput(e.target.value)}
                              placeholder="e.g. Ramesh Kumar"
                              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-950 outline-none focus:border-indigo-600"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Mobile Number (10 digit) *
                            </label>
                            <input
                              type="text"
                              required
                              value={adminPhoneInput}
                              onChange={(e) => setAdminPhoneInput(e.target.value)}
                              placeholder="e.g. 9876543210"
                              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-950 outline-none focus:border-indigo-600"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Gmail Address *
                            </label>
                            <input
                              type="email"
                              required
                              value={adminEmailInput}
                              onChange={(e) => setAdminEmailInput(e.target.value)}
                              placeholder="e.g. email@gmail.com"
                              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-950 outline-none focus:border-indigo-600"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Assign Sub-Role *
                            </label>
                            <select
                              value={adminRoleInput}
                              onChange={(e) => setAdminRoleInput(e.target.value as AdminRole)}
                              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-950 outline-none focus:border-indigo-600 cursor-pointer"
                            >
                              <option value="Manager">Manager (Bookings + Customers + Offers)</option>
                              <option value="Operator">Operator (Booking Status Update Only)</option>
                              <option value="Support">Support (View-Only Records)</option>
                            </select>
                          </div>

                          <div className="md:col-span-4 flex justify-end">
                            <button
                              type="submit"
                              className="w-full md:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow-xs hover:shadow-md cursor-pointer"
                            >
                              <PlusCircle className="w-4 h-4" />
                              <span>Authorize Admin / एडमिन अधिकृत करें</span>
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Authorized Admins List Table */}
                      <div className="bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm space-y-3">
                        <h5 className="text-xs font-black uppercase text-indigo-700 tracking-wider flex items-center gap-1.5 border-b pb-2">
                          👥 Authorized Administrative Table / अधिकृत प्रशासनिक तालिका
                        </h5>

                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                                <th className="p-3">Admin Name / Gmail</th>
                                <th className="p-3">Phone</th>
                                <th className="p-3">Role</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-medium text-slate-900">
                              {admins.map((adm) => {
                                const isPrimary = adm.phone === '9304523995';
                                return (
                                  <tr key={adm.id} className="hover:bg-slate-50/50">
                                    <td className="p-3">
                                      <div className="font-bold text-slate-900">{adm.name}</div>
                                      <div className="text-[10px] text-slate-500 font-mono font-medium">{adm.email}</div>
                                    </td>
                                    <td className="p-3 font-mono text-slate-700">{adm.phone}</td>
                                    <td className="p-3">
                                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wide inline-block ${
                                        adm.role === 'Super Admin'
                                          ? 'bg-purple-100 text-purple-700 border border-purple-200'
                                          : adm.role === 'Manager'
                                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                                          : adm.role === 'Operator'
                                          ? 'bg-amber-100 text-amber-700 border border-amber-200'
                                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                                      }`}>
                                        {adm.role}
                                      </span>
                                    </td>
                                    <td className="p-3">
                                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        adm.isSuspended
                                          ? 'bg-red-50 text-red-700 border border-red-200'
                                          : 'bg-emerald-50 text-emerald-700 border border-emerald-250'
                                      }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${adm.isSuspended ? 'bg-red-600' : 'bg-emerald-600'}`}></span>
                                        {adm.isSuspended ? (language === 'EN' ? 'Suspended' : 'निलंबित') : (language === 'EN' ? 'Active' : 'सक्रिय')}
                                      </span>
                                    </td>
                                    <td className="p-3 text-right space-x-1.5 col-span-1">
                                      {!isPrimary ? (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => handleToggleSuspendAdmin(adm.id)}
                                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                                              adm.isSuspended
                                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                                : 'bg-amber-500 hover:bg-amber-600 text-white'
                                            }`}
                                          >
                                            {adm.isSuspended
                                              ? (language === 'EN' ? 'Unsuspend' : 'सक्रिय करें')
                                              : (language === 'EN' ? 'Suspend' : 'निलंबित करें')}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveAdmin(adm.id)}
                                            className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                                          >
                                            {language === 'EN' ? 'Remove' : 'हटाएं'}
                                          </button>
                                        </>
                                      ) : (
                                        <span className="text-[10px] text-slate-400 italic font-semibold">(Owner Protect)</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Admin Activity Logs Block */}
                      <div className="bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center border-b pb-2">
                          <h5 className="text-xs font-black uppercase text-indigo-700 tracking-wider flex items-center gap-1.5">
                            ⚙️ Realtime Security Activity Logs / प्रशासनिक गतिविधि लॉग्स
                          </h5>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(language === 'EN' ? 'Are you sure you want to completely clear activity logs?' : 'क्या आप वाकई गतिविधि लॉग को पूरी तरह से साफ़ करना चाहते हैं?')) {
                                setAdminActivityLogs([]);
                                localStorage.removeItem('sayema_admin_logs');
                              }
                            }}
                            className="bg-slate-100 hover:bg-slate-200 border border-slate-200 px-2.5 py-1.5 text-[10px] font-bold text-slate-600 rounded cursor-pointer"
                          >
                            🗑️ {language === 'EN' ? 'Clear Audit Logs' : 'लॉग्स साफ़ करें'}
                          </button>
                        </div>

                        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                          {adminActivityLogs.length === 0 ? (
                            <div className="p-8 text-center text-xs font-bold text-slate-400 border border-dashed rounded-xl bg-slate-50">
                              No action events logged yet.
                            </div>
                          ) : (
                            adminActivityLogs.map(log => (
                              <div key={log.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-medium leading-relaxed shadow-3xs hover:border-slate-300 transition-colors">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-200/60 pb-1.5 mb-1.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-[#005bbf] flex items-center gap-1">
                                      👤 {log.adminName}
                                    </span>
                                    <span className="text-slate-400 font-bold text-[9px] font-mono select-text">({log.adminPhone})</span>
                                  </div>
                                  <span className="text-slate-500 font-mono text-[9px] font-semibold">{log.timestamp}</span>
                                </div>
                                <div className="space-y-1 select-text">
                                  <div>
                                    <span className="text-indigo-800 font-extrabold uppercase text-[9px] tracking-wider font-mono mr-1.5 bg-indigo-50 border border-indigo-100 px-1 py-0.5 rounded">
                                      {log.action}
                                    </span>
                                  </div>
                                  <p className="text-slate-700 text-xs font-semibold leading-relaxed mt-1">
                                    {log.details}
                                  </p>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {adminTab === 'customers' && (
                    <div className="space-y-6">
                      {/* STATS SECTION */}
                      {currentAdminProfile?.role === 'Super Admin' && isSheetUnlocked && (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Customers</p>
                              <h3 className="text-2xl font-black text-slate-900 mt-1">{sheetStats.total}</h3>
                            </div>
                            <span className="text-2xl">👥</span>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Today's Signups</p>
                              <h3 className="text-2xl font-black text-emerald-700 mt-1">{sheetStats.todaySignups}</h3>
                            </div>
                            <span className="text-2xl">⚡</span>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Blocked Accounts</p>
                              <h3 className="text-2xl font-black text-rose-600 mt-1">{sheetStats.blockedCount}</h3>
                            </div>
                            <span className="text-2xl">🛑</span>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Most Active Bookers</p>
                            <div className="space-y-1">
                              {sheetStats.mostActive.length === 0 ? (
                                <p className="text-[10px] text-slate-400 font-bold">No bookings yet.</p>
                              ) : (
                                sheetStats.mostActive.map((c, i) => (
                                  <div key={i} className="flex justify-between items-center text-[10px] font-bold">
                                    <span className="truncate text-slate-800 max-w-[70%]">{c.name}</span>
                                    <span className="bg-indigo-50 text-indigo-700 px-1 rounded font-mono">{c.bookingCount} Bookings</span>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* SHEET INTERFACE */}
                      <div className="bg-slate-900 text-white rounded-2xl shadow-xl overflow-hidden border border-slate-800">
                        {/* google sheet green-strip header menu bar */}
                        <div className="bg-[#0f9d58] text-white px-4 py-3 flex items-center justify-between select-none">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">📊</span>
                            <div>
                              <h5 className="font-bold text-sm">Sayema — Customer Master Data</h5>
                              <p className="text-[9px] font-semibold text-emerald-100 uppercase tracking-widest font-mono">Restricted — Only Super Admin (Sarfaraz) can access</p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <div className="h-2 w-2 rounded-full bg-red-400"></div>
                            <div className="h-2 w-2 rounded-full bg-yellow-400"></div>
                            <div className="h-2 w-2 rounded-full bg-green-400"></div>
                          </div>
                        </div>

                        {/* file menu items layout */}
                        <div className="bg-slate-800 text-slate-300 text-[10px] px-4 py-2 border-b border-slate-700 flex flex-wrap gap-4 select-none font-semibold uppercase tracking-wider font-mono">
                          <span>File</span>
                          <span>Edit</span>
                          <span>Format</span>
                          <span className="text-[#0f9d58] font-bold">Protected Sheet</span>
                          <span>Sharing: Restricted</span>
                          <span className="ml-auto text-[9px] bg-slate-700 text-slate-100 font-bold px-1.5 py-0.5 rounded font-mono">Google Drive Sync ON</span>
                        </div>

                        {/* CASE 1: SECURITY BREACH / DENIED ACCESS */}
                        {securityBreachTriggered ? (
                          <div className="p-8 text-center max-w-lg mx-auto space-y-4">
                            <div className="text-5xl">🚨</div>
                            <h3 className="text-rose-500 font-bold uppercase tracking-wider font-mono">CRITICAL ACCESS DENIAL</h3>
                            <p className="text-xs text-slate-300 leading-relaxed font-bold">
                              {language === 'EN' 
                                ? "Warning: ONLY the Super Admin (Sarfaraz) is authorized to decrypt and read this Google Drive Sheet database."
                                : "चेतावनी: सयमा कस्टमर मास्टर डेटा शीट की गोपनीयता सुनिश्चित करने के लिए केवल सुपर एडमिन (Sarfaraz) अधिकृत हैं।"}
                            </p>
                            <div className="bg-rose-950/40 border border-rose-900/50 p-4 rounded-xl text-[11px] text-rose-300 text-left space-y-1 font-mono">
                              <p className="font-black text-rose-400">💡 SECURITY ENFORCEMENT PROTOCOLS TRIGGERED:</p>
                              <p>• Unauthorized attempt has been recorded under safety logs.</p>
                              <p>• Real-time SMTP emergency alert dispatched directly to ibcsarfaraz@gmail.com.</p>
                              <p>• Threat Source metadata captured: IP: Trace Active, Role: {currentAdminProfile?.role || 'Operator'}</p>
                            </div>
                            <div className="pt-2">
                              <button
                                onClick={fetchCustomerMasterData}
                                className="bg-rose-700 border border-rose-600 hover:bg-rose-600 text-white font-bold px-4 py-2 rounded-xl text-xs transition"
                              >
                                Retry Sync / Check credentials
                              </button>
                            </div>
                          </div>
                        ) : customerFetchError ? (
                          <div className="p-8 text-center text-rose-400">
                            <p className="text-xs font-bold font-mono">⚠️ {customerFetchError}</p>
                            <button onClick={fetchCustomerMasterData} className="mt-4 text-[10px] bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 font-mono">Retry Fetch</button>
                          </div>
                        ) : customerFetchLoading ? (
                          <div className="p-16 text-center text-slate-400 space-y-3 font-mono">
                            <div className="inline-block animate-spin text-xl">⏳</div>
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">Contacting secure Google Drive Spreadsheet server...</p>
                          </div>
                        ) : !isSheetUnlocked ? (
                          /* PASSWORD DIALOG FOR PASSWORD PROTECTION */
                          <div className="p-8 max-w-md mx-auto space-y-4 leading-normal">
                            <div className="text-center space-y-1 select-none">
                              <span className="text-3xl">🔒</span>
                              <h3 className="text-xs uppercase tracking-widest text-[#0f9d58] font-mono font-black font-mono">Google Sheets protected cell</h3>
                              <p className="text-[10px] text-slate-400 font-bold">A password is required to decrypt this sheet's row contents</p>
                            </div>

                            <form onSubmit={handleVerifySheetPassword} className="space-y-3">
                              <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 font-mono">Enter Sheet Access Password</label>
                                <input
                                  type="password"
                                  required
                                  value={sheetPassword}
                                  onChange={(e) => setSheetPassword(e.target.value)}
                                  placeholder="Type Sheets password..."
                                  className="w-full text-xs font-mono p-2.5 bg-slate-800 border border-slate-700 hover:border-emerald-600 focus:border-emerald-500 rounded-xl outline-none text-white font-bold"
                                />
                                <p className="text-[9px] text-[#0f9d58] mt-1.5 font-bold font-mono">💡 Hint: Enter password: <span className="underline select-all text-emerald-400 bg-emerald-950/60 px-1 py-0.5 rounded font-black font-mono">SarfarazSecurespace108</span> to decrypt sheets</p>
                              </div>
                              {sheetUnlockError && (
                                <p className="text-[10px] text-red-500 font-bold font-mono">⚠️ {sheetUnlockError}</p>
                              )}
                              <button
                                type="submit"
                                className="w-full text-xs py-2.5 bg-[#0f9d58] hover:bg-[#0c8248] text-white font-bold rounded-xl shadow-md transition font-mono uppercase tracking-wider"
                              >
                                Decrypt & Open Sheet
                              </button>
                            </form>
                          </div>
                        ) : (
                          /* FULL ROW VIEW EXCLUSIVELY FOR SUPER ADMIN */
                          <div className="overflow-x-auto select-text font-mono">
                            <table className="w-full text-left text-xs border-collapse font-mono">
                              <thead>
                                <tr className="bg-slate-800 text-slate-400 border-b border-slate-700 font-mono">
                                  <th className="p-2 text-[10px] font-black uppercase text-emerald-400 font-mono">#</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 font-mono">Customer Full Name</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 font-mono">Mobile Number</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 font-mono">Gmail Address</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 font-mono">Sign Up Date / Time</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 font-mono">Device Model</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 text-center font-mono">Bookings</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 font-mono">Last Login Stamp</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-slate-200 font-mono">Sheet Status</th>
                                  <th className="p-2 text-[10px] font-black uppercase text-emerald-400 text-center font-mono font-mono">Safety Lock Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800 bg-slate-950 text-slate-300 font-bold text-[11px] font-mono">
                                {customerRows.map((user, idx) => (
                                  <tr key={idx} className="hover:bg-slate-900/80 transition font-mono">
                                    <td className="p-2.5 text-slate-500 font-black text-[10px] font-mono">{idx + 1}</td>
                                    <td className="p-2.5 text-white font-mono">{user.name}</td>
                                    <td className="p-2.5 font-mono text-emerald-400 font-mono">{user.phone}</td>
                                    <td className="p-2.5 font-mono text-indigo-300 font-mono">{user.gmail}</td>
                                    <td className="p-2.5 font-mono text-slate-400 font-mono">{user.signUpAt || '2026-05-21 12:00:00'}</td>
                                    <td className="p-2.5 font-mono">
                                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700 text-slate-300 font-black font-mono">
                                        📱 {user.deviceType || 'Android'}
                                      </span>
                                    </td>
                                    <td className="p-2.5 text-center font-mono">
                                      <span className="bg-indigo-950 text-indigo-300 border border-indigo-900/60 font-black px-2 py-0.5 rounded font-mono text-[10px] font-mono">
                                        {user.bookingCount || 0} BK
                                      </span>
                                    </td>
                                    <td className="p-2.5 font-mono text-slate-400 font-mono">{user.lastLoginAt || 'Never'}</td>
                                    <td className="p-2.5 font-mono">
                                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-black tracking-wider font-mono ${
                                        user.status === 'Blocked' 
                                          ? 'bg-rose-950/80 text-rose-400 border border-rose-900/60' 
                                          : 'bg-emerald-950/80 text-emerald-400 border border-emerald-900/60'
                                      }`}>
                                        ● {user.status || 'Active'}
                                      </span>
                                    </td>
                                    <td className="p-2.5 text-center font-mono">
                                      <button
                                        onClick={() => handleToggleCustomerBlock(user.phone, user.status)}
                                        className={`px-3 py-1 text-[10px] uppercase font-bold rounded-lg border transition cursor-pointer select-none font-mono ${
                                          user.status === 'Blocked'
                                            ? 'bg-emerald-600/25 border-emerald-500 text-emerald-400 hover:bg-emerald-600/35'
                                            : 'bg-rose-600/25 border-rose-500 text-rose-400 hover:bg-rose-600/35'
                                        }`}
                                      >
                                        {user.status === 'Blocked' ? '🔓 Unblock Account' : '🛑 Block Account'}
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* COMPLIANCE PENETRATION LOGS (FOR SARFARAZ AUDITING CODES) */}
                      {currentAdminProfile?.role === 'Super Admin' && isSheetUnlocked && securityIncidents.length > 0 && (
                        <div className="bg-[#fff1f2] border border-rose-200 rounded-2xl p-5 space-y-3 font-mono">
                          <div className="flex items-center gap-2 pb-2 border-b border-rose-200 font-mono">
                            <span className="text-lg">🔎</span>
                            <div>
                              <h4 className="text-xs uppercase font-black text-rose-700 tracking-wider font-mono">Sheet Compliance Audits & Intruder Alerts Log (Total Blocked: {securityIncidents.length})</h4>
                              <p className="text-[9px] text-rose-500 font-bold font-mono">Real-time NodeMailer reports dispatched to super admin inbox</p>
                            </div>
                          </div>

                          <div className="space-y-2.5 max-h-52 overflow-y-auto font-mono">
                            {securityIncidents.map((inc, i) => (
                              <div key={i} className="bg-white p-3 rounded-lg border border-rose-100 text-[10px] font-bold text-slate-800 space-y-1 font-mono">
                                <div className="flex justify-between items-center text-[9px] text-rose-500 font-black border-b border-rose-50 pb-1 mb-1 font-mono">
                                  <span>🚨 ID: {inc.id}</span>
                                  <span>🕒 {inc.timestamp}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] font-mono">
                                  <p><span className="text-slate-400 font-mono">Attempter Gmail:</span> <span className="text-rose-650 font-mono">{inc.attemptedByGmail}</span></p>
                                  <p><span className="text-slate-400 font-mono">Assigned Role:</span> <span className="uppercase text-indigo-650 font-mono">{inc.attemptedRole}</span></p>
                                  <p><span className="text-slate-400 font-mono">Attempter IP:</span> <span className="font-mono">{inc.ipAddress}</span></p>
                                  <p><span className="text-[#0f9d58] font-mono">Compliance Action:</span> 📧 Admin Warn Alerts Dispatched</p>
                                </div>
                                <div className="text-[9px] font-semibold text-slate-500 font-sans mt-1">
                                  <span className="font-black text-slate-600">UserAgent:</span> {inc.userAgent}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* VISUAL LAYOUT REGISTRY LIST */}
                {adminTab !== 'automation' && adminTab !== 'admins' && adminTab !== 'customers' && (
                  <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#414754] select-none uppercase tracking-wider">
                    {adminTab === 'services'
                      ? (language === 'EN' ? 'Registered Service Catalog (Total:' : 'पंजीकृत सेवा सूची (कुल:')
                      : (language === 'EN' ? 'Active Promotional Announcements (Total:' : 'प्रचार घोषणाएं सूची (कुल:')} {adminTab === 'services' ? services.length : offers.length})
                  </h4>

                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[#414754] font-bold">
                          <th className="p-3 select-none">{language === 'EN' ? 'Identity / Title' : 'पहचान / शीर्षक'}</th>
                          <th className="p-3 select-none">{language === 'EN' ? 'Price / Timeline' : 'मूल्य / समय सीमा'}</th>
                          <th className="p-3 select-none">{language === 'EN' ? 'Status' : 'स्थिति'}</th>
                          <th className="p-3 select-none text-right">{language === 'EN' ? 'Administrative Actions' : 'कार्रवाई'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white font-medium text-[#181c20]">
                        {adminTab === 'services' ? (
                          services.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-50 transition group">
                              <td className="p-3">
                                <div className="flex items-center gap-2.5">
                                  {s.imageUrl && (
                                    <img
                                      src={s.imageUrl}
                                      alt=""
                                      className="w-10 h-10 rounded-lg object-cover border"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                  <div>
                                    <span className="block font-black text-slate-900 group-hover:text-indigo-600 transition">
                                      {language === 'EN' ? s.nameEN : s.nameHI}
                                    </span>
                                    <span className="block text-[10px] text-slate-400 font-mono">
                                      ID: {s.id} | {language === 'EN' ? s.categoryEN : s.categoryHI}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">
                                <span className="block font-extrabold text-blue-700">₹{s.price}</span>
                                <span className="block text-[10px] text-slate-500 font-bold">
                                  🕒 {language === 'EN' ? s.processingTimeEN : s.processingTimeHI}
                                </span>
                              </td>
                              <td className="p-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setServices(services.map(srv => srv.id === s.id ? { ...srv, isActive: srv.isActive === false } : srv));
                                  }}
                                  className={`px-2 py-1 rounded text-[10px] font-black cursor-pointer uppercase ${
                                    s.isActive !== false
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}
                                >
                                  {s.isActive !== false ? '🟢 Active' : '🔴 Inactive'}
                                </button>
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleEditServiceSelect(s)}
                                    title="Edit parameters"
                                    className="p-1.5 bg-amber-50 rounded-lg text-amber-700 hover:bg-amber-100 transition cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteService(s.id, s.nameEN)}
                                    title="Delete Service"
                                    className="p-1.5 bg-rose-50 rounded-lg text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          offers.map((o) => (
                            <tr key={o.id} className="hover:bg-slate-50 transition group">
                              <td className="p-3">
                                <div className="flex items-center gap-2.5">
                                  {o.bannerUrl && (
                                    <img
                                      src={o.bannerUrl}
                                      alt=""
                                      className="w-10 h-10 rounded-lg object-cover border"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                  <div>
                                    <span className="block font-black text-slate-900 group-hover:text-indigo-600 transition">
                                      {language === 'EN' ? o.titleEN : o.titleHI}
                                    </span>
                                    <span className="block text-[11px] text-slate-500 font-medium leading-relaxed max-w-xs line-clamp-1">
                                      {language === 'EN' ? o.descriptionEN : o.descriptionHI}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">
                                <span className="block text-[10px] font-mono text-slate-500">From: {o.startDate}</span>
                                <span className="block text-[10px] font-mono text-[#005bbf]">Expiry: {o.endDate}</span>
                              </td>
                              <td className="p-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOffers(offers.map(offr => offr.id === o.id ? { ...offr, isActive: !offr.isActive } : offr));
                                  }}
                                  className={`px-2 py-1 rounded text-[10px] font-black cursor-pointer uppercase ${
                                    o.isActive
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}
                                >
                                  {o.isActive ? '🟢 Active' : '🔴 Inactive'}
                                </button>
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleEditOfferSelect(o)}
                                    title="Edit parameters"
                                    className="p-1.5 bg-amber-50 rounded-lg text-amber-700 hover:bg-amber-100 transition cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteOffer(o.id, o.titleEN)}
                                    title="Delete Offer"
                                    className="p-1.5 bg-rose-50 rounded-lg text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                        {((adminTab === 'services' && services.length === 0) || (adminTab === 'offers' && offers.length === 0)) && (
                          <tr>
                            <td colSpan={4} className="p-6 text-center text-slate-400 font-bold">
                              {language === 'EN' ? 'No items registered in database registries.' : 'डेटाबेस रजिस्ट्रियों में कोई आइटम दर्ज नहीं मिला।'}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                )}
              </div>
            )}

            {/* Applications Registry and Status Checker */}
            <div className="bg-white border border-[#c1c6d6] rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#f1f4fa]">
                <div>
                  <h3 className="text-lg font-bold text-[#181c20]">
                    {userRole === 'admin' ? dict.vleControlPanel : dict.appliedServices}
                  </h3>
                  <p className="text-xs text-[#414754]">
                    {userRole === 'admin' 
                      ? dict.activeSubmissions 
                      : (language === 'EN' ? 'Status tracks for your requests filed' : 'आपके द्वारा दायर किए गए अनुरोधों की स्थिति ट्रैक्स')
                    }
                  </p>
                </div>

                {/* Counter Pill */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
                    Total: {filteredApplications.length}
                  </span>
                </div>
              </div>

              {/* Filtering Controls Row - Upgraded Advanced Controls Panel */}
              <div className="space-y-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/65">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  
                  {/* Search Term Input */}
                  <div className="flex-grow">
                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5 select-none">
                      {language === 'EN' ? '🔍 Advanced Search System' : '🔍 उन्नत खोज प्रणाली'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#005bbf]">
                        <Search className="w-4 h-4 stroke-[2.5]" />
                      </span>
                      <input 
                        type="text"
                        placeholder={
                          language === 'EN' 
                            ? "Enter Applicant Name, Service Name, or Application ID..." 
                            : "आवेदक का नाम, सेवा का नाम, या आवेदन क्रमांक डालें..."
                        }
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border-2 border-[#c1c6d6] focus:border-[#005bbf] rounded-xl text-xs bg-white text-[#181c20] font-bold outline-none transition-all placeholder:text-slate-400/80 shadow-3xs"
                      />
                    </div>
                    {/* Visual pills detailing match targets */}
                    <div className="flex flex-wrap items-center gap-2 mt-2 px-0.5 font-mono text-[9px] text-[#414754] font-bold select-none">
                      <span className="bg-white px-2 py-0.5 rounded-md border border-[#c1c6d6]/60 flex items-center gap-1 shadow-3xs">
                        👤 {language === 'EN' ? 'Applicant Name' : 'आवेदक का नाम'}
                      </span>
                      <span className="bg-white px-2 py-0.5 rounded-md border border-[#c1c6d6]/60 flex items-center gap-1 shadow-3xs">
                        📁 {language === 'EN' ? 'Service Title (EN/HI)' : 'सेवा का नाम (EN/HI)'}
                      </span>
                      <span className="bg-white px-2 py-0.5 rounded-md border border-[#c1c6d6]/60 flex items-center gap-1 shadow-3xs">
                        🆔 {language === 'EN' ? 'Application/Registration ID' : 'आवेदन क्रमांक (ID)'}
                      </span>
                    </div>
                  </div>

                  {/* Status Dropdown Filter */}
                  <div className="w-full lg:w-72 shrink-0">
                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5 select-none">
                      {language === 'EN' ? 'Filter by Progress Status' : 'प्रगति स्थिति से छांटें'}
                    </label>
                    <div className="relative">
                      <select
                        value={selectedStatusFilter}
                        onChange={(e) => setSelectedStatusFilter(e.target.value)}
                        className="w-full p-2.5 pr-10 bg-white border-2 border-[#c1c6d6] focus:border-[#005bbf] rounded-xl text-xs font-bold text-[#181c20] outline-none transition-all cursor-pointer shadow-3xs"
                      >
                        <option value="All">{language === 'EN' ? 'All Statuses (सभी स्थितियाँ)' : 'सभी स्थितियाँ (All Statuses)'}</option>
                        <option value="Pending">⌛ {language === 'EN' ? 'Pending (लंबित)' : 'لंबित - लंबित (Pending)'}</option>
                        <option value="In Progress">⚙️ {language === 'EN' ? 'In Progress (प्रगति पर)' : '⚙️ - प्रगति पर (In Progress)'}</option>
                        <option value="Completed">✅ {language === 'EN' ? 'Completed (पूर्ण)' : '✅ - पूर्ण हो चुका (Completed)'}</option>
                        <option value="Cancelled">❌ {language === 'EN' ? 'Cancelled (निरस्त)' : '❌ - निरस्त (Cancelled)'}</option>
                      </select>
                    </div>
                  </div>

                </div>

                {/* Quick Toggle pill tabs with dynamic count indicators */}
                <div className="pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest select-none">
                    {language === 'EN' ? 'Quick Filtering:' : 'त्वरित शॉर्टकट:'}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 select-none">
                    {['All', 'Pending', 'In Progress', 'Completed', 'Cancelled'].map((statusOption) => {
                      let label = statusOption === 'All' ? dict.all : statusOption;
                      if (statusOption === 'Pending') label = dict.pending;
                      if (statusOption === 'In Progress') label = dict.inProgress;
                      if (statusOption === 'Completed') label = dict.completed;
                      if (statusOption === 'Cancelled') label = dict.cancelled;

                      // Count matching filtered list categories
                      const catCount = applications.filter(app => {
                        if ((userRole as string) === 'user' && app.applicantPhone !== userPhone) return false;
                        return statusOption === 'All' || app.status === statusOption;
                      }).length;

                      const isSelected = selectedStatusFilter === statusOption;

                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => setSelectedStatusFilter(statusOption)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                            isSelected
                              ? 'bg-[#005bbf] text-white shadow-sm font-extrabold scale-102 border-2 border-[#005bbf]'
                              : 'bg-white border-2 border-slate-200 text-[#414754] hover:bg-slate-100 hover:text-[#181c20]'
                          }`}
                        >
                          <span>{label}</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                            isSelected 
                              ? 'bg-white/20 text-white' 
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {catCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Interactive Applications Table Layout */}
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left border-collapse table-auto md:table-fixed">
                  <thead>
                    <tr className="bg-[#f7f9ff] text-[#414754] border-b border-[#c1c6d6] text-xs font-bold uppercase select-none">
                      <th className="p-3 w-32">{dict.registrationNo}</th>
                      <th className="p-3 w-48">{dict.service}</th>
                      <th className="p-3 w-36">{dict.applicant}</th>
                      <th className="p-3 w-28">{dict.date}</th>
                      <th className="p-3 w-28">{dict.status}</th>
                      <th className="p-3 text-right w-24">{dict.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-sm font-semibold text-slate-400 select-none">
                          <SlidersHorizontal className="w-8 h-8 mx-auto stroke-slate-300 mb-2" />
                          {dict.emptySearch}
                        </td>
                      </tr>
                    ) : (
                      filteredApplications.map((app) => {
                        const appService = language === 'EN' ? app.serviceNameEN : app.serviceNameHI;
                        return (
                          <tr 
                            key={app.id}
                            className="text-xs hover:bg-slate-50/50 border-b border-separate border-[#f1f4fa] transition-colors"
                          >
                            <td className="p-3 font-mono font-bold text-[#005bbf]">
                              {app.id}
                            </td>
                            <td className="p-3 font-medium text-[#181c20] truncate" title={appService}>
                              {appService}
                            </td>
                            <td className="p-3">
                              <span className="font-bold text-[#181c20]">{app.applicantName}</span>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">{app.applicantPhone}</div>
                            </td>
                            <td className="p-3 text-[#414754] font-medium font-mono">{app.submissionDate}</td>
                            <td className="p-3">
                              {getStatusBadge(app.status)}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button 
                                  onClick={() => setSelectedApplication(app)}
                                  className="p-1.5 text-slate-500 hover:text-[#005bbf] hover:bg-slate-100 rounded transition-all cursor-pointer"
                                  title={dict.viewDetails}
                                >
                                  <Info className="w-4 h-4" />
                                </button>
                                
                                {userRole === 'admin' ? (
                                  <>
                                    <button 
                                      onClick={() => handleOpenAdminEdit(app)}
                                      className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-[#ebeef4] rounded transition-all cursor-pointer font-bold"
                                      title={dict.updateStatus}
                                    >
                                      <Sliders className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => setAppToDelete(app)}
                                      className="p-1.5 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded transition-all cursor-pointer"
                                      title={language === 'EN' ? 'Delete Application' : 'आवेदन हटाएं'}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                ) : (
                                  <button 
                                    onClick={() => setReceiptToShow(app)}
                                    className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-[#ebeef4] rounded transition-all cursor-pointer"
                                    title={dict.viewReceipt}
                                  >
                                    <Printer className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            </div>

          </div>

          {/* RIGHT: Notifications & Status sidebar panel */}
          <div className="space-y-6">

            {/* Admin Desk Panel Header (If Role is VLE) */}
            {userRole === 'admin' && (
              <div className="bg-white border border-indigo-200 rounded-2xl p-6 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-full -mr-10 -mt-10 select-none pointer-events-none"></div>
                <h4 className="text-sm font-bold text-indigo-900 tracking-wider uppercase mb-1.5 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" /> {currentAdminProfile?.name || 'Admin'} Actions
                </h4>
                <p className="text-xs text-indigo-700/90 leading-relaxed mb-4">
                  Identify citizens below and query system logs. You have permissions to update documents, write remarks, and dispatch receipts instantly.
                </p>
                <div className="space-y-2">
                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs flex justify-between items-center text-indigo-950 font-medium">
                    <span>Outstanding Submissions</span>
                    <span className="font-mono bg-indigo-200/60 px-2 py-0.5 rounded font-bold text-indigo-900">
                      {applications.filter(a => a.status === 'Pending').length}
                    </span>
                  </div>
                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs flex justify-between items-center text-indigo-950 font-medium">
                    <span>Approved Completed Today</span>
                    <span className="font-mono bg-indigo-200/60 px-2 py-0.5 rounded font-bold text-indigo-900">
                      {applications.filter(a => a.status === 'Completed').length}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Circular Notifications panel */}
            <div className="bg-white border border-[#c1c6d6] rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center pb-3 border-b border-[#f1f4fa] mb-4 select-none">
                <h4 className="font-bold text-[#181c20] text-sm md:text-base flex items-center gap-2">
                  <Bell className="text-[#005bbf] w-5 h-5 shrink-0" />
                  {dict.notifications}
                </h4>
                <span className="text-[10px] bg-[#005bbf]/10 text-[#005bbf] font-bold px-2 py-0.5 rounded">
                  {notifications.length} Info
                </span>
              </div>

              <div className="space-y-4">
                {notifications.map((notif) => {
                  const nTitle = language === 'EN' ? notif.titleEN : notif.titleHI;
                  const nMsg = language === 'EN' ? notif.messageEN : notif.messageHI;
                  return (
                    <div 
                      key={notif.id}
                      className={`p-3 rounded-xl border text-xs leading-relaxed transition-all hover:shadow-xs relative ${
                        notif.type === 'warning' 
                          ? 'bg-amber-50/40 border-amber-200/60 text-amber-950'
                          : notif.type === 'success'
                          ? 'bg-emerald-50/40 border-emerald-200/60 text-emerald-950'
                          : 'bg-[#f7f9ff] border-[#c1c6d6]/60 text-slate-900'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {notif.type === 'warning' ? (
                          <AlertTriangle className="text-amber-600 w-4 h-4 shrink-0 mt-0.5" />
                        ) : notif.type === 'success' ? (
                          <CheckCircle2 className="text-emerald-600 w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <Info className="text-blue-600 w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1">
                          <h5 className="font-bold">{nTitle}</h5>
                          <p className="text-slate-600 text-[11px] font-medium leading-relaxed">
                            {nMsg}
                          </p>
                          <span className="block font-mono text-[9px] text-[#727785] pt-0.5">
                            🕒 {notif.timestamp}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Helpline Support Center */}
            <div className="bg-white border border-[#c1c6d6] rounded-2xl p-6 shadow-sm select-none">
              <h4 className="font-bold text-[#181c20] text-sm md:text-base mb-3">
                {language === 'EN' ? 'Digital Center Helpline' : 'डिजिटल सेंटर हेल्पलाइन'}
              </h4>
              <div className="p-3 bg-[#f7f9ff] border border-[#c1c6d6]/60 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#414754]">
                  <Phone className="w-4 h-4 text-[#005bbf]" />
                  <span>Support Line: <strong>+91 93045 23995</strong></span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#414754]">
                  <Building2 className="w-4 h-4 text-[#005bbf]" />
                  <span>Terminal: <strong>CSC Sayema Center (Operator: Sarfaraz)</strong></span>
                </div>
              </div>
            </div>

          </div>

        </div>
          </>
        ))}
      </main>

      {/* FOOTER */}
      <footer className="w-full py-8 text-center text-xs text-[#414754]/80 border-t border-[#c1c6d6]/60 bg-white px-4 mt-auto select-none">
        <p>© 2026 Sayema Enterprises. {dict.copyright}</p>
      </footer>

      {/* MODAL 1: Service Application form */}
      {isApplying && selectedService && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-[#c1c6d6] rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Ribbon Accent */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#005bbf]"></div>

            {/* Header */}
            <div className="p-5 border-b border-[#f1f4fa] flex justify-between items-center">
              <div>
                <span className="text-[10px] bg-[#005bbf]/5 text-[#005bbf] px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                  {language === 'EN' ? selectedService.categoryEN : selectedService.categoryHI}
                </span>
                <h3 className="text-base md:text-lg font-bold text-[#181c20] mt-1.5">
                  {language === 'EN' ? selectedService.nameEN : selectedService.nameHI}
                </h3>
              </div>
              <button 
                onClick={() => { setIsApplying(false); setSelectedService(null); }}
                className="p-1 px-2.5 hover:bg-slate-100 rounded text-slate-400 hover:text-[#181c20] text-sm font-bold cursor-pointer transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrolling Form Body */}
            <form onSubmit={handleFormSubmit} className="flex-grow overflow-y-auto p-6 space-y-4">
              
              <div className="p-3 bg-blue-50/50 border-l-4 border-[#005bbf] rounded-r-xl text-xs md:text-xs">
                <span className="font-bold text-blue-900 block mb-1">
                  {language === 'EN' ? 'Required Documents Reminder' : 'आवश्यक दस्तावेज अनुस्मारक'}
                </span>
                <ul className="list-disc pl-4 space-y-1 text-blue-950 font-medium">
                  {(language === 'EN' ? selectedService.requirementsEN : selectedService.requirementsHI).map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>

              {/* Applicant Name Input */}
              <div>
                <label className="block text-xs font-bold text-[#181c20] mb-1.5">
                  Applicant Full Name (आवेदक का पूरा नाम) *
                </label>
                <input 
                  type="text"
                  required
                  placeholder="Enter full name of applicant"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full p-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#005bbf] focus:border-[#005bbf] text-sm text-[#181c20] font-medium"
                />
              </div>

              {/* Applicant Phone Number Input */}
              <div>
                <label className="block text-xs font-bold text-[#181c20] mb-1.5">
                  Applicant Mobile Phone (आवेदक का मोबाइल नंबर) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    +91
                  </span>
                  <input 
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    disabled={userRole === 'user'}
                    value={targetPhone}
                    onChange={(e) => setTargetPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-12 pr-4 p-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#005bbf] focus:border-[#005bbf] text-sm text-[#181c20] font-mono font-medium disabled:opacity-70 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Autogenerated dynamic requirements collection */}
              {(language === 'EN' ? selectedService.requirementsEN : selectedService.requirementsHI).map((req, idx) => {
                const mapKey = `Document Proof ${idx + 1} (${req})`;
                return (
                  <div key={idx}>
                    <label className="block text-xs font-bold text-[#181c20] mb-1.5">
                      Submit Detail for: <span className="text-[#005bbf]">{req}</span>
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder={`Enter corresponding document number or details`}
                      value={formDataInputs[mapKey] || ''}
                      onChange={(e) => {
                        setFormDataInputs({
                          ...formDataInputs,
                          [mapKey]: e.target.value
                        });
                      }}
                      className="w-full p-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#005bbf] focus:border-[#005bbf] text-sm text-[#181c20] font-medium"
                    />
                  </div>
                );
              })}

              {/* DOCUMENT STORAGE UPLOAD COMPONENT */}
              <div className="pt-4 border-t border-[#f1f4fa] space-y-3 font-sans">
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5 mb-1">
                    📁 DOCUMENT STORAGE UPLOAD (दस्तावेज़ अपलोड करें)
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Allowed formats: JPG, PNG, PDF only. Max size limit: 5MB per file. (Minimum 1, Maximum 5 files per application)
                  </p>
                </div>

                <div className="space-y-3.5">
                  {/* Doc 1: Aadhaar Card */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        <span className="text-red-500 font-bold">*</span> Document 1: Aadhaar Card (आधार कार्ड)
                      </label>
                      <span className="text-[9px] font-black text-[#005bbf] bg-blue-50 px-1.5 py-0.5 rounded uppercase">Required</span>
                    </div>
                    <input 
                      type="file"
                      id="upload-doc1"
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => handleFileChange('doc1', e.target.files?.[0] || null)}
                    />
                    {renderUploadFieldUI('doc1', 'upload-doc1')}
                  </div>

                  {/* Doc 2: Photo */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[11px] font-bold text-slate-800">
                        Document 2: Photo (passport size) (पासपोर्ट फोटो)
                      </label>
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded uppercase font-sans">Optional</span>
                    </div>
                    <input 
                      type="file"
                      id="upload-doc2"
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => handleFileChange('doc2', e.target.files?.[0] || null)}
                    />
                    {renderUploadFieldUI('doc2', 'upload-doc2')}
                  </div>

                  {/* Doc 3: Supporting Document 1 */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[11px] font-bold text-slate-800">
                        Document 3: Supporting Document 1 (सहायक दस्तावेज़ 1)
                      </label>
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded uppercase font-sans">Optional</span>
                    </div>
                    <input 
                      type="file"
                      id="upload-doc3"
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => handleFileChange('doc3', e.target.files?.[0] || null)}
                    />
                    {renderUploadFieldUI('doc3', 'upload-doc3')}
                  </div>

                  {/* Doc 4: Supporting Document 2 */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[11px] font-bold text-slate-800">
                        Document 4: Supporting Document 2 (सहायक दस्तावेज़ 2)
                      </label>
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded uppercase font-sans">Optional</span>
                    </div>
                    <input 
                      type="file"
                      id="upload-doc4"
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => handleFileChange('doc4', e.target.files?.[0] || null)}
                    />
                    {renderUploadFieldUI('doc4', 'upload-doc4')}
                  </div>

                  {/* Doc 5: Any other document */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[11px] font-bold text-slate-800">
                        Document 5: Any other document (वैकल्पिक दस्तावेज़)
                      </label>
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded uppercase font-sans font-sans">Optional</span>
                    </div>
                    <input 
                      type="file"
                      id="upload-doc5"
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => handleFileChange('doc5', e.target.files?.[0] || null)}
                    />
                    {renderUploadFieldUI('doc5', 'upload-doc5')}
                  </div>

                  {/* Google Drive target path status panel */}
                  <div className="bg-indigo-50 border border-indigo-150 p-3 rounded-xl flex items-start gap-2.5 font-sans">
                    <span className="text-sm select-none">📁</span>
                    <div className="text-[10px] text-indigo-950 font-medium leading-normal space-y-0.5 select-none">
                      <div className="font-bold flex items-center gap-1 text-indigo-850">
                        Google Drive Sync Enabled:
                      </div>
                      <div>
                        Destination Directory: <span className="font-semibold text-indigo-750">"Sayema Enterprises — Customer Documents"</span>
                      </div>
                    </div>
                  </div>

                  {/* Success Upload confirmation dialogue */}
                  {documentProgressMessage && (
                    <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-250 font-bold text-xs rounded-xl flex items-center gap-2 select-none animate-fade-in shadow-3xs">
                      <span className="text-xs">✅</span>
                      <span>{documentProgressMessage}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#f1f4fa] flex items-center justify-end gap-3 font-semibold">
                <button 
                  type="button"
                  onClick={() => { setIsApplying(false); setSelectedService(null); }}
                  className="px-4 py-2 border border-[#c1c6d6] text-[#414754] rounded-xl hover:bg-slate-50 transition-all text-xs cursor-pointer"
                >
                  {dict.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#005bbf] text-white hover:bg-[#004493] rounded-xl transition-all shadow-3xs hover:shadow-xs text-xs cursor-pointer font-bold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  {dict.submit}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL 2: View Details Sheet component */}
      {selectedApplication && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-fade-in">
          <div className="bg-white border border-[#c1c6d6] rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#005bbf]"></div>
            <div className="p-5 border-b border-[#f1f4fa] flex justify-between items-center">
              <div>
                <span className="font-mono text-xs text-[#005bbf] font-bold">
                  {selectedApplication.id}
                </span>
                <h3 className="text-base md:text-lg font-bold text-[#181c20] leading-snug">
                  {language === 'EN' ? selectedApplication.serviceNameEN : selectedApplication.serviceNameHI}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedApplication(null)}
                className="p-1 px-2 hover:bg-slate-100 rounded text-slate-400 hover:text-black text-xs font-bold cursor-pointer transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Application review sheet */}
            <div className="flex-grow overflow-y-auto p-6 space-y-4 text-xs md:text-sm">
              
              {/* Submission Metadata */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-[#f7f9ff] border border-[#c1c6d6]/60 rounded-2xl">
                <div>
                  <span className="block text-[10px] text-[#727785] font-bold uppercase">{dict.applicant}</span>
                  <span className="font-bold text-[#181c20]">{selectedApplication.applicantName}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#727785] font-bold uppercase">{dict.phone}</span>
                  <span className="font-bold text-[#181c20] font-mono">{selectedApplication.applicantPhone}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#727785] font-bold uppercase">{dict.date}</span>
                  <span className="font-bold text-[#414754] font-mono">{selectedApplication.submissionDate}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#727785] font-bold uppercase">{dict.status}</span>
                  <span className="block mt-0.5">{getStatusBadge(selectedApplication.status)}</span>
                </div>
              </div>

              {/* Reference/Transaction ID if completed */}
              {selectedApplication.status === 'Completed' && (
                <div className="p-3 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-xl">
                  <span className="block text-[10px] text-emerald-800 font-bold uppercase">
                    Verification Ref / Transaction Hash
                  </span>
                  <span className="font-mono font-bold text-sm text-emerald-950 block mt-0.5">
                    {selectedApplication.referenceNumber || 'TXN-DISP-992147'}
                  </span>
                </div>
              )}

              {/* Form entries */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-[#181c20] text-xs uppercase tracking-wider text-slate-500">
                  Form Field Data Filed (जमा किया गया फॉर्म डेटा)
                </h4>
                <div className="p-4 border border-slate-100 bg-slate-50/20 rounded-2xl space-y-2">
                  {Object.entries(selectedApplication.formData).map(([key, val]) => (
                    <div key={key} className="flex flex-col gap-0.5 pb-2 border-b border-dashed border-slate-100 last:border-none">
                      <span className="text-[10px] font-semibold text-slate-500">{key}</span>
                      <p className="text-xs font-bold text-[#181c20]">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* CUSTOMER UPLOADED DOCUMENTS DETAIL SECTION */}
              <div className="space-y-2.5 font-sans">
                <h4 className="font-bold text-[#181c20] text-xs uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>📎 Uploaded Attachments ({selectedApplication.documents?.length || 0})</span>
                  <span className="text-[9px] text-[#005bbf] font-bold">Drive-Backed Storage</span>
                </h4>

                <div className="bg-[#f8faff] border border-[#c1c6d6]/50 p-4 rounded-2xl space-y-3">
                  {/* Google Drive Folder Identifier display */}
                  <div className="flex items-center gap-2 pb-2.5 border-b border-slate-205/60 select-none">
                    <span className="text-base">📁</span>
                    <div className="text-[10px] text-slate-600 leading-tight">
                      <div>Saved to Google Drive Folder:</div>
                      <div className="font-black text-slate-800">
                        "Sayema Enterprises — Customer Documents"
                      </div>
                    </div>
                  </div>

                  {(!selectedApplication.documents || selectedApplication.documents.length === 0) ? (
                    <div className="text-center p-5 text-xs text-slate-400 border border-dashed rounded-xl bg-slate-50/50">
                      No scanned documents attached to this application.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedApplication.documents.map((doc, idx) => {
                        return (
                          <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 hover:shadow-3xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-0.5 max-w-[65%]">
                              <span className="inline-block text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider mb-1">
                                {doc.fieldLabel}
                              </span>
                              <span className="block font-mono text-[10px] font-bold text-slate-800 break-all leading-relaxed" title={doc.customName}>
                                {doc.customName}
                              </span>
                              <span className="block text-[9px] text-slate-400">
                                Original: {doc.name} • {(doc.size / 1024 / 1024).toFixed(2)} MB
                              </span>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              {/* Open preview in a safe frame */}
                              <button
                                type="button"
                                onClick={() => {
                                  const newTab = window.open();
                                  if (newTab) {
                                    newTab.document.write(`
                                      <html>
                                        <head>
                                          <title>Sayema Enterprises — File Viewer: ${doc.customName}</title>
                                          <style>
                                            body { margin: 0; background: #0f172a; display: flex; align-items: center; justify-content: center; height: 100vh; overflow: hidden; font-family: monospace; color: white; }
                                            embed, img { max-width: 100%; max-height: 100%; object-fit: contain; }
                                          </style>
                                        </head>
                                        <body>
                                          ${doc.contentType.includes('pdf') 
                                            ? `<embed src="${doc.content}" width="100%" height="100%" type="application/pdf" />` 
                                            : `<img src="${doc.content}" />`
                                          }
                                        </body>
                                      </html>
                                    `);
                                  } else {
                                    alert(language === 'EN' ? 'Popup blocker detected! Please allow popups to view files.' : 'पॉपअप अवरोधक का पता चला! कृपया फ़ाइलें देखने के लिए पॉपअप की अनुमति दें।');
                                  }
                                }}
                                className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg border border-slate-300 transition flex items-center gap-1 cursor-pointer shadow-3xs"
                              >
                                👁️ {language === 'EN' ? 'View' : 'देखें'}
                              </button>
                              {/* Direct browser link download as auto-resolved name */}
                              <a
                                href={doc.content}
                                download={doc.customName}
                                className="px-2.5 py-1.5 text-xs bg-[#005bbf] hover:bg-[#004493] text-white font-bold rounded-lg transition flex items-center gap-1 cursor-pointer decoration-transparent select-none shadow-3xs"
                              >
                                📥 {language === 'EN' ? 'Download' : 'डाउनलोड'}
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Operator Comments / Remarks Section */}
              <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200">
                <h5 className="font-bold text-[#181c20] text-xs flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#005bbf]" /> Comments & Action Log
                </h5>
                <p className="text-xs text-slate-700 italic mt-2 leading-relaxed font-medium">
                  "{language === 'EN' ? selectedApplication.remarksEN : selectedApplication.remarksHI}"
                </p>
                <span className="block text-[9px] text-[#727785] mt-1.5 font-bold uppercase tracking-wider">
                  Logged by: Desk Administrator (Authorized VLE)
                </span>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-[#f1f4fa] bg-[#f7f9ff] flex items-center justify-between font-semibold text-xs text-slate-500">
              <div className="flex gap-2">
                <button 
                  onClick={() => setReceiptToShow(selectedApplication)}
                  className="flex items-center gap-1 hover:text-[#005bbf] transition-all cursor-pointer font-bold bg-white px-3 py-1.5 border border-[#c1c6d6] rounded-xl shadow-3xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  {dict.viewReceipt}
                </button>
                {userRole === 'admin' && (
                  <button 
                    onClick={() => {
                      setAppToDelete(selectedApplication);
                      setSelectedApplication(null);
                    }}
                    className="flex items-center gap-1 text-red-650 hover:text-red-700 hover:bg-red-50 transition-all cursor-pointer font-bold bg-white px-3 py-1.5 border border-red-200 rounded-xl shadow-3xs"
                    title={language === 'EN' ? 'Delete' : 'हटाएं'}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                    {language === 'EN' ? 'Delete' : 'हटाएं'}
                  </button>
                )}
              </div>
              <button 
                onClick={() => setSelectedApplication(null)}
                className="px-4 py-1.5 bg-[#005bbf] text-white hover:bg-[#004493] rounded-xl transition-all cursor-pointer font-bold shadow-3xs"
              >
                {dict.close}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 3: Soft Copy Confirmation Receipt */}
      {receiptToShow && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border-2 border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl relative overflow-hidden flex flex-col max-h-[95vh] text-slate-900 p-6 md:p-8">
            
            {/* Stamp Overlay decor */}
            <div className="absolute top-10 right-10 rotate-12 border-4 border-[#005bbf]/20 text-[#005bbf]/20 font-black text-2xl px-4 py-1.5 uppercase select-none pointer-events-none rounded">
              {dict.appName}
            </div>

            {/* Printable Frame Area */}
            <div id="printable-receipt" className="space-y-6 flex-grow overflow-y-auto pr-1">
              {/* Receipt Header Banner */}
              <div className="text-center pb-4 border-b-2 border-slate-900">
                <div className="flex items-center justify-center gap-2 mb-1.5">
                  <Building2 className="text-[#005bbf] w-8 h-8" />
                  <h2 className="text-xl font-extrabold tracking-tight uppercase text-[#005bbf]">
                    {dict.appName}
                  </h2>
                </div>
                <p className="text-[10px] font-bold text-slate-600 tracking-widest uppercase">
                  Sayema Enterprises digital service network center
                </p>
                <p className="text-lg font-black mt-2 text-slate-800 underline uppercase tracking-tight">
                  {dict.softReceipt}
                </p>
              </div>

              {/* Status details */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold py-2 border-b border-slate-200">
                <div>
                  <span className="block text-[8px] text-slate-500 uppercase font-black">Registration Tracking Number</span>
                  <span className="font-mono text-sm font-bold text-[#005bbf]">{receiptToShow.id}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-slate-500 uppercase font-black">Submission Date Stamp</span>
                  <span className="font-mono text-sm">{receiptToShow.submissionDate}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-slate-500 uppercase font-black">Registered Phone Number</span>
                  <span className="font-mono text-sm">+91 {receiptToShow.applicantPhone}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-slate-500 uppercase font-black">Processing Status</span>
                  <span className="font-mono text-sm flex items-center gap-1.5">
                    {receiptToShow.status === 'Completed' ? '✓ COMPLETED' : receiptToShow.status === 'Cancelled' ? '✗ CANCELLED' : '⏳ IN FLIGHT'}
                  </span>
                </div>
              </div>

              {/* Form field breakdown */}
              <div className="space-y-2">
                <span className="block text-[9px] text-slate-500 uppercase font-black tracking-wider">
                  Summary details for submitted files
                </span>
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs space-y-2">
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Service Group Type</span>
                    <strong className="text-slate-900">{language === 'EN' ? receiptToShow.serviceNameEN : receiptToShow.serviceNameHI}</strong>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Customer Registered</span>
                    <strong className="text-slate-900">{receiptToShow.applicantName}</strong>
                  </div>
                  {Object.entries(receiptToShow.formData).slice(2).map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b last:border-b-0 pb-1 pt-1">
                      <span className="text-slate-500 max-w-xs">{k.split(' (')[0]}</span>
                      <strong className="text-slate-900 truncate" title={v}>{v}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive signature placeholder */}
              <div className="pt-8 flex justify-between items-end border-t border-dashed border-slate-300">
                <div className="text-[10px] text-slate-400">
                  <p>Document securely generated on platform.</p>
                  <p className="font-mono mt-1 text-[8px]">{new Date().toISOString()}</p>
                </div>
                <div className="text-center font-bold">
                  <div className="w-32 border-b border-slate-900 mb-1"></div>
                  <p className="text-[8px] text-slate-400 capitalize">{currentAdminProfile?.name || 'Desk-Officer'} (Signature)</p>
                  <p className="text-[10px] font-mono font-bold text-[#005bbf]">CSC-SAYEMA-{currentAdminProfile?.phone ? currentAdminProfile.phone.substring(5) : '93045'}</p>
                </div>
              </div>

            </div>

            {/* Bottom Panel buttons */}
            <div className="pt-6 mt-4 border-t-2 border-slate-900 flex items-center justify-between font-semibold text-xs">
              <button 
                onClick={handlePrintReceipt}
                className="px-4 py-2 bg-slate-950 text-white hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                {dict.print}
              </button>
              <button 
                onClick={() => setReceiptToShow(null)}
                className="px-5 py-2 bg-[#005bbf] text-white hover:bg-[#004493] rounded-lg transition-all cursor-pointer"
              >
                {dict.close}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 4: VLE status editor component */}
      {adminEditingApp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-[#c1c6d6] rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden flex flex-col">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600"></div>
            
            <div className="p-5 border-b border-[#f1f4fa] flex justify-between items-center">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold uppercase">
                  VLE Desk Update
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  Update {adminEditingApp.id} ({adminEditingApp.applicantName})
                </h3>
              </div>
              <button 
                onClick={() => setAdminEditingApp(null)}
                className="p-1 px-2.5 hover:bg-slate-100 rounded text-slate-400 hover:text-black font-bold cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdminSave} className="p-6 space-y-4">
              
              {/* Select Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Application Processing State *
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['Pending', 'In Progress', 'Completed', 'Cancelled'] as ServiceStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAdminStatus(st)}
                      className={`py-2 px-1 text-center rounded-xl text-xs font-bold border transition-all cursor-pointer select-none ${
                        adminStatus === st 
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-extrabold shadow-3xs'
                          : 'border-slate-200 text-slate-500 bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reference/Receipt dispatch token number (Only shown when Completed) */}
              {adminStatus === 'Completed' && (
                <div>
                  <label className="block text-xs font-bold text-indigo-950 mb-1.5 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> Dispatch reference string token (e.g., PAN / Aadhar Ref)
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. REF-UID-5524A"
                    value={adminRefNo}
                    onChange={(e) => setAdminRefNo(e.target.value)}
                    className="w-full p-2.5 border border-indigo-200 bg-indigo-50/20 text-indigo-950 rounded-xl text-xs font-mono font-bold uppercase tracking-wider outline-none focus:ring-1 focus:ring-indigo-600 focus:bg-white"
                  />
                </div>
              )}

              {/* English Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Internal/Public Remarks (English)
                </label>
                <textarea 
                  rows={2}
                  value={adminRemarksEN}
                  onChange={(e) => setAdminRemarksEN(e.target.value)}
                  placeholder="Enter remarks explaining current review state to applicant"
                  className="w-full p-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl text-xs font-medium outline-none focus:bg-white focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              {/* Hindi Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  आंतरिक/सार्वजनिक टिप्पणी (हिंदी)
                </label>
                <textarea 
                  rows={2}
                  value={adminRemarksHI}
                  onChange={(e) => setAdminRemarksHI(e.target.value)}
                  placeholder="आवेदक को वर्तमान समीक्षा स्थिति समझाने वाली टिप्पणी दर्ज करें"
                  className="w-full p-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl text-xs font-medium outline-none focus:bg-white focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              {/* Form submit footer */}
              <div className="pt-4 border-t border-[#f1f4fa] flex items-center justify-end gap-3 font-semibold text-xs">
                <button 
                  type="button"
                  onClick={() => setAdminEditingApp(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {dict.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl cursor-pointer font-bold shadow-3xs"
                >
                  {dict.updateButton}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Custom deletion confirmation dialog */}
      {appToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-fade-in">
          <div className="bg-white border border-[#c1c6d6] rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden flex flex-col">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-red-600"></div>
            
            <div className="p-5 border-b border-[#f1f4fa] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-600" />
                <h3 className="text-base font-bold text-slate-900">
                  {language === 'EN' ? 'Delete Application Permanently' : 'आवेदन स्थायी रूप से हटाएं'}
                </h3>
              </div>
              <button 
                onClick={() => setAppToDelete(null)}
                className="p-1 px-2.5 hover:bg-slate-100 rounded text-slate-400 hover:text-black font-bold cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-[#414754] leading-relaxed font-semibold">
                {language === 'EN' 
                  ? `Are you sure you want to permanently delete application "${appToDelete.id}" for applicant "${appToDelete.applicantName}"? This action cannot be undone.`
                  : `क्या आप वाकई आवेदक "${appToDelete.applicantName}" के लिए आवेदन "${appToDelete.id}" को स्थायी रूप से हटाना चाहते हैं? इस क्रिया को वापस नहीं लाया जा सकता।`}
              </p>

              <div className="bg-red-50 border border-red-100 p-3.5 rounded-xl text-xs text-red-950 font-medium space-y-1">
                <div>• ID: <span className="font-mono font-bold">{appToDelete.id}</span></div>
                <div>• Service: <span className="font-bold">{language === 'EN' ? appToDelete.serviceNameEN : appToDelete.serviceNameHI}</span></div>
                <div>• Applicant: <span className="font-bold">{appToDelete.applicantName} ({appToDelete.applicantPhone})</span></div>
              </div>

              <div className="pt-4 border-t border-[#f1f4fa] flex items-center justify-end gap-3 font-semibold text-xs">
                <button 
                  type="button"
                  onClick={() => setAppToDelete(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {dict.cancel}
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setApplications(applications.filter(app => app.id !== appToDelete.id));
                    setAppToDelete(null);
                    if (selectedApplication?.id === appToDelete.id) {
                      setSelectedApplication(null);
                    }
                    if (receiptToShow?.id === appToDelete.id) {
                      setReceiptToShow(null);
                    }
                  }}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl cursor-pointer font-bold shadow-3xs transition-colors"
                >
                  {language === 'EN' ? 'Delete permanently' : 'स्थायी रूप से हटाएं'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
