"use client";
import { useState, useEffect, useRef } from "react";
import { X, User, Mail, CheckCircle, Loader2, AlertCircle } from "lucide-react";

interface EditProfileModalProps {
  showEdit: boolean;
  setShowEdit: (show: boolean) => void;
  userName: string;
  userEmail: string;
  onSubmit: (name: string, email: string) => void;
}

export default function EditProfileModal({
  showEdit,
  setShowEdit,
  userName,
  userEmail,
  onSubmit,
}: EditProfileModalProps) {
  const [tempName, setTempName] = useState("");
  const [tempEmail, setTempEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const modalRef = useRef<HTMLDivElement>(null);

  // Reset form and populate with current values
  useEffect(() => {
    if (showEdit) {
      setTempName(userName);
      setTempEmail(userEmail);
      setErrors({});
    }
  }, [showEdit, userName, userEmail]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShowEdit(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setShowEdit]);

  const validateForm = (): boolean => {
    const newErrors: { name?: string; email?: string } = {};

    if (!tempName.trim()) {
      newErrors.name = "Name is required";
    } else if (tempName.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!tempEmail.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(tempEmail)) {
      newErrors.email = "Please enter a valid email";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await onSubmit(tempName.trim(), tempEmail.trim());
      setShowEdit(false);
    } catch (error) {
      console.error("Profile update failed:", error);
      setErrors({ name: "Failed to update profile", email: "" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!showEdit) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in zoom-in duration-200">
      <div
        ref={modalRef}
        className="bg-white/95 backdrop-blur-xl rounded-3xl w-full max-w-md p-8 space-y-6 shadow-2xl border border-white/20 animate-in slide-in-from-bottom-4 duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-2xl bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Edit Profile
              </h3>
              <p className="text-sm text-gray-500">Update your personal information</p>
            </div>
          </div>
          <button
            onClick={() => setShowEdit(false)}
            className="p-2 hover:bg-gray-100 rounded-2xl transition-all duration-200 group"
          >
            <X className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Field */}
          <div className="space-y-2">
            <label className="font-semibold text-gray-800 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              Full Name
            </label>
            <input
              type="text"
              className={`w-full px-4 py-4 rounded-2xl border-2 bg-white/50 backdrop-blur-sm shadow-inner transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 text-lg placeholder-gray-400 ${
                errors.name
                  ? "border-red-300 focus:border-red-400 focus:ring-red-500/20"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              value={tempName}
              onChange={(e) => {
                setTempName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: "" });
              }}
              placeholder="Enter your full name"
              disabled={isLoading}
            />
            {errors.name && (
              <p className="flex items-center gap-2 text-sm text-red-600 font-medium animate-pulse">
                <AlertCircle className="w-4 h-4" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <label className="font-semibold text-gray-800 flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-600" />
              Email Address
            </label>
            <input
              type="email"
              className={`w-full px-4 py-4 rounded-2xl border-2 bg-white/50 backdrop-blur-sm shadow-inner transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 text-lg placeholder-gray-400 ${
                errors.email
                  ? "border-red-300 focus:border-red-400 focus:ring-red-500/20"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              value={tempEmail}
              onChange={(e) => {
                setTempEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: "" });
              }}
              placeholder="your.email@example.com"
              disabled={isLoading}
            />
            {errors.email && (
              <p className="flex items-center gap-2 text-sm text-red-600 font-medium animate-pulse">
                <AlertCircle className="w-4 h-4" />
                {errors.email}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowEdit(false)}
              disabled={isLoading}
              className="flex-1 py-4 px-6 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 font-semibold rounded-2xl hover:from-gray-200 hover:to-gray-300 focus:outline-none focus:ring-4 focus:ring-gray-400/30 transition-all duration-200 shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || Object.keys(errors).length > 0}
              className="flex-1 py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 transition-all duration-200 shadow-xl hover:shadow-2xl active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin group-hover:animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

        {/* Footer Info */}
        <p className="text-xs text-gray-500 text-center">
          Your information is securely stored and encrypted
        </p>
      </div>
    </div>
  );
}
