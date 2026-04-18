'use client';
import { useState, useEffect } from "react";
import { 
  X, 
  Link, 
  Copy, 
  Check, 
  Share2, 
  Globe, 
  Clipboard, 
  Loader2, 
  AlertCircle 
} from "lucide-react";

interface MeetingLinkModalProps {
  showLink: boolean;
  setShowLink: (show: boolean) => void;
  meetingLink: string;
  allowLinkSharing?: boolean;
}

export default function MeetingLinkModal({
  showLink,
  setShowLink,
  meetingLink,
  allowLinkSharing = true,
}: MeetingLinkModalProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [currentLink, setCurrentLink] = useState(meetingLink);

  // Fix: Jab modal khule, to browser ka actual link (Ngrok wala) utha lo
  useEffect(() => {
    if (showLink && typeof window !== 'undefined') {
      setCurrentLink(window.location.href);
    } else {
      setCurrentLink(meetingLink);
    }
  }, [showLink, meetingLink]);

  const copyLink = async () => {
    try {
      setIsLoading(true);
      setCopyError(false);
      await navigator.clipboard.writeText(currentLink);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      setCopyError(true);
      setTimeout(() => setCopyError(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Meeting',
          url: currentLink,
        });
      } catch (error) {
        // Fallback to copy
        copyLink();
      }
    } else {
      copyLink();
    }
  };

  if (!showLink) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in zoom-in duration-300">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl w-full max-w-lg p-8 space-y-6 shadow-2xl border border-white/30 animate-in slide-in-from-bottom-4 duration-300 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-xl">
              <Link className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-black text-2xl bg-gradient-to-r from-gray-900 via-gray-800 to-emerald-700 bg-clip-text text-transparent tracking-tight">
                Meeting Link
              </h3>
              <p className="text-sm text-gray-600 font-medium">Share this link with participants</p>
            </div>
          </div>
          <button
            onClick={() => setShowLink(false)}
            className="p-2 hover:bg-gray-100 rounded-2xl transition-all duration-200 group -m-2"
          >
            <X className="w-6 h-6 text-gray-500 group-hover:text-gray-700 transition-colors" />
          </button>
        </div>

        {/* Link Display */}
        <div className="space-y-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-emerald-200 shadow-xl group-hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Meeting URL</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-2xs font-mono text-gray-500 truncate" title={currentLink}>
                      {currentLink}
                    </span>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
              </div>
              
              {/* Copy Button */}
              <button
                onClick={copyLink}
                disabled={isLoading}
                className={`w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl font-semibold text-sm transition-all duration-300 shadow-lg hover:shadow-xl active:scale-95 focus:outline-none focus:ring-4 focus:ring-emerald-500/30 ${
                  isCopied
                    ? 'bg-emerald-600 text-white shadow-emerald-500/25'
                    : isLoading
                    ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 shadow-emerald-500/25'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isCopied ? (
                  <>
                    <Check className="w-5 h-5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Clipboard className="w-5 h-5" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={shareLink}
              className="group relative p-4 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center gap-2 font-semibold"
            >
              <Share2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-sm">Share</span>
              <div className="absolute inset-0 bg-white/20 rounded-2xl scale-0 group-hover:scale-100 transition-transform origin-center duration-300"></div>
            </button>
            
            <button
              onClick={copyLink}
              disabled={isLoading}
              className="group relative p-4 rounded-2xl bg-gradient-to-r from-orange-500 to-yellow-600 text-white hover:from-orange-600 hover:to-yellow-700 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center gap-2 font-semibold"
            >
              <Copy className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-sm">Quick Copy</span>
              <div className="absolute inset-0 bg-white/20 rounded-2xl scale-0 group-hover:scale-100 transition-transform origin-center duration-300"></div>
            </button>
          </div>

          {copyError && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl animate-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span className="text-sm text-red-800 font-medium">Failed to copy. Please try again.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Link is active</span>
          </div>
          <button
            onClick={() => setShowLink(false)}
            className="px-6 py-3 text-gray-700 font-semibold hover:bg-gray-100 rounded-2xl transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow-md"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
