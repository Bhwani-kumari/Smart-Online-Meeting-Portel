'use client';

import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Footer from "./Footer";

export default function Home() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  const faqs = [
    {
      question: "What is Smart Online Meeting Portal?",
      answer: "Smart Online Meeting Portal is a modern, web-based collaboration platform that enables high-quality video conferencing, real-time interaction, and secure meeting management without any downloads."
    },
    {
      question: "How can I create and join a meeting?",
      answer: "Once logged in, you can create a meeting instantly from your dashboard. To join, simply enter the unique meeting code or click on a shared invite link."
    },
    {
      question: "Do I need to install any software to join meetings?",
      answer: "No installation is required. Our platform works directly in your web browser, providing a seamless experience across all major operating systems."
    },
    {
      question: "Can I schedule meetings with a fixed time duration?",
      answer: "Yes, hosts can set specific time limits for meetings during creation to ensure discussions stay productive and on schedule."
    },
    {
      question: "Will the meeting end automatically after the set time?",
      answer: "Yes, our smart management system automatically concludes the session once the allocated time expires, helping manage resources efficiently."
    },
    {
      question: "Is real-time video and audio supported?",
      answer: "Absolutely. We offer high-definition video and low-latency audio to ensure that virtual interactions are as natural and effective as possible."
    },
    {
      question: "Can multiple users join the same meeting?",
      answer: "Yes, the portal supports multi-user conferencing, allowing teams to collaborate simultaneously in a secure virtual environment."
    },
    {
      question: "Is the platform secure for online meetings?",
      answer: "Security is our priority. We use enterprise-grade encryption and secure authentication protocols to protect your data and privacy."
    },
    {
      question: "Can I access meetings from mobile and desktop devices?",
      answer: "Yes, the portal is fully responsive and optimized for desktops, laptops, tablets, and smartphones."
    },
    {
      question: "What features are available during a meeting (chat, video, etc.)?",
      answer: "Participants have access to HD video, crystal-clear audio, live chat messaging, screen sharing, and interactive emoji reactions."
    },
  ];

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const heroImages = [
    "/pexels-tima-miroshnichenko-5685961.jpg",
    "/pexels-ling-app-387368942-14706195.jpg",
    "/pexels-gustavo-fring-6285272.jpg",
    "/istockphoto-2196433257-1024x1024.jpg",
  ];
  const [currentHeroImage, setCurrentHeroImage] = useState(0);
  const [greeting, setGreeting] = useState("✨ Welcome");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setCurrentHeroImage((prev) => (prev + 1) % heroImages.length);
    }, 3000);

    // Time-based greeting logic
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) setGreeting("🌅 Good Morning");
      else if (hour >= 12 && hour < 17) setGreeting("☀️ Good Afternoon");
      else if (hour >= 17 && hour < 22) setGreeting("🌙 Good Evening");
      else setGreeting("🌌 Good Night");
    };

    updateGreeting();
    const greetingInterval = setInterval(updateGreeting, 60000);

    return () => {
      clearInterval(timer);
      clearInterval(greetingInterval);
    };
  }, [heroImages.length]);

  const handleDashboardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isAuthenticated) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  };

  const handleStartMeetingClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isAuthenticated) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  };

  const handleLogoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    router.push("/login?mode=logout");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-950">
      <div className="max-w-7xl mx-auto">
        
        {/* Modern Navbar */}
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 lg:px-12 py-4 flex items-center justify-between bg-gradient-to-r from-emerald-600/10 via-blue-600/10 to-transparent backdrop-blur-xl border-b border-white/10">
          {/* Left Side: Greeting + User Name */}
          <div className="flex items-center">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-400 to-blue-500 p-0.5 shadow-lg">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
                    {session?.user?.name?.[0] || 'U'}
                  </div>
                </div>
                {mounted && (
                  <span 
                    key={greeting} 
                    className="text-white font-semibold tracking-wide hidden sm:block animate-in fade-in slide-in-from-left-10 duration-1000 ease-out"
                  >
                    <span className="inline-block animate-bounce mr-2">{greeting.split(' ')[0]}</span>
                    {greeting.split(' ').slice(1).join(' ')}, <span className="text-emerald-400">{session?.user?.name}</span>
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-white font-black text-xl tracking-tight">Meeting<span className="text-emerald-400">Pro</span></span>
              </div>
            )}
          </div>

          {/* Right Side: Auth Buttons */}
          <div className="flex flex-row space-x-3">
            <Link 
              href="/"
              className="group relative inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white bg-white/10 backdrop-blur-xl hover:bg-white/20 shadow-xl rounded-xl transition-all duration-300 border border-white/20 focus:outline-none"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Home
            </Link>
          {!isAuthenticated ? (
            <>
              <Link 
                href="/login"
                className="group relative inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white bg-blue-600/90 backdrop-blur-xl hover:bg-blue-700/90 shadow-xl hover:shadow-2xl rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 border border-blue-500/30 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
              >
                <svg className="w-4 h-4 mr-1.5 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Login
              </Link>
              
              <Link 
                href="/register"
                className="group relative inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white bg-purple-600/90 backdrop-blur-xl hover:bg-purple-700/90 shadow-xl hover:shadow-2xl rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 border border-purple-500/30 focus:outline-none focus:ring-2 focus:ring-purple-400/50"
              >
                <svg className="w-4 h-4 mr-1.5 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Register
              </Link>
            </>
          ) : (
            <>
              <Link 
                href="/dashboard"
                onClick={handleDashboardClick}
                className="group relative inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600/90 backdrop-blur-xl hover:bg-emerald-700/90 shadow-xl hover:shadow-2xl rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 border border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
              >
                <svg className="w-4 h-4 mr-1.5 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Dashboard
              </Link>

              <Link 
                href="/login"
                onClick={handleLogoutClick}
                className="group relative inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white bg-red-600/90 backdrop-blur-xl hover:bg-red-700/90 shadow-xl hover:shadow-2xl rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 border border-red-500/30 focus:outline-none focus:ring-2 focus:ring-red-400/50"
              >
                <svg className="w-4 h-4 mr-1.5 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </Link>
            </>
          )}
          </div>
        </nav>

        {/* Fullscreen Hero Section */}
        <section className="relative min-h-screen w-screen left-1/2 -translate-x-1/2 pt-20 overflow-hidden">
          <Image
            src={heroImages[currentHeroImage]}
            alt="Smart Meeting Portal"
            fill
            priority
            className="object-cover object-[center_40%] transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/20" />

          <div className="relative z-10 max-w-7xl mx-auto min-h-[calc(100vh-7rem)] flex flex-col justify-center">
            <div className="max-w-3xl">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6 drop-shadow-2xl">
                Smart Online <br />
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-300 to-blue-300">
                  Meeting Portal
                </span>
              </h1>

              <p className="text-lg sm:text-xl lg:text-2xl text-blue-100/95 max-w-2xl mb-8 leading-relaxed">
                Connect, collaborate, and celebrate from anywhere with secure and high-quality online meetings.
              </p>

              <Link
                href="/dashboard"
                onClick={handleStartMeetingClick}
                className="group inline-flex items-center px-8 py-4 sm:px-10 sm:py-5 text-lg sm:text-xl font-bold text-white bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-2xl rounded-2xl transition-all duration-500 border-2 border-emerald-400/40 focus:outline-none focus:ring-4 focus:ring-emerald-500/50"
              >
                <svg className="w-6 h-6 mr-3 group-hover:rotate-180 transition-transform duration-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>Start Meeting</span>
                <svg className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform duration-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

          </div>

          <div className="absolute left-1/2 -translate-x-1/2 bottom-8 z-10 flex gap-2">
            {heroImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentHeroImage(idx)}
                className={`h-2.5 rounded-full transition-all ${currentHeroImage === idx ? "w-8 bg-emerald-400" : "w-2.5 bg-white/70"}`}
                aria-label={`Show image ${idx + 1}`}
              />
            ))}
          </div>
        </section>
 
        <div className="text-center py-36 text-white">
          <h2 className="text-5xl font-black">Welcome to Smart Online Meeting Portal</h2>
          <p className="mt-4 text-3xl font-bold text-blue-400">Core features of the Smart Online Meeting Portal are now highlighted below for a better and more focused user experience.</p>
        </div>

        <section className="bg-slate-900/80 py-16 px-4 sm:px-8 lg:px-12 rounded-3xl mb-12">
          <h2 className="text-5xl font-black text-white text-center mb-12">How It Works: Simple, Secure, and Seamless</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 mb-12">
            <div className="rounded-3xl overflow-hidden border border-white/20 shadow-md">
              <Image src="/image1.png" alt="Face-to-Face Real-Time Meetings" width={1200} height={700} className="object-cover w-full h-full" />
            </div>
            <div>
              <h3 className="text-3xl font-black text-white mb-4">Face-to-Face Real-Time Meetings</h3>
              <p className="text-blue-200 text-lg leading-relaxed">
                Enable seamless, high-quality face-to-face communication through real-time video meetings directly in the browser. 
                Participants can connect instantly without any installations, ensuring smooth and uninterrupted collaboration. 
                The platform delivers crystal-clear video, low-latency audio, and a secure environment, making virtual interactions feel as natural and effective as in-person meetings.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 mb-12">
            <div className="order-2 lg:order-1">
              <h3 className="text-3xl font-black text-white mb-4">Live Collaboration & Interaction</h3>
              <p className="text-blue-200 text-lg leading-relaxed">
                Empower teams with dynamic real-time collaboration tools designed for modern virtual meetings. Engage through high-quality video, crystal-clear audio, and instant messaging, all synchronized for a smooth experience. Built for performance and reliability, the platform enables efficient communication, faster decisions, and truly interactive discussions.
              </p>
            </div>
            <div className="rounded-3xl overflow-hidden border border-white/20 shadow-md order-1 lg:order-2">
              <Image src="/image2.png" alt="Participant Monitoring" width={1200} height={700} className="object-cover w-full h-full" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8">
            <div className="rounded-3xl overflow-hidden border border-white/20 shadow-md">
              <Image src="/image3.png" alt="Audit-Ready Reporting" width={1200} height={700} className="object-cover w-full h-full" />
            </div>
            <div>
              <h3 className="text-3xl font-black text-white mb-4">Smart Time-Based Meeting Management</h3>
              <p className="text-blue-200 text-lg leading-relaxed">
               Take full control of your meetings with intelligent scheduling and automated time management. Set exact durations for each session, and the system will automatically start and end meetings as defined. This ensures punctuality, enhances productivity, and delivers a streamlined, hassle-free experience without the need for manual monitoring.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-slate-900/80 py-16 px-6 rounded-3xl mb-12 shadow-2xl border border-white/10">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-white text-3xl md:text-4xl font-bold text-center mb-10 drop-shadow-md">
              Frequently Asked Questions
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              {/* Left Side: Accordion */}
              <div className="space-y-4">
                {faqs.map((faq, idx) => (
                  <div 
                    key={idx}
                    className="bg-white rounded-xl p-5 cursor-pointer hover:shadow-md transition duration-300 group"
                    onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-gray-800 font-medium md:text-lg">
                        {faq.question}
                      </h3>
                      <span className={`text-xl font-bold transition-transform duration-300 ${openFaqIndex === idx ? 'rotate-45 text-blue-600' : 'text-green-600'}`}>
                        +
                      </span>
                    </div>
                    <div 
                      className={`grid transition-all duration-300 ease-in-out ${
                        openFaqIndex === idx ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-3">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Side: Image */}
              <div className="relative h-[400px] md:h-[500px] rounded-xl overflow-hidden shadow-2xl border-4 border-white/20">
                <Image 
                  src="/istockphoto-2196433257-1024x1024.jpg" 
                  alt="Professional Meeting Collaboration" 
                  fill 
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    </div>
  )
}
