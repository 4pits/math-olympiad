import React from 'react';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { User } from '../types';
import { Lock, X } from 'lucide-react';

interface LoginRequiredModalProps {
    onLogin: (user: User) => void;
    onClose: () => void;
}

export const LoginRequiredModal: React.FC<LoginRequiredModalProps> = ({ onLogin, onClose }) => {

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

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="text-center">
                    <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock size={32} className="text-brand-600" />
                    </div>

                    <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">
                        Sign In Required
                    </h2>
                    <p className="text-gray-500 mb-6">
                        Please sign in to start practicing and track your progress across sessions.
                    </p>

                    <div className="flex justify-center mb-4">
                        <GoogleLogin
                            onSuccess={handleLoginSuccess}
                            onError={() => {
                                console.log('Login Failed');
                            }}
                            theme="filled_blue"
                            size="large"
                            text="signin_with"
                            shape="pill"
                        />
                    </div>

                    <p className="text-xs text-gray-400">
                        Your progress will be saved automatically
                    </p>
                </div>
            </div>
        </div>
    );
};
