import React from 'react';
import { Calculator, Star, Trophy, LogOut, Shield } from 'lucide-react';
import { GoogleLogin, googleLogout, CredentialResponse } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { User } from '../types';
import { isAdmin } from './AdminDashboard';

interface HeaderProps {
  totalStars: number;
  user: User | null;
  onLogin: (user: User) => void;
  onLogout: () => void;
  onAdminClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ totalStars, user, onLogin, onLogout, onAdminClick }) => {

  const handleLoginSuccess = (credentialResponse: CredentialResponse) => {
    if (credentialResponse.credential) {
      try {
        const decoded: any = jwtDecode(credentialResponse.credential);
        const newUser: User = {
          name: decoded.name,
          email: decoded.email,
          picture: decoded.picture
        };
        onLogin(newUser);
      } catch (error) {
        console.error("Login Failed: Could not decode JWT", error);
      }
    }
  };

  const handleLogout = () => {
    googleLogout();
    onLogout();
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-brand-600 p-2 rounded-lg text-white hidden xs:block">
            <Calculator size={24} />
          </div>
          <span className="text-xl sm:text-2xl font-display font-bold text-gray-800 tracking-tight">
            Math<span className="text-brand-600">Olympus</span>
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-1 bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full border border-yellow-200">
            <Star size={18} className="fill-yellow-500 text-yellow-500" />
            <span className="font-bold">{totalStars}</span>
            <span className="hidden md:inline text-xs font-semibold uppercase tracking-wide opacity-75">Stars</span>
          </div>

          {user ? (
            <div className="flex items-center gap-3 pl-2 border-l border-gray-100">
              <div className="flex items-center gap-2">
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-8 h-8 rounded-full border border-gray-200"
                />
                <span className="text-sm font-bold text-gray-700 hidden md:block max-w-[100px] truncate">
                  {user.name}
                </span>
              </div>
              {isAdmin(user.email) && onAdminClick && (
                <button
                  onClick={onAdminClick}
                  className="p-2 text-brand-500 hover:text-brand-700 hover:bg-brand-50 rounded-full transition-colors"
                  title="Admin Dashboard"
                >
                  <Shield size={18} />
                </button>
              )}
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                title="Log out"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="ml-2">
              <GoogleLogin
                onSuccess={handleLoginSuccess}
                onError={() => {
                  console.log('Login Failed');
                }}
                type="icon"
                shape="circle"
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
};