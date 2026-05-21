/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import { Role, Language } from './types';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const savedLang = localStorage.getItem('sayema_language');
    return (savedLang as Language) || 'EN';
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('sayema_is_logged_in') === 'true';
  });

  const [userRole, setUserRole] = useState<Role>(() => {
    return (localStorage.getItem('sayema_user_role') as Role) || 'user';
  });

  const [userPhone, setUserPhone] = useState<string>(() => {
    return localStorage.getItem('sayema_user_phone') || '';
  });

  const handleLoginSuccess = (role: Role, phone: string) => {
    setUserRole(role);
    setUserPhone(phone);
    setIsLoggedIn(true);
    localStorage.setItem('sayema_is_logged_in', 'true');
    localStorage.setItem('sayema_user_role', role);
    localStorage.setItem('sayema_user_phone', phone);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole('user');
    setUserPhone('');
    localStorage.removeItem('sayema_is_logged_in');
    localStorage.removeItem('sayema_user_role');
    localStorage.removeItem('sayema_user_phone');
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('sayema_language', lang);
  };

  if (!isLoggedIn) {
    return (
      <LoginScreen 
        language={language}
        setLanguage={handleSetLanguage}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <Dashboard 
      userRole={userRole}
      userPhone={userPhone}
      language={language}
      setLanguage={handleSetLanguage}
      onLogout={handleLogout}
    />
  );
}

