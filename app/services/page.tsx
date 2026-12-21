"use client"
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import {
  Phone,
  Video,
  Languages,
  Send,
  MonitorUp,
  AudioLines,
  ArrowUpRight,
  Globe2,
  Zap,
  Network,
  ShieldCheck,
  MessageCircle,
  Mic2,
  FileUp,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const Page = () => {
     const [year, setYear] = useState("2026");
    
      useEffect(() => {
        const settingData =()=>setYear(String(new Date().getFullYear()));
        settingData();
      }, []);
  const services = [
    {
      icon: Phone,
      title: "Audio Calling",
      tag: "Real-time Communication",
      description:
        "Connect with people through real-time voice conversations. Create a communication room and invite others to join.",
      points: [
        "Browser-based audio communication",
        "Room-based calling",
        "Real-time voice transmission",
      ],
      color: "blue",
    },
    {
      icon: Video,
      title: "Video Calling",
      tag: "Face-to-Face Connection",
      description:
        "Bring conversations closer with real-time video communication. Interact with people regardless of their physical location.",
      points: [
        "Live video communication",
        "Audio and video controls",
        "Interactive meeting rooms",
      ],
      color: "purple",
    },
    {
      icon: Languages,
      title: "Multilingual Communication",
      tag: "Our Bigger Vision",
      description:
        "We are developing a real-time multilingual communication experience that aims to translate conversations between different languages while preserving the original speaker's voice identity(emotions).",
      points: [
        "Two-way language translation vision",
        "Real-time speech processing",
        "Voice identity preservation research",
      ],
      color: "cyan",
    },
    {
      icon: Send,
      title: "Peer-to-Peer File Sharing",
      tag: "Direct Device Transfer",
      description:
        "Transfer files between connected devices using WebRTC DataChannels. File data travels directly between peers instead of being uploaded to the application server.",
      points: [
        "Direct peer-to-peer transfers",
        "Bi-directional sharing",
        "Transfer progress tracking",
      ],
      color: "emerald",
    },
    {
      icon: MonitorUp,
      title: "Screen Sharing",
      tag: "Collaborate Together",
      description:
        "Share your screen during communication sessions to demonstrate, explain, and collaborate with other participants.",
      points: [
        "Real-time screen broadcasting",
        "Session-based sharing",
        "Integrated calling experience",
      ],
      color: "orange",
    },
  ];

  const colorStyles: Record<string, string> = {
    blue: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    purple: "bg-purple-500/15 text-purple-400 border-purple-500/20",
    cyan: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
    emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    orange: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  };

  return (
    <main className="min-h-screen w-full bg-zinc-950 text-white overflow-x-hidden">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* HERO */}
        <section className="relative py-20 sm:py-28 text-center overflow-hidden">
          <div className="absolute w-80 h-80 bg-blue-600/10 blur-[110px] rounded-full top-0 left-1/2 -translate-x-1/2 pointer-events-none" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-xs sm:text-sm font-medium mb-7">
              <Sparkles size={15} />
              What Voiceaura Offers
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
              Communication,
              <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-blue-500 to-cyan-400">
                Without Boundaries.
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-zinc-400 leading-relaxed mt-7">
              From real-time audio and video calls to direct
              peer-to-peer file sharing and multilingual
              communication, Voiceaura brings essential
              communication experiences together.
            </p>

            <a
              href="#our-services"
              className="inline-flex items-center gap-2 mt-9 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all text-sm font-semibold"
            >
              Explore Our Services
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>

        {/* SERVICES */}
        <section id="our-services" className="py-14 sm:py-20 border-t border-zinc-800">

          <div className="mb-10 sm:mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
              Our Services
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Everything starts with connection.
            </h2>

            <p className="text-sm sm:text-base text-zinc-400 mt-3 max-w-2xl leading-relaxed">
              Explore the communication tools and experiences
              that make up the Voiceaura platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <article
                  key={index}
                  className={`group p-6 sm:p-8 rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 hover:border-zinc-700 transition-all ${
                    index === 2 ? "md:col-span-2" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className={`w-12 h-12 shrink-0 rounded-xl border flex items-center justify-center ${colorStyles[service.color]}`}>
                      <Icon size={24} />
                    </div>

                    <span className="text-[10px] sm:text-xs text-zinc-500 uppercase tracking-wider text-right">
                      {service.tag}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-semibold mt-6">
                    {service.title}
                  </h3>

                  <p className="text-sm text-zinc-400 leading-relaxed mt-3 max-w-2xl">
                    {service.description}
                  </p>

                  <div className={`grid grid-cols-1 ${index === 2 ? "sm:grid-cols-3" : ""} gap-3 mt-6`}>
                    {service.points.map((point, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 text-xs sm:text-sm text-zinc-400"
                      >
                        <span className="text-blue-400">✓</span>
                        {point}
                      </div>
                    ))}
                  </div>

                </article>
              );
            })}

          </div>
        </section>

        {/* TRANSLATION HIGHLIGHT */}
        <section className="py-12 sm:py-16">
          <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-linear-to-br from-blue-950/40 via-zinc-900 to-zinc-950 p-7 sm:p-12">

            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-blue-500/10 blur-[100px]" />

            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-10 items-center">

              <div>
                <div className="flex items-center gap-2 text-blue-400 mb-5">
                  <AudioLines size={22} />
                  <span className="text-xs font-semibold uppercase tracking-widest">
                    Beyond Traditional Calling
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
                  Language should never be a barrier to connection.
                </h2>

                <p className="text-sm text-zinc-400 leading-relaxed mt-5">
                  Our multilingual communication vision focuses
                  on making conversations between people speaking
                  different languages feel natural.
                </p>

                <p className="text-sm text-zinc-400 leading-relaxed mt-3">
                  We are exploring real-time speech translation
                  combined with speaker voice identity preservation,
                  aiming to make translated conversations sound
                  more familiar and personal.
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6 sm:p-8">

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center">
                    <Mic2 size={21} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Speaker A</p>
                    <p className="text-xs text-zinc-500">Original language</p>
                  </div>
                </div>

                <div className="my-7 flex justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <AudioLines className="text-blue-400" size={30} />
                    <div className="px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400">
                      Real-time translation vision
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-purple-500/15 text-purple-400 flex items-center justify-center">
                    <Languages size={21} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Speaker B</p>
                    <p className="text-xs text-zinc-500">Translated language</p>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-16 sm:py-20 border-t border-zinc-800">

          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
              Technology
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold">
              Powered by real-time technology.
            </h2>
            <p className="text-sm text-zinc-400 mt-4 max-w-xl mx-auto">
              We combine modern web technologies to create
              seamless communication experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
              <Network size={25} className="text-blue-400 mb-5" />
              <h3 className="font-semibold text-lg">
                WebRTC Connectivity
              </h3>
              <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                Enables real-time communication and direct
                peer-to-peer data transfer between devices.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
              <Zap size={25} className="text-purple-400 mb-5" />
              <h3 className="font-semibold text-lg">
                Real-time Signaling
              </h3>
              <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                Helps participants discover each other and
                establish communication sessions.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
              <ShieldCheck size={25} className="text-emerald-400 mb-5" />
              <h3 className="font-semibold text-lg">
                Connected Experiences
              </h3>
              <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                Designed to bring calling, sharing, and
                collaboration into a unified platform.
              </p>
            </div>

          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-20 text-center">
          <div className="max-w-3xl mx-auto rounded-3xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 p-8 sm:p-12">

            <div className="w-14 h-14 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto mb-6">
              <Globe2 size={28} />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold">
              Ready to experience
              <span className="block text-blue-400 mt-2">
                Voiceaura?
              </span>
            </h2>

            <p className="text-sm text-zinc-400 mt-4 max-w-xl mx-auto leading-relaxed">
              Start communicating, connect with others, and
              experience a more connected way of sharing.
            </p>

            <Link
              href="/"
              className="inline-flex items-center gap-2 mt-8 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all text-sm font-semibold"
            >
              Get Started
              <ArrowUpRight size={17} />
            </Link>

          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-zinc-800 py-7 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="font-semibold text-sm">Voiceaura</span>

          <p className="text-xs text-zinc-600">
            One World. One Conversation.
          </p>

          <p className="text-xs text-zinc-600">
            © {year} Voiceaura. All rights reserved.
          </p>
        </footer>

      </div>
    </main>
  );
};

export default Page;
