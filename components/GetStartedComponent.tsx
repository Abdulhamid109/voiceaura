
"use client";

import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    AudioLines,
    Globe2,
    Languages,
    MessageSquare,
    ShieldCheck,
    Upload,
    Video,
    Zap,
    Clock,
    Headphones,
    CheckCircle2,
} from "lucide-react";

const GetStartedComponent = () => {
    const [email, setEmail] = useState("");
    const [description, setDescription] = useState("");
    const [year, setYear] = useState("2026");

    useEffect(() => {
        const settingData = () => setYear(String(new Date().getFullYear()));
        settingData();
    }, []);

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const subject = encodeURIComponent(
            "Voiceaura - Translation Feature Enquiry"
        );

        const body = encodeURIComponent(
            `Hello Voiceaura Team,

            I would like to know more about your translation features.
            Email: ${email}
            Description:
            ${description}

            Thank you.`
        );

        window.location.href = `mailto:help&support@voiceaura.co.in?subject=${subject}&body=${body}`;
    };

    return (
        <main className="min-h-screen overflow-hidden bg-[#08090d] text-white">
            <Navbar />

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />
                <div className="absolute -right-40 top-[35%] h-96 w-96 rounded-full bg-purple-600/10 blur-[130px]" />
            </div>

            <div className="relative">

                {/* HERO SECTION */}
                <section className="mx-auto flex min-h-[85vh] max-w-7xl flex-col items-center justify-center px-5 py-24 text-center sm:px-8">

                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/8 px-4 py-2">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                        <span className="text-xs font-medium tracking-wide text-blue-300 sm:text-sm">
                            INTELLIGENT COMMUNICATION PLATFORM
                        </span>
                    </div>

                    <h1 className="max-w-5xl text-5xl font-bold leading-[1.1] tracking-tight sm:text-7xl lg:text-8xl">
                        One World.
                        <br />
                        <span className="bg-linear-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
                            One Conversation.
                        </span>
                    </h1>

                    <p className="mt-7 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
                        Language should never be a barrier to communication.
                        Voiceaura brings people closer with real-time speech
                        translation, seamless calling, and direct file sharing.
                    </p>

                    <div className="mt-10 flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row">

                        <Link
                            href="/auth/signup"
                            className="group flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-500"
                        >
                            Get Started
                            <ArrowRight
                                size={18}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Link>

                        <a
                            href="#how-it-works"
                            className="flex items-center justify-center rounded-full border border-zinc-700 bg-zinc-900/60 px-8 py-4 text-sm font-semibold text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800"
                        >
                            Discover Voiceaura
                        </a>
                    </div>

                    <div className="mt-16 flex flex-wrap justify-center gap-x-8 gap-y-4 text-xs text-zinc-500 sm:text-sm">
                        <span className="flex items-center gap-2">
                            <ShieldCheck size={16} className="text-emerald-400" />
                            Secure communication
                        </span>
                        <span className="flex items-center gap-2">
                            <Globe2 size={16} className="text-blue-400" />
                            Cross-language communication
                        </span>
                        <span className="flex items-center gap-2">
                            <Zap size={16} className="text-amber-400" />
                            Real-time experience
                        </span>
                    </div>
                </section>

                {/* REAL-TIME TRANSLATION FEATURE */}
                <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">

                    <div className="grid items-center gap-12 lg:grid-cols-2">

                        <div>
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-xs font-medium text-purple-300">
                                <AudioLines size={15} />
                                THE SPECIAL FEATURE
                            </div>

                            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                                Speak your language.
                                <br />
                                <span className="text-blue-400">
                                    Understand theirs.
                                </span>
                            </h2>

                            <p className="mt-6 text-sm leading-8 text-zinc-400 sm:text-base">
                                Voiceaura's real-time speech translation helps
                                people communicate even when they speak
                                different languages. Your speech is processed
                                and translated into the other participant's
                                selected language during the conversation.
                            </p>

                            <div className="mt-8 space-y-4">

                                <div className="flex items-start gap-3">
                                    <div className="mt-1 rounded-lg bg-blue-500/10 p-2 text-blue-400">
                                        <AudioLines size={19} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">
                                            Real-time speech translation
                                        </h3>
                                        <p className="mt-1 text-sm leading-6 text-zinc-500">
                                            Communicate across languages without
                                            manually translating every sentence.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="mt-1 rounded-lg bg-purple-500/10 p-2 text-purple-400">
                                        <Languages size={19} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">
                                            Two-way communication
                                        </h3>
                                        <p className="mt-1 text-sm leading-6 text-zinc-500">
                                            Each participant can communicate
                                            using their preferred language.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="mt-1 rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                                        <Zap size={19} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">
                                            Built for live conversations
                                        </h3>
                                        <p className="mt-1 text-sm leading-6 text-zinc-500">
                                            Translation is designed to work
                                            while the call is happening.
                                        </p>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Translation visual */}
                        <div className="relative">
                            <div className="absolute inset-0 rounded-[2rem] bg-linear-to-br from-blue-500/10 to-purple-500/10 blur-2xl" />

                            <div className="relative rounded-[2rem] border border-zinc-800 bg-[#111319] p-6 shadow-2xl sm:p-9">

                                <div className="mb-8 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-zinc-500">
                                            VOICEAURA TRANSLATION
                                        </p>
                                        <h3 className="mt-1 font-semibold">
                                            Live conversation
                                        </h3>
                                    </div>
                                    <span className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">
                                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                                        Live demo
                                    </span>
                                </div>

                                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
                                    <div className="mb-4 flex items-center gap-2">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/15 text-blue-400">
                                            <Headphones size={18} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">
                                                Speaker A
                                            </p>
                                            <p className="text-xs text-zinc-500">
                                                Speaking in English
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-sm leading-7 text-zinc-300">
                                        "Hello! It's great to connect with you."
                                    </p>
                                </div>

                                <div className="flex justify-center py-5">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400">
                                        <ArrowRight size={20} className="rotate-90" />
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-purple-500/20 bg-purple-500/6 p-5">
                                    <div className="mb-4 flex items-center gap-2">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/15 text-purple-400">
                                            <Languages size={18} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">
                                                Speaker B
                                            </p>
                                            <p className="text-xs text-zinc-500">
                                                Receiving translated speech
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-sm leading-7 text-zinc-300">
                                        "नमस्ते! आपसे जुड़कर बहुत अच्छा लगा।"
                                    </p>
                                    <div className="mt-4 flex items-center gap-2 text-xs text-purple-300">
                                        <AudioLines size={15} />
                                        Translated audio
                                    </div>
                                </div>

                                <p className="mt-6 text-center text-xs text-zinc-600">
                                    Illustration of the translation experience
                                </p>
                            </div>
                        </div>
                    </div>
                </section>


                {/* SUPPORTED LANGUAGES */}
                <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
                    <div className="mx-auto mb-12 max-w-2xl text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                            Breaking language barriers
                        </p>

                        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                            Communicate across{" "}
                            <span className="text-blue-400">13 languages.</span>
                        </h2>

                        <p className="mt-5 text-sm leading-7 text-zinc-400 sm:text-base">
                            Choose your preferred language and let Voiceaura help you
                            communicate naturally with people around the world.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                        {[
                            { label: "English", value: "en" },
                            { label: "Hindi", value: "hi" },
                            { label: "Spanish", value: "es" },
                            { label: "Portuguese", value: "pt" },
                            { label: "French", value: "fr" },
                            { label: "German", value: "de" },
                            { label: "Italian", value: "it" },
                            { label: "Russian", value: "ru" },
                            { label: "Chinese (Mandarin)", value: "zh" },
                            { label: "Japanese", value: "ja" },
                            { label: "Korean", value: "ko" },
                            { label: "Indonesian", value: "id" },
                            { label: "Vietnamese", value: "vi" },
                        ].map((language) => (
                            <div
                                key={language.value}
                                className="group flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 transition duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:bg-blue-500/5"
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 transition group-hover:bg-blue-500/20">
                                    <Languages size={19} />
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-zinc-200">
                                        {language.label}
                                    </p>
                                    <p className="mt-0.5 text-xs uppercase tracking-wider text-zinc-600">
                                        {language.value}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="mt-7 text-center text-xs text-zinc-600">
                        13 supported languages · More possibilities for global communication
                    </p>
                </section>


                {/* FREE DEMO */}
                <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
                    <div className="relative overflow-hidden rounded-[2rem] border border-blue-500/20 bg-linear-to-br from-blue-950/70 via-[#111827] to-[#17112b] p-7 sm:p-12">

                        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

                        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">

                            <div className="max-w-2xl">
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                                    <CheckCircle2 size={15} />
                                    FREE TRANSLATION DEMO
                                </div>

                                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                    Experience the difference.
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">
                                    Every user gets a free 2.5-minute
                                    real-time speech translation demo.
                                    Experience how Voiceaura helps bridge
                                    language barriers before exploring more.
                                </p>
                            </div>

                            <div className="flex w-full flex-col items-center rounded-2xl border border-white/10 bg-white/4 p-7 text-center md:w-auto md:min-w-52.5">
                                <Clock size={27} className="text-blue-400" />
                                <p className="mt-3 text-5xl font-bold tracking-tight">
                                    2.5
                                </p>
                                <p className="mt-1 text-sm font-medium text-zinc-300">
                                    Minutes free
                                </p>
                                <p className="mt-2 text-xs text-zinc-500">
                                    Per user
                                </p>
                            </div>

                        </div>
                    </div>
                </section>

                {/* HOW IT WORKS */}
                <section
                    id="how-it-works"
                    className="mx-auto max-w-7xl px-5 py-24 sm:px-8"
                >
                    <div className="mx-auto mb-14 max-w-2xl text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                            Simple by design
                        </p>
                        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                            How Voiceaura Translation works
                        </h2>
                        <p className="mt-5 text-sm leading-7 text-zinc-400 sm:text-base">
                            Get connected in a few simple steps. No complicated
                            setup required.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">

                        {[
                            {
                                number: "01",
                                icon: Globe2,
                                title: "Create a room",
                                description:
                                    "Sign in and start an audio or video call. Invite another participant to join your room.",
                            },
                            {
                                number: "02",
                                icon: Languages,
                                title: "Choose your language",
                                description:
                                    "Select your preferred language for the conversation and enable real-time translation.",
                            },
                            {
                                number: "03",
                                icon: MessageSquare,
                                title: "Start communicating",
                                description:
                                    "Speak naturally while Voiceaura helps both participants understand each other.",
                            },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.number}
                                    className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-7 transition hover:-translate-y-1 hover:border-blue-500/30"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                                            <Icon size={23} />
                                        </div>
                                        <span className="text-sm font-semibold text-zinc-700">
                                            {item.number}
                                        </span>
                                    </div>

                                    <h3 className="mt-8 text-lg font-semibold">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-zinc-400">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* MORE FEATURES */}
                <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
                    <div className="mb-10 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                            More than just translation
                        </p>
                        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                            Everything in one workspace
                        </h2>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-7 sm:p-9">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                                <Video size={23} />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">
                                Audio & Video Calling
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-zinc-400">
                                Connect with people through audio and video
                                sessions, designed to make remote communication
                                easier.
                            </p>
                        </div>

                        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-7 sm:p-9">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                                <Upload size={23} />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">
                                Peer-to-Peer File Sharing
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-zinc-400">
                                Share files directly between connected devices
                                through a peer-to-peer transfer experience.
                            </p>
                        </div>

                    </div>
                </section>

                {/* ENQUIRY FORM */}
                <section
                    id="contact"
                    className="mx-auto max-w-7xl px-5 pb-24 sm:px-8"
                >
                    <div className="grid gap-12 rounded-[2rem] border border-zinc-800 bg-linear-to-br from-zinc-900/80 to-[#101014] p-6 sm:p-10 lg:grid-cols-2 lg:p-14">

                        <div className="flex flex-col justify-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                                Need more translation time?
                            </p>

                            <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                                Let's make communication
                                <span className="text-blue-400">
                                    {" "}limitless.
                                </span>
                            </h2>

                            <p className="mt-5 text-sm leading-8 text-zinc-400 sm:text-base">
                                Want more than the free translation demo?
                                Interested in extended translation access or
                                have a question about Voiceaura? Send us a
                                message. Our team would love to hear from you.
                            </p>

                            <div className="mt-8 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                                    <MessageSquare size={20} />
                                </div>
                                <div>
                                    <p className="text-xs text-zinc-500">
                                        Contact & Support
                                    </p>
                                    <a
                                        href="mailto:help&support@voiceaura.co.in"
                                        className="mt-1 text-sm font-medium text-blue-400 hover:text-blue-300"
                                    >
                                        help&support@voiceaura.co.in
                                    </a>
                                </div>
                            </div>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-5 rounded-2xl border border-zinc-800 bg-black/30 p-5 sm:p-7"
                        >
                            <div>
                                <h3 className="text-lg font-semibold">
                                    Send us an enquiry
                                </h3>
                                <p className="mt-1 text-xs leading-6 text-zinc-500">
                                    Tell us what you need and we'll get your
                                    message ready.
                                </p>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-medium text-zinc-400">
                                    Your email address
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-medium text-zinc-400">
                                    What would you like help with?
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="I would like to request more translation time..."
                                    required
                                    rows={5}
                                    className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                                />
                            </div>

                            <button
                                type="submit"
                                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500"
                            >
                                Send enquiry
                                <ArrowUpRight
                                    size={17}
                                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                />
                            </button>

                            <p className="text-center text-[11px] text-zinc-600">
                                Your email app will open with your enquiry
                                prefilled.
                            </p>
                        </form>
                    </div>
                </section>

                {/* FINAL CTA */}
                <section className="border-t border-zinc-800/70 px-5 py-20 text-center">
                    <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
                        The world speaks many languages.
                        <br />
                        <span className="text-blue-400">
                            Let's speak together.
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400">
                        Experience a new way to communicate with Voiceaura.
                    </p>

                    <Link
                        href="/auth/signup"
                        className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue-600 px-8 py-4 text-sm font-semibold text-white transition hover:bg-blue-500"
                    >
                        Get Started with Voiceaura
                        <ArrowRight size={17} />
                    </Link>
                </section>

                {/* FOOTER */}
                <footer className="border-t border-zinc-800/70 px-5 py-8 text-center">
                    <h3 className="font-semibold tracking-wide">
                        Voiceaura
                    </h3>

                    <p className="mt-2 text-xs text-zinc-500">
                        One World. One Conversation.
                    </p>

                    <p className="mt-4 text-xs text-zinc-600">
                        © {year} Voiceaura. All rights reserved.
                    </p>
                </footer>

            </div>
        </main>
    );
};

export default GetStartedComponent;
