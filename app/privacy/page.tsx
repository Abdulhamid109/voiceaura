"use client"
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import {
  ShieldCheck,
  Lock,
  Database,
  Globe,
  FileText,
  UserCheck,
  Mail,
  Eye,
  RefreshCw,
} from "lucide-react";

const Page = () => {
     const [year, setYear] = useState("2026");
    
      useEffect(() => {
        const settingData =()=>setYear(String(new Date().getFullYear()));
        settingData();
      }, []);
  const sections = [
    {
      icon: Database,
      title: "1. Information We Collect",
      content: [
        "Account information such as your name, email address, and authentication details.",
        "Information you provide while using Voiceaura's communication services.",
        "Technical information such as browser type, device information, and connection diagnostics where collected.",
      ],
    },
    {
      icon: Globe,
      title: "2. Audio and Video Communication",
      content: [
        "Voiceaura uses WebRTC technology to establish real-time audio and video connections between participants.",
        "Audio and video streams are transmitted during active communication sessions.",
        "Voiceaura's intended architecture supports direct peer-to-peer communication where network conditions allow.",
        "You should not assume that calls are end-to-end encrypted or never processed by infrastructure without verifying the actual implementation.",
      ],
    },
    {
      icon: FileText,
      title: "3. File Sharing",
      content: [
        "Voiceaura provides peer-to-peer file-sharing functionality using WebRTC DataChannels.",
        "File data is designed to travel directly between connected devices rather than through the application server.",
        "Signaling information may still be exchanged through the signaling server to establish connections.",
        "Users are responsible for ensuring that files they share are appropriate and intended for the recipient.",
      ],
    },
    {
      icon: Lock,
      title: "4. Data Security",
      content: [
        "We aim to use appropriate technical measures to protect information handled by the platform.",
        "WebRTC provides transport encryption for supported connections.",
        "Access to accounts and application resources should be protected through appropriate authentication and authorization mechanisms.",
        "No internet-based communication system can guarantee absolute security.",
      ],
    },
    {
      icon: Eye,
      title: "5. How We Use Information",
      content: [
        "To provide and maintain Voiceaura services.",
        "To authenticate users and manage communication sessions.",
        "To troubleshoot technical issues and improve platform performance.",
        "To maintain platform security and prevent misuse.",
      ],
    },
    {
      icon: UserCheck,
      title: "6. Your Privacy Choices",
      content: [
        "You should be able to review and update applicable account information.",
        "You can control microphone and camera permissions through your browser or device.",
        "You can choose whether to participate in a call or file-sharing session.",
        "You may request information about personal data handled by the platform through our designated contact channel.",
      ],
    },
    {
      icon: RefreshCw,
      title: "7. Changes to This Policy",
      content: [
        "This Privacy Policy may be updated as Voiceaura evolves.",
        "Any updated version will be published on this page with a revised effective date.",
        "We encourage users to review this page periodically.",
      ],
    },
  ];

  return (
    <main className="min-h-screen w-full bg-zinc-950 text-white overflow-x-hidden">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* HERO */}
        <section className="relative py-16 sm:py-24 text-center overflow-hidden">
          <div className="absolute w-80 h-80 bg-blue-600/10 blur-[110px] rounded-full top-0 left-1/2 -translate-x-1/2 pointer-events-none" />

          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto mb-6">
              <ShieldCheck size={32} />
            </div>

            <p className="text-xs sm:text-sm text-blue-400 font-medium tracking-widest uppercase mb-3">
              Your Privacy Matters
            </p>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              Privacy Policy
            </h1>

            <p className="max-w-2xl mx-auto text-sm sm:text-base text-zinc-400 mt-5 leading-relaxed">
              Transparency and trust are important to us.
              Learn how information may be collected, used,
              and handled while using Voiceaura.
            </p>

            <p className="text-xs text-zinc-600 mt-5">
              Effective date: December 21, 2026
            </p>
          </div>
        </section>

        {/* INTRO */}
        <section className="mb-10">
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5 sm:p-7">
            <div className="flex items-center gap-3 mb-3">
              <Lock className="text-blue-400" size={21} />
              <h2 className="font-semibold text-lg">
                Our Approach to Privacy
              </h2>
            </div>

            <p className="text-sm text-zinc-400 leading-relaxed">
              Voiceaura is an intelligent communication platform
              designed to bring people closer through real-time
              communication and file sharing. We recognize that
              communication can involve personal information,
              and we believe users should understand how their
              information is handled.
            </p>
          </div>
        </section>

        {/* POLICY SECTIONS */}
        <section className="space-y-4">
          {sections.map((section, index) => {
            const Icon = section.icon;

            return (
              <article
                key={index}
                className="p-5 sm:p-7 rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <Icon size={21} />
                  </div>

                  <h2 className="text-base sm:text-lg font-semibold">
                    {section.title}
                  </h2>
                </div>

                <ul className="space-y-3 pl-1">
                  {section.content.map((item, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm text-zinc-400 leading-relaxed"
                    >
                      <span className="text-blue-500 mt-1">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        {/* THIRD PARTY */}
        <section className="mt-5 p-5 sm:p-7 rounded-2xl border border-zinc-800 bg-zinc-900/50">
          <h2 className="font-semibold text-lg mb-3">
            8. Third-Party Services
          </h2>

          <p className="text-sm text-zinc-400 leading-relaxed">
            Voiceaura may rely on third-party infrastructure and
            services for authentication, hosting, connectivity,
            and application functionality. Those providers may
            process information according to their own privacy
            policies and applicable agreements.
          </p>
        </section>

        {/* CONTACT */}
        <section className="my-12 sm:my-16">
          <div className="rounded-3xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 p-7 sm:p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto mb-5">
              <Mail size={24} />
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold">
              Questions about your privacy?
            </h2>

            <p className="text-sm text-zinc-400 mt-3 max-w-lg mx-auto">
              If you have questions regarding this Privacy Policy
              or the handling of your information, contact the
              Voiceaura team.
            </p>

            <a
              href="mailto:voiceaura109@gmail.com"
              className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition-colors text-sm font-semibold"
            >
              Contact Us
              <Mail size={16} />
            </a>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-zinc-800 py-7 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="font-semibold text-sm">Voiceaura</span>
          <p className="text-xs text-zinc-600">
            One World. One Conversation.
          </p>
          <p className="text-xs text-zinc-600">
            © {year} Voiceaura
          </p>
        </footer>

      </div>
    </main>
  );
};

export default Page;
