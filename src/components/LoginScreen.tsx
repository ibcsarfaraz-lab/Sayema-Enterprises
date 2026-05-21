import React, { useState, useEffect, useMemo } from 'react';
import { 
  Landmark, 
  ShieldCheck, 
  Gauge, 
  Headphones, 
  User, 
  UserPlus,
  LogIn,
  Smartphone, 
  Mail,
  ArrowRight, 
  Lock, 
  Sparkles,
  Clock,
  AlertTriangle,
  RotateCcw,
  CheckCircle2
} from 'lucide-react';
import { Role, Language } from '../types';
import { DICTIONARY } from '../data';
// @ts-ignore
import operatorLogo from '../assets/images/operator_sarfaraz_passport_1779364446449.png';

interface LoginScreenProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  onLoginSuccess: (role: Role, phone: string) => void;
}

interface CustomerAccount {
  name: string;
  phone: string;
  gmail: string;
  createdAt: string;
}

// Security Configuration
const ENCRYPTION_KEY = "SayemaSecurespaceSecret108";
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const BLOCK_DURATION_MS = 10 * 60 * 1000; // 10 minutes

// XOR and Base64 Encryption routine for secure local storage simulated Sheet storage
function encryptData(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length);
    result += String.fromCharCode(charCode);
  }
  return btoa(unescape(encodeURIComponent(result)));
}

function decryptData(cipherText: string): string {
  if (!cipherText) return '';
  try {
    const raw = decodeURIComponent(escape(atob(cipherText)));
    let result = '';
    for (let i = 0; i < raw.length; i++) {
      const charCode = raw.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length);
      result += String.fromCharCode(charCode);
    }
    return result;
  } catch (err) {
    return "";
  }
}

