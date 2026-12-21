"use client"
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import {
  Globe2,
  Languages,
  AudioLines,
  Video,
  Send,
  ShieldCheck,
  Zap,
  Network,
  ArrowUpRight,
  MessageCircle,
  Mic2,
  MonitorUp,
  Sparkles,
  HeartHandshake,
} from "lucide-react";
import Link from "next/link";

const Page = () => {
      const [year, setYear] = useState("2026");

  useEffect(() => {
    const settingData =()=>setYear(String(new Date().getFullYear()));
    settingData();
  }, []);

  const features = [
    {
      icon: Languages,
      title: "Real-time Language Translation",
      description:
        "Communicate across language barriers. Voiceaura is building toward real-time, two-way translated conversations that preserve the natural identity of the speaker.",
      color: "blue",
    },
    {
      icon: Video,
      title: "Audio & Video Calling",
      description:
        "Connect with people through real-time audio and video communication, wherever they are.",
      color: "purple",
    },
    {
      icon: Send,
      title: "Peer-to-Peer File Sharing",
      description:
        "Share files directly between connected devices using WebRTC DataChannels, without routing file data through our application server.",
      color: "emerald",
    },
    {
      icon: MonitorUp,
      title: "Screen Sharing",
      description:
        "Share your screen during conversations and collaborate with others in real time.",
      color: "orange",
    },
  ];

  const technologies = [
    "WebRTC",
    "Next.js",
    "React",
    "Node.js",
    "Socket.IO",
    "MongoDB",
    "TypeScript",
  ];

  return (
    <main className="min-h-screen w-full bg-zinc-950 text-white overflow-x-hidden">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* HERO SECTION */}
        <section className="relative py-20 sm:py-28 md:py-36 text-center overflow-hidden">

          <div className="absolute w-72 h-72 sm:w-96 sm:h-96 bg-blue-600/10 blur-[110px] rounded-full top-10 left-1/2 -translate-x-1/2 pointer-events-none" />

          <div className="relative z-10">

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-xs sm:text-sm font-medium mb-7">
              <Sparkles size={15} />
              Intelligent Communication Platform
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight">
              One World.
              <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-blue-500 to-cyan-400">
                One Conversation.
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-zinc-400 text-sm sm:text-base md:text-lg leading-relaxed mt-7">
              We believe communication should have no boundaries.
              Voiceaura brings people closer through intelligent
              communication, real-time calling, language translation,
              and direct file sharing.
            </p>

            <div className="flex flex-wrap justify-center gap-3 mt-9">
              <a
                href="#our-mission"
                className="px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all text-sm font-semibold"
              >
                Discover Voiceaura
              </a>

              <a
                href="#features"
                className="px-7 py-3.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 transition-all text-sm font-semibold"
              >
                Explore Features
              </a>
            </div>

          </div>
        </section>

        {/* MISSION */}
        <section
          id="our-mission"
          className="py-14 sm:py-20 border-t border-zinc-800"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">

            <div>
              <p className="text-blue-400 text-xs font-semibold uppercase tracking-[0.2em] mb-4">
                Our Mission
              </p>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                Communication should bring people together,
                <span className="text-blue-400"> not hold them back.</span>
              </h2>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mt-6">
                In a connected world, language differences, communication
                barriers, and complicated sharing experiences still make
                connecting difficult.
              </p>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mt-4">
                Voiceaura is built around a simple idea: make digital
                communication more natural, accessible, and seamless.
                Whether people are having a conversation across languages
                or transferring files between devices, everything should
                feel connected.
              </p>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-blue-600/10 blur-3xl rounded-full" />

              <div className="relative rounded-3xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 p-7 sm:p-10">

                <div className="w-16 h-16 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mb-8">
                  <Globe2 size={34} />
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold">
                  Beyond Boundaries.
                </h3>

                <p className="text-zinc-400 text-sm leading-relaxed mt-4">
                  A world where distance doesn't stop conversations,
                  language doesn't limit understanding, and sharing
                  doesn't need unnecessary intermediaries.
                </p>

                <div className="mt-9 flex items-center gap-3 text-blue-400">
                  <div className="h-px w-10 bg-blue-500" />
                  <span className="text-xs font-semibold tracking-widest uppercase">
                    The Voiceaura Vision
                  </span>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="py-16 sm:py-20">

          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-blue-400 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              What We Are Building
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              One platform. Multiple possibilities.
            </h2>

            <p className="text-sm sm:text-base text-zinc-400 mt-4 leading-relaxed">
              Bringing together essential communication tools into
              one connected experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">

            {features.map((feature, index) => {
              const Icon = feature.icon;

              const colorStyles: Record<string, string> = {
                blue: "bg-blue-500/15 text-blue-400 group-hover:border-blue-500/40",
                purple: "bg-purple-500/15 text-purple-400 group-hover:border-purple-500/40",
                emerald: "bg-emerald-500/15 text-emerald-400 group-hover:border-emerald-500/40",
                orange: "bg-orange-500/15 text-orange-400 group-hover:border-orange-500/40",
              };

              return (
                <div
                  key={index}
                  className={`group p-6 sm:p-8 rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 transition-all duration-300 ${colorStyles[feature.color]}`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${colorStyles[feature.color].split(" group-hover")[0]}`}
                  >
                    <Icon size={24} />
                  </div>

                  <h3 className="text-lg sm:text-xl font-semibold">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-zinc-400 leading-relaxed mt-3">
                    {feature.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-xs text-zinc-600">
                      Voiceaura Platform
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-zinc-600 group-hover:text-white transition-colors"
                    />
                  </div>
                </div>
              );
            })}

          </div>
        </section>

        {/* VOICE TRANSLATION */}
        <section className="py-12 sm:py-16">

          <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-linear-to-br from-blue-950/40 via-zinc-900 to-zinc-950 p-7 sm:p-12">

            <div className="absolute -right-20 -top-20 w-72 h-72 bg-blue-500/10 blur-[90px] rounded-full" />

            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-10 items-center">

              <div>
                <div className="flex items-center gap-2 text-blue-400 mb-5">
                  <AudioLines size={21} />
                  <span className="text-xs font-semibold uppercase tracking-widest">
                    Our Bigger Vision
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
                  Your voice.
                  <br />
                  Their language.
                  <br />
                  <span className="text-blue-400">
                    One conversation.
                  </span>
                </h2>

                <p className="text-sm text-zinc-400 leading-relaxed mt-5">
                  Imagine speaking naturally in your own language while
                  someone on the other side hears the conversation in
                  theirs, in real time.
                </p>

                <p className="text-sm text-zinc-400 leading-relaxed mt-3">
                  We are working toward real-time translated speech that
                  preserves the speaker's original voice identity,
                  making multilingual conversations feel more personal
                  and natural.
                </p>
              </div>

              <div className="flex flex-col gap-4">

                <div className="rounded-2xl border border-zinc-700/70 bg-zinc-950/70 p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center">
                      <Mic2 size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Original Speaker</p>
                      <p className="text-xs text-zinc-500">Speaks naturally</p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400 mt-4">
                    Real-time audio input
                  </p>
                </div>

                <div className="flex justify-center">
                  <div className="flex items-center gap-3 text-blue-400">
                    <div className="h-px w-8 bg-blue-500/50" />
                    <AudioLines size={23} />
                    <div className="h-px w-8 bg-blue-500/50" />
                  </div>
                </div>

                <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center">
                      <Languages size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        Translated Conversation
                      </p>
                      <p className="text-xs text-zinc-500">
                        Different language, familiar voice
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-blue-400 mt-4">
                    Our real-time translation vision
                  </p>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* TECHNOLOGY */}
        <section className="py-16 sm:py-20 border-t border-zinc-800">

          <div className="max-w-3xl mx-auto text-center">

            <div className="w-14 h-14 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto mb-6">
              <Network size={27} />
            </div>

            <p className="text-blue-400 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Under The Hood
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold">
              Built with modern technology.
            </h2>

            <p className="text-sm sm:text-base text-zinc-400 mt-4 leading-relaxed">
              Voiceaura combines modern web technologies and real-time
              communication protocols to deliver responsive and
              connected experiences.
            </p>

            <div className="flex flex-wrap justify-center gap-3 mt-9">
              {technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 text-sm text-zinc-300 hover:border-blue-500/50 hover:text-blue-400 transition-all"
                >
                  {tech}
                </span>
              ))}
            </div>

          </div>
        </section>

        {/* VALUES */}
        <section className="py-14 sm:py-16">

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
              <Zap className="text-blue-400 mb-5" size={25} />
              <h3 className="font-semibold text-lg">Real-time First</h3>
              <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                Communication should happen naturally, without
                unnecessary delays.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
              <ShieldCheck className="text-emerald-400 mb-5" size={25} />
              <h3 className="font-semibold text-lg">Direct Connections</h3>
              <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                Peer-to-peer technology helps devices communicate
                directly when sharing files.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
              <HeartHandshake className="text-purple-400 mb-5" size={25} />
              <h3 className="font-semibold text-lg">Human First</h3>
              <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                Technology should make conversations more meaningful,
                accessible, and personal.
              </p>
            </div>

          </div>
        </section>

        {/* FINAL CTA */}
        <section className="py-16 sm:py-24 text-center">

          <div className="max-w-2xl mx-auto rounded-3xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 p-8 sm:p-12">

            <div className="w-14 h-14 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto mb-6">
              <MessageCircle size={27} />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold">
              The world is connected.
              <span className="block text-blue-400 mt-2">
                Let's make it understood.
              </span>
            </h2>

            <p className="text-sm text-zinc-400 mt-5 leading-relaxed">
              Be part of a communication experience that goes beyond
              languages, distances, and traditional boundaries.
            </p>

            <Link
              href="/"
              className="inline-flex items-center gap-2 mt-8 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all text-sm font-semibold"
            >
              Explore Voiceaura
              <ArrowUpRight size={17} />
            </Link>

          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-zinc-800 py-7 flex flex-col sm:flex-row justify-between items-center gap-3">

          <div className="flex items-center gap-2">
            <Globe2 size={17} className="text-blue-400" />
            <span className="font-semibold text-sm">Voiceaura</span>
          </div>

          <p className="text-xs text-zinc-600 text-center">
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