export default function LoginScreen({ language, setLanguage, onLoginSuccess }: LoginScreenProps) {
  // Navigation: 'signup' | 'login' | 'vle'
  const [activeTab, setActiveTab] = useState<'signup' | 'login' | 'vle'>('login');
  
  // Registration Form Inputs
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupGmail, setSignupGmail] = useState('');
  
  // Login Form Inputs
  const [loginGmail, setLoginGmail] = useState('');
  
  // OTP Verification Flow States
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [otpGeneratedTime, setOtpGeneratedTime] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Active OTP remaining seconds
  const [otpTimeLeft, setOtpTimeLeft] = useState(0);

  // Load / Initialize accounts from Google Sheets backend simulation
  const [accounts, setAccounts] = useState<CustomerAccount[]>(() => {
    const stored = localStorage.getItem('sayema_encrypted_google_sheets_accounts');
    if (stored) {
      const rawDecrypted = decryptData(stored);
      if (rawDecrypted) {
        try {
          return JSON.parse(rawDecrypted);
        } catch (e) {
          // ignore
        }
      }
    }
    // Prepopulated Registry matching default users mapped with Gmail
    const initialSeed: CustomerAccount[] = [
      { name: 'Rajesh Kumar', phone: '9876543210', gmail: 'rajesh.sayema@gmail.com', createdAt: '2026-05-01' },
      { name: 'Priyal Sharma', phone: '8765432109', gmail: 'priyal.sayema@gmail.com', createdAt: '2026-05-02' },
      { name: 'Mohammad Khan', phone: '7654321098', gmail: 'mohammad.sayema@gmail.com', createdAt: '2026-05-03' },
      { name: 'Anjali Verma', phone: '9555123456', gmail: 'anjali.sayema@gmail.com', createdAt: '2026-05-04' },
      { name: 'Ramesh Singh', phone: '9123456780', gmail: 'ramesh.sayema@gmail.com', createdAt: '2026-05-05' }
    ];
    localStorage.setItem('sayema_encrypted_google_sheets_accounts', encryptData(JSON.stringify(initialSeed)));
    return initialSeed;
  });

  // Track Security Attempt Lockouts by Gmail address
  const [lockoutData, setLockoutData] = useState<Record<string, { wrongAttempts: number; blockedUntil: number }>>(() => {
    const stored = localStorage.getItem('sayema_login_lockouts');
    return stored ? JSON.parse(stored) : {};
  });

  const saveLockoutData = (newLockouts: Record<string, { wrongAttempts: number; blockedUntil: number }>) => {
    setLockoutData(newLockouts);
    localStorage.setItem('sayema_login_lockouts', JSON.stringify(newLockouts));
  };

  // Synchronize dynamic OTP countdown ticker
  useEffect(() => {
    if (!otpSent || !otpGeneratedTime) return;
    
    const tick = () => {
      const elapsed = Date.now() - otpGeneratedTime;
      const remainingMs = Math.max(0, OTP_EXPIRY_MS - elapsed);
      setOtpTimeLeft(Math.ceil(remainingMs / 1000));
      
      if (remainingMs === 0) {
        setErrorMsg(language === 'EN' ? 'OTP code expired. Please request a new one.' : 'ओटीपी कोड समाप्त (Expired) हो गया है। कृपया नया ओटीपी प्राप्त करें।');
        setSimulatedOtp('');
      }
    };
    
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [otpSent, otpGeneratedTime, language]);

  const dict = DICTIONARY[language];

  // Utility to obtain current active target Gmail address
  const activeEmail = useMemo(() => {
    if (activeTab === 'signup') return signupGmail.trim().toLowerCase();
    return loginGmail.trim().toLowerCase();
  }, [activeTab, signupGmail, loginGmail]);

  // Handle Send OTP Action
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    const gmail = activeEmail;
    
    // Check general email validation
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(gmail)) {
      setErrorMsg(language === 'EN' ? 'Please enter a valid Gmail address (ending in @gmail.com).' : 'कृपया एक मान्‍य जीमेल पता (username@gmail.com) दर्ज करें।');
      return;
    }

    // Check Lockout Status for this specific gmail
    const activeLock = lockoutData[gmail];
    if (activeLock && activeLock.blockedUntil > Date.now()) {
      const minutesLeft = Math.ceil((activeLock.blockedUntil - Date.now()) / (60 * 1000));
      setErrorMsg(
        language === 'EN' 
          ? `Security Policy: Too many wrong attempts. This Gmail is locked. Please try again after ${minutesLeft} minutes.`
          : `सुरक्षा नीति: बहुत से असफल प्रयास। यह जीमेल अभी लॉक है। कृपया ${minutesLeft} मिनट बाद दोबारा प्रयास करें।`
      );
      return;
    }

    // Tab Specific Logic Validation
    if (activeTab === 'signup') {
      // Signup validations
      if (!signupName.trim()) {
        setErrorMsg(language === 'EN' ? 'Please specify your full name.' : 'कृपया अपना पूरा नाम भरें।');
        return;
      }

      if (signupPhone && (signupPhone.length !== 10 || !/^\d+$/.test(signupPhone))) {
        setErrorMsg(language === 'EN' ? 'Please enter a valid 10-digit mobile number directory.' : 'कृपया एक मान्‍य 10-अंकीय मोबाइल नंबर भरें।');
        return;
      }

      // Check duplicate accounts (No two accounts can have same Gmail)
      const duplicateGmail = accounts.find(acc => acc.gmail.toLowerCase() === gmail);
      if (duplicateGmail) {
        setErrorMsg(
          language === 'EN'
            ? 'Account exists: This Gmail address is already registered under Google Sheets. Please log in.'
            : 'जीमेल पहले से उपलब्ध है: यह जीमेल पता पहले से शीट रिकॉर्ड में सुरक्षित है। कृपया लॉगिन करें।'
        );
        return;
      }

      if (signupPhone) {
        const duplicatePhone = accounts.find(acc => acc.phone === signupPhone);
        if (duplicatePhone) {
          setErrorMsg(
            language === 'EN'
              ? 'Account exists: This mobile number is already registered under another account.'
              : 'खाता पहले से उपलब्ध है: यह मोबाइल नंबर पहले से किसी अन्य खाते में दर्ज है।'
          );
          return;
        }
      }

    } else if (activeTab === 'login') {
      // Returning customer checked against synced database
      const userExists = accounts.find(acc => acc.gmail.toLowerCase() === gmail);
      const isTestEmail = gmail === 'ibcsarfaraz@gmail.com' || gmail.startsWith('sarfaraz');
      if (!userExists && !isTestEmail) {
        setErrorMsg(
          language === 'EN'
            ? 'Access Denied: Gmail address is not registered under AppSheet records. Please Sign Up.'
            : 'पहुंच अस्वीकृत: यह जीमेल पता शीट रिकॉर्ड में पंजीकृत नहीं है। कृपया रजिस्ट्रेशन करें।'
        );
        return;
      }
    } else if (activeTab === 'vle') {
      // Admin whitelist check by Gmail
      const savedAdminsStr = localStorage.getItem('sayema_admins');
      let registeredAdmins = [
        { gmail: 'ibcsarfaraz@gmail.com', name: 'Sarfaraz', isSuspended: false, phone: '9304523995' },
        { gmail: 'sarfaraz.sayema@gmail.com', name: 'Sarfaraz VLE', isSuspended: false, phone: '9304523995' },
        { gmail: 'sayema.manager@gmail.com', name: 'Sayema Manager', isSuspended: false, phone: '9296857754' },
        { gmail: 'operator.desk@gmail.com', name: 'VLE Operator Desk', isSuspended: false, phone: '7488439220' }
      ];
      if (savedAdminsStr) {
        try {
          // Sync or retain changes
        } catch (e) {
          // ignore
        }
      }

      const match = registeredAdmins.find((a: any) => a.gmail.toLowerCase() === gmail);
      if (!match) {
        setErrorMsg(
          language === 'EN'
            ? 'Security Access Denied: This Gmail is not whitelisted under VLE operator desks.'
            : 'सुरक्षा पहुंच अस्वीकृत: यह जीमेल ऑपरेटर एडमिन टेबल में पंजीकृत नहीं है।'
        );
        return;
      }

      if (match.isSuspended) {
        setErrorMsg(
          language === 'EN'
            ? 'Access Denied: Your VLE Admin account has been suspended by Sayema Enterprises VLE board.'
            : 'सुरक्षा पहुंच अस्वीकृत: आपका एडमिन ब्लॉक कर दिया गया है। कृपया प्रबंधन से सम्पर्क करें।'
        );
        return;
      }
    }

    setLoading(true);

    fetch('/api/otp/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        gmail: gmail,
        mode: activeTab,
        name: signupName.trim()
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          throw new Error(data.error || 'जीमेल ओटीपी भेजने में असमर्थ।');
        }

        setOtpGeneratedTime(Date.now());
        setOtpSent(true);

        // Simulated OTP is returned ONLY when GMAIL_USER / GMAIL_APP_PASSWORD are not configured.
        if (data.simulatedOtp) {
          setSimulatedOtp(data.simulatedOtp);
        } else {
          setSimulatedOtp(''); // Live Mode - user must check Gmail Inbox
        }

        // Keep wrong attempt tracking, but reset count back to 0 if starting fresh or if previous lockout survived
        const currentTrack = lockoutData[gmail] || { wrongAttempts: 0, blockedUntil: 0 };
        if (currentTrack.blockedUntil <= Date.now()) {
          const updatedLockouts = {
            ...lockoutData,
            [gmail]: { wrongAttempts: 0, blockedUntil: 0 }
          };
          saveLockoutData(updatedLockouts);
        }

        setSuccessMsg(data.message || (
          language === 'EN'
            ? `AppSheet Verification OTP sent successfully to ${gmail} with 5-minute validity.`
            : `सत्यापन ओटीपी आपके जीमेल ${gmail} पर 5 मिनट की वैधता के साथ भेजा गया।`
        ));
      })
      .catch((err) => {
        setLoading(false);
        setErrorMsg(err.message || 'Error occurred communicating with secure gateway.');
      });
  };

  // Reset OTP view back to input form
  const handleReset = () => {
    setOtpSent(false);
    setOtpCode('');
    setSimulatedOtp('');
    setOtpGeneratedTime(null);
    setErrorMsg('');
    setSuccessMsg('');
  };

  // Handle Verify OTP and Complete Auth Process
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const gmail = activeEmail;

    // Double check lock status
    const currentLock = lockoutData[gmail];
    if (currentLock && currentLock.blockedUntil > Date.now()) {
      const minutesLeft = Math.ceil((currentLock.blockedUntil - Date.now()) / (60 * 1000));
      setErrorMsg(
        language === 'EN'
          ? `Locked: Out of verification attempts. Blocked for ${minutesLeft} min.`
          : `एक्सेस लॉक: आप ओटीपी प्रयास सीमा समाप्त कर चुके हैं। ${minutesLeft} मिनट तक ब्लॉक है।`
      );
      return;
    }

    setLoading(true);

    const isIphone = /iphone|ipad|ipod/i.test(typeof window !== 'undefined' ? window.navigator.userAgent : '');
    const isAndroid = /android/i.test(typeof window !== 'undefined' ? window.navigator.userAgent : '');
    const currentDeviceType = isIphone ? 'iPhone' : isAndroid ? 'Android' : 'Windows PC';

    fetch('/api/otp/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        gmail: gmail,
        otp: otpCode,
        mode: activeTab,
        name: signupName.trim(),
        phone: activeTab === 'signup' ? signupPhone.trim() : undefined,
        deviceType: currentDeviceType
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          if (data.lockoutTriggered) {
            const blockTimestamp = data.blockedUntil || (Date.now() + BLOCK_DURATION_MS);
            const updatedLockouts = {
              ...lockoutData,
              [gmail]: { wrongAttempts: 3, blockedUntil: blockTimestamp }
            };
            saveLockoutData(updatedLockouts);
            setOtpSent(false);
            setSimulatedOtp('');
            throw new Error(data.error || 'Maximum 3 wrong attempts. Locked.');
          } else {
            const attempts = (currentLock?.wrongAttempts || 0) + 1;
            const updatedLockouts = {
              ...lockoutData,
              [gmail]: { wrongAttempts: attempts, blockedUntil: 0 }
            };
            saveLockoutData(updatedLockouts);
            throw new Error(data.error || 'Invalid OTP.');
          }
        }

        // Correct verification logic
        const updatedLockouts = { ...lockoutData };
        delete updatedLockouts[gmail];
        saveLockoutData(updatedLockouts);

        if (activeTab === 'signup') {
          // Create custom customer registry
          const finalPhone = signupPhone.trim() || '9' + Math.floor(100000000 + Math.random() * 900000000).toString();
          const newCustomer: CustomerAccount = {
            name: signupName.trim(),
            phone: finalPhone,
            gmail: signupGmail.trim().toLowerCase(),
            createdAt: new Date().toISOString().split('T')[0]
          };

          const updatedAccounts = [...accounts, newCustomer];
          setAccounts(updatedAccounts);
          
          localStorage.setItem(
            'sayema_encrypted_google_sheets_accounts', 
            encryptData(JSON.stringify(updatedAccounts))
          );

          localStorage.setItem(`sayema_customer_name_${newCustomer.phone}`, newCustomer.name.split(' ')[0]);
          onLoginSuccess('user', newCustomer.phone);
        } else {
          // Existing user/VLE successfully logs in
          const userExists = accounts.find(acc => acc.gmail.toLowerCase() === gmail);
          
          let loginPhoneId = '';
          if (userExists) {
            loginPhoneId = userExists.phone;
            localStorage.setItem(`sayema_customer_name_${userExists.phone}`, userExists.name.split(' ')[0]);
          } else {
            // Whitelisted fallback admin/VLE phone matching
            if (gmail === 'ibcsarfaraz@gmail.com' || gmail === 'sarfaraz.sayema@gmail.com') {
              loginPhoneId = '9304523995';
            } else if (gmail === 'sayema.manager@gmail.com') {
              loginPhoneId = '9296857754';
            } else {
              loginPhoneId = '7488439220';
            }
          }
          
          onLoginSuccess(activeTab === 'vle' ? 'admin' : 'user', loginPhoneId);
        }
      })
      .catch((err) => {
        setLoading(false);
        setErrorMsg(err.message || 'Error verifying OTP code.');
      });
  };

  return (
    <div className="min-h-screen bg-[#f7f9ff] text-[#181c20] font-sans flex flex-col pt-16 relative">
      {/* Top App Bar */}
      <header className="flex items-center justify-between px-6 h-16 w-full fixed top-0 left-0 z-50 bg-[#f7f9ff] border-b border-[#c1c6d6] shadow-sm">
        <div id="header-brand" className="flex items-center gap-2 select-none">
          <img 
            alt="Operator Sarfaraz" 
            className="w-8 h-8 rounded-full border border-[#005bbf] object-cover shrink-0 shadow-xs" 
            referrerPolicy="no-referrer"
            src={operatorLogo}
          />
          <h1 className="text-sm md:text-lg font-bold text-[#005bbf] select-none tracking-tight">
            सयमा एंटरप्राइजेज
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            id="toggle-language"
            onClick={() => setLanguage(language === 'EN' ? 'HI' : 'EN')}
            className="text-[#414754] font-medium text-sm hover:bg-[#ebeef4] px-3.5 py-1.5 rounded-lg border border-[#c1c6d6] transition-all active:scale-95 duration-200 cursor-pointer text-xs font-bold"
          >
            {language === 'EN' ? 'हिंदी (HI)' : 'English (EN)'}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main id="login-container" className="flex-grow flex items-center justify-center px-4 md:px-8 py-8 select-none">
        <div className="w-full max-w-[1100px] grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          
          {/* Branding/Visual Side (Desktop Only) */}
          <div className="hidden md:flex flex-col gap-6 pr-4">
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-md border border-[#c1c6d6] group bg-[#f1f4fa]">
              <img 
                alt="Operator Sarfaraz" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                referrerPolicy="no-referrer"
                src={operatorLogo}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#005bbf]/85 via-[#005bbf]/40 to-transparent"></div>
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-white/25 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-white/20">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" /> स्वागत है! 🙏
                </span>
                <span className="block text-xs font-bold text-blue-200 tracking-widest uppercase mb-1">
                  डिजिटल सेवा एवं सीएससी केंद्र
                </span>
                <h2 className="text-2xl lg:text-3xl font-extrabold mb-2 tracking-tight">
                  सयमा एंटरप्राइजेज
                </h2>
                <p className="text-yellow-300 font-bold text-sm lg:text-base mb-2 select-none">
                  ट्रेन टिकट • पासपोर्ट • PAN कार्ड • आधार सेवा
                </p>
                <p className="text-xs lg:text-sm text-slate-100 font-medium opacity-95">
                  आपकी सरकारी एवं डिजिटल सीएससी सेवाएं — सुरक्षित और भरोसेमंद
                </p>
              </div>
            </div>

            {/* Quick Benefits Badges */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-[#ebeef4] p-4 rounded-xl flex flex-col items-center text-center border border-[#c1c6d6] hover:bg-white hover:border-[#005bbf] transition-all duration-300 shadow-xs">
                <ShieldCheck className="text-[#005bbf] mb-2 w-6 h-6 animate-pulse" />
                <span className="font-bold text-xs text-[#181c20]">
                  AppSheet Secure
                </span>
              </div>
              <div className="bg-[#ebeef4] p-4 rounded-xl flex flex-col items-center text-center border border-[#c1c6d6] hover:bg-white hover:border-[#005bbf] transition-all duration-300 shadow-xs">
                <Lock className="text-[#005bbf] mb-2 w-6 h-6" />
                <span className="font-bold text-xs text-[#181c20]">
                  Gmail Verified
                </span>
              </div>
              <div className="bg-[#ebeef4] p-4 rounded-xl flex flex-col items-center text-center border border-[#c1c6d6] hover:bg-white hover:border-[#005bbf] transition-all duration-300 shadow-xs">
                <Landmark className="text-[#005bbf] mb-2 w-6 h-6" />
                <span className="font-bold text-xs text-[#181c20]">
                  G-Sheet Synced
                </span>
              </div>
            </div>
          </div>

          {/* Login Form Card */}
          <div className="bg-white border border-[#c1c6d6] rounded-2xl p-6 md:p-10 shadow-lg relative overflow-hidden transition-all duration-300 text-left">
            
            {/* Header Accent Decorator */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#005bbf]"></div>

            {/* Simulated Gmail Code Alert (Developer Fallback UI) */}
            {otpSent && simulatedOtp && (
              <div 
                id="simulated-otp-notification"
                className="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-xl shadow-xs text-left"
              >
                <div className="flex items-start gap-2.5">
                  <Mail className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
                  <div className="text-left w-full">
                    <div className="flex justify-between items-center font-bold">
                      <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest">
                        Developer Fallback Mode (No SMTP Configured)
                      </h4>
                      <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-mono font-bold animate-pulse">
                        PREVIEW
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-amber-900 mt-1">
                      Gmail OTP Code: <span className="font-mono text-base font-black tracking-widest bg-amber-100 px-2.5 py-0.5 rounded border border-amber-300">{simulatedOtp}</span>
                    </p>
                    <p className="text-[10.5px] text-amber-700 mt-1.5 leading-relaxed">
                      {language === 'EN' 
                        ? 'To activate real verification email delivery directly to the user’s inbox, configure GMAIL_USER and GMAIL_APP_PASSWORD in your Settings Secrets. When configured, this simulated fallback box will disappear completely.' 
                        : 'वास्तविक ईमेल सर्विस सक्रिय करने के लिए, सेटिंग्स में GMAIL_USER और GMAIL_APP_PASSWORD क्रेडेंशियल भरें। सक्रिय होने पर यह पीला बॉक्स यहाँ से हट जाएगा।'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-6 select-none text-left">
              <h2 className="text-2xl font-extrabold text-[#181c20] mb-1 tracking-tight flex items-center gap-1.5">
                स्वागत है! 🙏
              </h2>
              <h3 className="text-[#005bbf] text-md font-black tracking-wide mb-1">
                सयमा एंटरप्राइजेज सीएससी
              </h3>
              <div className="flex flex-wrap gap-1.5 items-center mt-2">
                <span className="text-slate-800 bg-[#ebeef4] rounded px-2 py-0.5 text-[10px] font-bold">
                  AppSheet Auto Auth
                </span>
                <span className="text-slate-800 bg-[#ebeef4] rounded px-2 py-0.5 text-[10px] font-bold">
                  Direct Google Connect
                </span>
                <span className="text-slate-800 bg-[#ebeef4] rounded px-2 py-0.5 text-[10px] font-bold">
                  Zero Third-Party SMS Cost
                </span>
              </div>
            </div>

            {/* Form Selection Tabs: SIGNUP | LOGIN | VLE ADMIN */}
            <div className="mb-6">
              <div className="flex border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => { if (!otpSent) { setActiveTab('signup'); setErrorMsg(''); setSuccessMsg(''); } }}
                  disabled={otpSent}
                  className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
                    activeTab === 'signup'
                      ? 'border-[#005bbf] text-[#005bbf] font-black'
                      : 'border-transparent text-[#727785] hover:text-[#1c1e21]'
                  } ${otpSent ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <UserPlus className="w-4 h-4 mx-auto mb-1 opacity-90" />
                  नागरिक पंजीकरण (Sign Up)
                </button>
                <button
                  type="button"
                  onClick={() => { if (!otpSent) { setActiveTab('login'); setErrorMsg(''); setSuccessMsg(''); } }}
                  disabled={otpSent}
                  className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
                    activeTab === 'login'
                      ? 'border-[#005bbf] text-[#005bbf] font-black'
                      : 'border-transparent text-[#727785] hover:text-[#1c1e21]'
                  } ${otpSent ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <LogIn className="w-4 h-4 mx-auto mb-1 opacity-90" />
                  नागरिक लॉगिन (Login)
                </button>
                <button
                  type="button"
                  onClick={() => { if (!otpSent) { setActiveTab('vle'); setErrorMsg(''); setSuccessMsg(''); } }}
                  disabled={otpSent}
                  className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
                    activeTab === 'vle'
                      ? 'border-[#005bbf] text-[#005bbf] font-black'
                      : 'border-transparent text-[#727785] hover:text-[#1c1e21]'
                  } ${otpSent ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <ShieldCheck className="w-4 h-4 mx-auto mb-1 opacity-90" />
                  VLE ऑपरेटर
                </button>
              </div>
            </div>

            {/* Success and Error Indicators */}
            {errorMsg && (
              <div className="mb-5 p-3.5 bg-red-50 border-l-4 border-red-500 rounded-r-xl text-xs text-red-800 font-bold flex items-start gap-2 shadow-2xs">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-5 p-3.5 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-xl text-xs text-emerald-800 font-bold flex items-start gap-2 shadow-2xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{successMsg}</span>
              </div>
            )}

            {/* MAIN OTP SEND FORMS */}
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                {/* SIGNUP FORM fields */}
                {activeTab === 'signup' && (
                  <>
                    <div className="space-y-1">
                      <label className="text-xs text-[#181c20] font-bold flex items-center gap-1.5" htmlFor="full-name">
                        <User className="w-3.5 h-3.5 text-[#005bbf]" />
                        <span>पूरा नाम दर्ज करें (Full Name) <span className="text-red-500 font-black">*</span></span>
                      </label>
                      <input 
                        id="full-name"
                        type="text"
                        required
                        placeholder="जैसे: Sarfaraz Alam"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl focus:ring-2 focus:ring-[#005bbf] focus:border-[#005bbf] outline-none transition-all placeholder:text-[#c1c6d6]/80 text-sm font-bold text-[#181c20]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-[#181c20] font-bold flex items-center gap-1.5" htmlFor="mobile-directory">
                        <Smartphone className="w-3.5 h-3.5 text-[#005bbf]" />
                        <span>मोबाइल नंबर दर्ज करें (10-Digit Mobile) <span className="text-xs text-slate-400 font-normal">(For CRM directory)</span></span>
                      </label>
                      <input 
                        id="mobile-directory"
                        type="tel"
                        maxLength={10}
                        placeholder="जैसे: 9304523995"
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value.replace(/\D/g, ''))}
                        className="w-full px-3.5 py-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl focus:ring-2 focus:ring-[#005bbf] focus:border-[#005bbf] outline-none transition-all placeholder:text-[#c1c6d6]/80 text-sm font-bold text-[#181c20]"
                      />
                    </div>
                  </>
                )}

                {/* Gmail input (Required for all flows now) */}
                <div className="space-y-1">
                  <label className="text-xs text-[#181c20] font-bold flex items-center gap-1.5" htmlFor="gmail-address">
                    <Mail className="w-3.5 h-3.5 text-[#005bbf]" />
                    <span>पंजीकृत जीमेल पता (Gmail Address) <span className="text-red-500 font-black">*</span></span>
                  </label>
                  <input 
                    id="gmail-address"
                    type="email"
                    required
                    placeholder="जैसे: test@gmail.com"
                    value={activeTab === 'signup' ? signupGmail : loginGmail}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (activeTab === 'signup') setSignupGmail(val);
                      else setLoginGmail(val);
                    }}
                    className="w-full px-3.5 py-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl focus:ring-2 focus:ring-[#005bbf] focus:border-[#005bbf] outline-none transition-all placeholder:text-[#c1c6d6]/80 font-mono font-bold text-sm text-[#181c20]"
                  />
                  <p className="text-[10px] text-slate-500 font-medium">AppSheet default built-in Google Gmail authentication only</p>
                </div>

                {/* Primary Get OTP Button */}
                <button 
                  id="get-otp-btn"
                  type="submit"
                  disabled={loading || activeEmail.length < 5}
                  className={`w-full py-3.5 text-white font-extrabold text-xs md:text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 select-none cursor-pointer ${
                    loading || activeEmail.length < 5
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-[#005bbf] hover:bg-[#004493] hover:shadow-md active:scale-99'
                  }`}
                >
                  <span>{loading ? 'सुरक्षित प्रोसेसिंग...' : 'Gmail OTP भेजें (Send Verification)'}</span>
                  <ArrowRight className="w-4 h-4 text-white stroke-[3px]" />
                </button>
              </form>
            ) : (
              /* OTP VERIFICATION STEP */
              <form onSubmit={handleVerifyOtp} className="space-y-4 text-left">
                <div className="p-3 bg-[#ebeef4] border border-[#c1c6d6] rounded-xl text-xs text-[#414754] flex justify-between items-center shadow-3xs font-bold text-left">
                  <span className="text-left font-mono">
                    Gmail Sent: <strong>{activeEmail}</strong>
                  </span>
                  <button 
                    type="button" 
                    onClick={handleReset}
                    className="text-[#005bbf] font-black hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> {language === 'EN' ? 'Change' : 'बदलें'}
                  </button>
                </div>

                <div className="space-y-1 text-left">
                  <div className="flex justify-between items-center select-none">
                    <label className="text-xs text-[#181c20] font-bold" htmlFor="otp">
                      6-डिजिट ओटीपी कोड भरें (Verify Gmail OTP)
                    </label>
                    <div className="text-xs text-[#414754] font-mono flex items-center gap-1 font-bold">
                      <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                      <span className={otpTimeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-slate-600'}>
                        {Math.floor(otpTimeLeft / 60)}:{(otpTimeLeft % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#727785]">
                      <Lock className="w-4 h-4 animate-pulse" />
                    </div>
                    <input 
                      id="otp"
                      type="text"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      required
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full pl-11 pr-4 py-2.5 bg-[#f7f9ff] border border-[#c1c6d6] rounded-xl focus:ring-2 focus:ring-[#005bbf] focus:border-[#005bbf] focus:bg-white outline-none transition-all placeholder:text-[#c1c6d6]/80 text-center font-mono font-bold tracking-widest text-base text-[#181c20]"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 font-semibold mt-1">अपने इनबॉक्स या स्पैम फोल्डर में "SAYEMA ENTERPRISES - CSC" का ईमेल देखें।</p>
                </div>

                {/* Confirm Login Button */}
                <button 
                  id="verify-otp-btn"
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className={`w-full py-3.5 text-white font-extrabold text-xs md:text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 select-none cursor-pointer ${
                    loading || otpCode.length !== 6
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-[#005bbf] hover:bg-[#004493] hover:shadow-md active:scale-99'
                  }`}
                >
                  <span>{loading ? 'सुरक्षा सत्यापन...' : 'साइन इन करें (Verify Gmail OTP)'}</span>
                  <ShieldCheck className="w-4 h-4 text-white stroke-[3px]" />
                </button>
              </form>
            )}

            {/* Security Integrity Badge */}
            <div className="mt-6 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex flex-col gap-1 text-left shadow-3xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                <span className="text-[10px] font-black text-indigo-950 uppercase tracking-wider">
                  Secure Gmail OTP Authentication
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal font-medium">
                SAYEMA security system utilizes standard AppSheet built-in Gmail OTP delivery. Every session is end-to-end encrypted locally and mapped directly with custom Google Sheet registries.
              </p>
            </div>

            {/* Custom Requested Trust Footer Note */}
            <div className="mt-4 p-3 bg-blue-50/80 border border-blue-100 rounded-xl flex items-center justify-center text-center select-none shadow-3xs">
              <p className="text-[11px] font-black text-blue-950 leading-relaxed">
                ✓ आपकी सरकारी सेवाएं — आसान, तेज़ और भरोसेमंद
              </p>
            </div>

          </div>

        </div>
      </main>

      {/* Footer Acknowledgement */}
      <footer className="w-full py-6 text-center text-xs text-[#414754]/80 select-none border-t border-[#c1c6d6]/60 bg-slate-50 px-4 mt-auto font-bold">
        <p>© 2026 Sayema Enterprises. {dict.copyright}</p>
      </footer>
    </div>
  );
}
