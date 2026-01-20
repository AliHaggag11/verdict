"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import Lenis from "lenis";

// ============================================================================
// NAVIGATION - Brutalist Redesign
// ============================================================================
function Navigation() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <header className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${scrolled ? 'bg-black border-b border-white/20' : 'bg-black/95 border-b border-white/10'
                }`}>
                <div className="max-w-[1800px] mx-auto px-8 md:px-16">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link
                            href="/"
                            className="text-white text-xl font-black tracking-tighter uppercase hover:text-red-500 transition-colors"
                        >
                            VERDICT
                        </Link>

                        {/* Center Navigation - Desktop */}
                        <nav className="hidden lg:flex items-center gap-1">
                            {[
                                { name: 'Products', href: '#products' },
                                { name: 'Showcase', href: '/showcase' },
                                { name: 'Community', href: '/community' },
                                { name: 'About', href: '/about' }
                            ].map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="px-4 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 font-mono uppercase tracking-wider transition-colors border-r border-white/10 last:border-r-0"
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </nav>

                        {/* Right Actions */}
                        <div className="flex items-center gap-3">
                            {/* Sign In */}
                            <Link
                                href="/login"
                                className="hidden md:flex items-center text-xs text-white/70 hover:text-white font-mono uppercase tracking-wider px-4 py-2 border border-white/20 hover:border-white/40 transition-colors"
                            >
                                Sign In
                            </Link>

                            {/* Get Started Button */}
                            <Link
                                href="/register"
                                className="text-xs px-6 py-2 bg-red-500 text-white font-mono uppercase tracking-wider hover:bg-white hover:text-black transition-all duration-300"
                            >
                                Get Started
                            </Link>

                            {/* Menu Button */}
                            <button
                                onClick={() => setMenuOpen(!menuOpen)}
                                className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white border border-white/20 hover:border-white/40 transition-colors"
                                aria-label="Menu"
                            >
                                <svg
                                    className={`w-4 h-4 transition-transform duration-300 ${menuOpen ? 'rotate-90' : 'rotate-0'}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    {menuOpen ? (
                                        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Full-screen menu */}
            <div className={`fixed inset-0 z-40 transition-opacity duration-300 ${menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}>
                {/* Backdrop */}
                <div className="absolute inset-0 bg-black" />

                {/* Grid pattern */}
                <div className="absolute inset-0 opacity-5" style={{
                    backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
                    backgroundSize: '50px 50px'
                }} />

                {/* Menu content */}
                <div className="relative flex items-center justify-center h-full px-8">
                    <nav className="space-y-0 border border-white/20">
                        {[
                            { name: 'Showcase', href: '/showcase' },
                            { name: 'Community', href: '/community' },
                            { name: 'About', href: '/about' },
                            { name: 'Sign In', href: '/login' },
                            { name: 'Get Started', href: '/register', highlight: true }
                        ].map((item, i) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setMenuOpen(false)}
                                className={`block px-16 py-8 border-b border-white/20 last:border-b-0 text-4xl md:text-6xl font-black tracking-tighter transition-colors ${item.highlight
                                    ? 'bg-red-500 text-white hover:bg-white hover:text-black'
                                    : 'bg-black text-white hover:bg-white hover:text-black'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span>{item.name}</span>
                                    <span className="text-sm font-mono text-white/40">0{i + 1}</span>
                                </div>
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>
        </>
    );
}

// ============================================================================
// HERO - Extreme & Unforgettable
// ============================================================================
function Hero() {
    const [offset, setOffset] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            setOffset(window.scrollY * 0.5);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const deadStartups = ['Juicero', 'Quibi', 'Webvan', 'Pets.com', 'Theranos', 'WeWork', 'MoviePass', 'Vine'];

    return (
        <section className="relative h-screen flex flex-col overflow-hidden bg-black">
            {/* Parallax Background - more faded */}
            <div
                className="absolute inset-0 transition-transform duration-75"
                style={{ transform: `translateY(${offset}px)` }}
            >
                <Image
                    src="/hero-bg.png"
                    alt="Brutalist concrete structure"
                    fill
                    className="object-cover scale-110 opacity-30"
                    priority
                />
            </div>

            {/* Sharp angular accents */}
            <div className="absolute top-0 left-0 w-2 h-96 bg-white" />
            <div className="absolute top-0 right-0 w-px h-full bg-white/20" />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-white/20" />

            {/* Ticker Tape - scrolling dead startups */}
            <div className="absolute top-20 left-0 right-0 overflow-hidden border-y border-white/10 bg-white/5 backdrop-blur-sm z-20">
                <div className="flex animate-scroll whitespace-nowrap py-3">
                    {[...deadStartups, ...deadStartups, ...deadStartups].map((startup, i) => (
                        <span key={i} className="mx-8 text-white/40 font-mono text-sm uppercase tracking-wider">
                            ✗ {startup}
                        </span>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex-1 flex items-center">
                <div className="w-full max-w-[1800px] mx-auto px-8 md:px-16">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

                        {/* LEFT - Massive Vertical Text */}
                        <div className="space-y-12 animate-fade-in" style={{ animationDelay: '200ms' }}>
                            {/* Vertical giant text */}
                            <div className="relative">
                                <h1 className="space-y-[-0.5rem]">
                                    <div className="text-[18vw] lg:text-[12rem] font-black leading-[0.8] tracking-tighter text-white">
                                        DON'T
                                    </div>
                                    <div className="text-[18vw] lg:text-[12rem] font-black leading-[0.8] tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-400 to-white">
                                        BUILD
                                    </div>
                                    <div className="text-[18vw] lg:text-[12rem] font-black leading-[0.8] tracking-tighter flex items-baseline gap-4">
                                        <span className="text-white">SH</span>
                                        <span className="text-red-500 animate-pulse">*</span>
                                        <span className="text-white">T</span>
                                    </div>
                                </h1>

                                {/* Sharp red accent bar */}
                                <div className="absolute -left-4 top-1/2 w-1 h-48 bg-red-500" />
                            </div>

                            {/* Direct copy */}
                            <div className="space-y-4 max-w-lg">
                                <p className="text-xl md:text-2xl text-white font-light leading-tight">
                                    Most startups fail because the idea sucked.
                                </p>
                                <p className="text-lg text-white/60 font-light">
                                    Let AI kill it now. Save yourself months of wasted effort.
                                </p>
                            </div>

                            {/* CTA */}
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/register"
                                    className="group relative bg-white text-black px-8 py-5 font-mono text-sm uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all duration-300"
                                >
                                    Validate Your Idea
                                    <div className="absolute inset-0 border border-white/20 translate-x-2 translate-y-2 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-300 -z-10" />
                                </Link>
                                <div className="text-white/40 font-mono text-xs">
                                    Free • No CC • 2 min
                                </div>
                            </div>
                        </div>

                        {/* RIGHT - Brutalist Data Grid */}
                        <div className="space-y-6 animate-fade-in" style={{ animationDelay: '400ms' }}>
                            {/* Eyebrow */}
                            <div className="flex items-center gap-3">
                                <div className="h-px w-12 bg-red-500" />
                                <span className="text-xs text-white/60 tracking-[0.3em] font-mono uppercase">Reality Check</span>
                            </div>

                            {/* Stats Grid - Brutalist Style */}
                            <div className="space-y-0 border border-white/20">
                                {[
                                    { stat: '90%', label: 'Startups fail', color: 'text-red-500' },
                                    { stat: '42%', label: 'No market need', color: 'text-white' },
                                    { stat: '$1.3T', label: 'Wasted annually', color: 'text-white' },
                                    { stat: '16mo', label: 'Avg time to fail', color: 'text-white' },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-baseline justify-between p-6 border-b border-white/10 last:border-b-0 hover:bg-white/5 transition-colors group">
                                        <span className={`text-5xl font-light ${item.color} group-hover:scale-110 transition-transform origin-left`}>
                                            {item.stat}
                                        </span>
                                        <span className="text-sm text-white/60 uppercase tracking-wider font-mono">
                                            {item.label}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Bottom metric */}
                            <div className="bg-red-500/10 border border-red-500/30 p-6">
                                <div className="flex items-baseline justify-between mb-2">
                                    <span className="text-6xl font-light text-red-500">10,247</span>
                                    <span className="text-sm text-red-500/80 uppercase tracking-wider">Ideas killed</span>
                                </div>
                                <div className="text-xs text-white/40 font-mono">
                                    Updated {new Date().toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes scroll {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-33.333%); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-scroll {
                    animation: scroll 30s linear infinite;
                }
                .animate-fade-in {
                    animation: fadeIn 1s ease-out forwards;
                    opacity: 0;
                }
            `}</style>
        </section>
    );
}

// ============================================================================
// SUBHEADLINE - Brutalist Statement with Typing Animation
// ============================================================================
function Subheadline() {
    const [isVisible, setIsVisible] = useState(false);
    const [displayedText, setDisplayedText] = useState("");
    const fullText = "REAL-TIME, AI-DRIVEN DECISIONS";

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                }
            },
            { threshold: 0.3 }
        );

        const element = document.getElementById('brutalist-headline');
        if (element) observer.observe(element);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;

        let currentIndex = 0;
        const interval = setInterval(() => {
            if (currentIndex <= fullText.length) {
                setDisplayedText(fullText.slice(0, currentIndex));
                currentIndex++;
            } else {
                clearInterval(interval);
            }
        }, 50); // 50ms per character for more dramatic effect

        return () => clearInterval(interval);
    }, [isVisible, fullText]);

    return (
        <section className="bg-black border-y border-white/20 py-32">
            <div className="max-w-[1800px] mx-auto px-8 md:px-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    {/* Left - Sharp Statement */}
                    <div className="lg:col-span-8 space-y-8">
                        <div className="flex items-center gap-3">
                            <div className="h-px w-12 bg-red-500" />
                            <span className="text-xs text-white/40 tracking-[0.3em] font-mono uppercase">System Overview</span>
                        </div>

                        <h2 id="brutalist-headline" className="text-4xl md:text-6xl lg:text-7xl font-black leading-tight text-white tracking-tight min-h-[200px]">
                            {displayedText.split(' ').map((word, wordIndex) => {
                                const isAIDriven = word.includes('AI-DRIVEN');
                                return (
                                    <span
                                        key={wordIndex}
                                        className={isAIDriven ? 'text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-400 to-white' : ''}
                                    >
                                        {word}{' '}
                                    </span>
                                );
                            })}
                            {isVisible && displayedText.length < fullText.length && (
                                <span className="inline-block w-1 h-16 bg-red-500 animate-pulse ml-1" />
                            )}
                        </h2>

                        <p className="text-xl md:text-2xl text-white/70 font-light leading-relaxed max-w-3xl">
                            Critical product development. Early-stage validation to market launch. No guesswork. No wasted time.
                        </p>
                    </div>

                    {/* Right - Brutalist Grid Info */}
                    <div className="lg:col-span-4">
                        <div className="border border-white/20 bg-white/5 p-8">
                            <div className="space-y-6">
                                <div className="text-xs text-white/40 font-mono uppercase tracking-wider pb-4 border-b border-white/10">
                                    Platform Capabilities
                                </div>
                                {[
                                    { label: 'Validation Speed', value: '< 2min' },
                                    { label: 'Data Sources', value: '50+' },
                                    { label: 'Accuracy Rate', value: '94%' },
                                    { label: 'Uptime', value: '99.9%' }
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center justify-between border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
                                        <span className="text-sm text-white/60 font-mono uppercase tracking-wider">
                                            {item.label}
                                        </span>
                                        <span className="text-2xl font-light text-white">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// ============================================================================
// AUTO-ADVANCING CAROUSEL - Premium Design
// ============================================================================
function CarouselSection() {
    const [activeTab, setActiveTab] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const items = [
        {
            tag: "Idea Validation",
            title: "The Honest PM. Available 24/7.",
            subtitle: "Structured interrogation before you build"
        },
        {
            tag: "Market Intel",
            title: "Automated Competitive Analysis",
            subtitle: "Real-time threat assessment and positioning"
        },
        {
            tag: "Financial Models",
            title: "Revenue Projections. Scenario Analysis.",
            subtitle: "Built for founders, not spreadsheet experts"
        },
        {
            tag: "Execution",
            title: "From PRD to Production Milestones",
            subtitle: "Convert strategy into trackable progress"
        },
        {
            tag: "Expert Network",
            title: "Domain Experts on Demand",
            subtitle: "Paid reviews for critical decisions"
        },
    ];

    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            setActiveTab((prev) => (prev + 1) % items.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [isPaused, items.length]);

    return (
        <section className="bg-black border-t border-white/20 py-32">
            <div className="max-w-[1800px] mx-auto px-8 md:px-16">
                {/* Section Header - Stark */}
                <div className="mb-16 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-px w-12 bg-red-500" />
                            <span className="text-xs text-white/40 tracking-[0.3em] font-mono uppercase">System Modules</span>
                        </div>
                        <h2 className="text-6xl md:text-7xl font-black text-white tracking-tighter">
                            TOOLS THAT<br />DON'T LIE
                        </h2>
                    </div>
                    <div className="hidden md:block text-white/60 font-mono text-sm">
                        [{activeTab + 1}/{items.length}]
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left - Vertical Pills */}
                    <div className="lg:col-span-3 space-y-0 border border-white/20">
                        {items.map((item, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    setActiveTab(index);
                                    setIsPaused(true);
                                    setTimeout(() => setIsPaused(false), 10000);
                                }}
                                className={`w-full text-left p-6 border-b border-white/10 last:border-b-0 transition-all duration-300 relative group ${activeTab === index
                                    ? 'bg-white text-black'
                                    : 'bg-black text-white hover:bg-white/5'
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-mono tracking-wider">{item.tag}</span>
                                    <span className="text-xs opacity-40">0{index + 1}</span>
                                </div>
                                <h3 className="text-xl font-bold tracking-tight">{item.title}</h3>

                                {/* Active indicator */}
                                {activeTab === index && (
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500" />
                                )}
                            </button>
                        ))}

                    </div>

                    {/* Right - Content */}
                    <div className="lg:col-span-9">
                        <div className="border border-white/20 bg-white/5 p-8 md:p-12 min-h-[400px] flex flex-col justify-between">
                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-mono text-white/40 uppercase tracking-wider">{items[activeTab].tag}</span>
                                </div>

                                <h3 className="text-5xl md:text-6xl font-light text-white leading-tight">
                                    {items[activeTab].title}
                                </h3>

                                <p className="text-xl text-white/70 font-light max-w-2xl">
                                    {items[activeTab].subtitle}
                                </p>
                            </div>

                            <div className="mt-12">
                                <Link
                                    href="/showcase"
                                    className="group inline-flex items-center gap-2 bg-red-500 text-white px-6 py-3 font-mono text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
                                >
                                    <span>View Demo</span>
                                    <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                                        fill="none" stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// PRODUCT LIST - Brutalist Redesign
// ============================================================================
function ProductList() {
    const products = [
        { name: "VALIDATE", tag: "01", detail: "Kill assumptions before they kill you" },
        { name: "INTEL", tag: "02", detail: "Real-time competitive threat detection" },
        { name: "MODEL", tag: "03", detail: "Financial truth, no bullshit" },
        { name: "EXECUTE", tag: "04", detail: "Ship or die" },
    ];

    return (
        <section className="bg-white border-t border-black/20 py-32">
            <div className="max-w-[1800px] mx-auto px-8 md:px-16">
                {/* Section Header */}
                <div className="mb-16">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-px w-12 bg-black" />
                        <span className="text-xs text-black/40 tracking-[0.3em] font-mono uppercase">Product Suite</span>
                    </div>
                    <h2 className="text-6xl md:text-7xl font-black text-black tracking-tighter">
                        THE STACK
                    </h2>
                </div>

                {/* Product List */}
                <div className="space-y-0 border-t border-black/20">
                    {products.map((product, index) => (
                        <div key={index} className="group border-b border-black/20 py-12 hover:bg-black transition-colors duration-300">
                            <div className="grid grid-cols-12 gap-8 items-center">
                                {/* Left - Index */}
                                <div className="col-span-2">
                                    <span className="text-6xl font-light text-black/20 font-mono group-hover:text-red-500 transition-colors">
                                        {product.tag}
                                    </span>
                                </div>

                                {/* Center - Name */}
                                <div className="col-span-6">
                                    <h3 className="text-5xl md:text-7xl font-black text-black tracking-tighter group-hover:text-white transition-colors">
                                        {product.name}
                                    </h3>
                                </div>

                                {/* Right - Detail */}
                                <div className="col-span-4 flex items-center justify-end">
                                    <p className="text-sm text-black/60 font-mono uppercase tracking-wider group-hover:text-white/80 transition-colors text-right">
                                        {product.detail}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom CTA */}
                <div className="mt-16 flex items-center gap-6">
                    <Link
                        href="/showcase"
                        className="group inline-flex items-center gap-3 bg-black text-white px-8 py-4 font-mono text-xs uppercase tracking-widest hover:bg-red-500 transition-all duration-300"
                    >
                        <span>View All Products</span>
                        <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </Link>
                    <span className="text-black/40 font-mono text-xs">4 core platforms</span>
                </div>
            </div>
        </section>
    );
}

// MISSION SECTION - Brutalist Redesign
// ============================================================================
function MissionSection() {
    return (
        <section className="bg-black border-t border-white/20 py-32">
            <div className="max-w-[1800px] mx-auto px-8 md:px-16">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                    {/* Left: Text content */}
                    <div className="space-y-8">
                        <div className="flex items-center gap-3">
                            <div className="h-px w-12 bg-red-500" />
                            <span className="text-xs text-white/40 tracking-[0.3em] font-mono uppercase">Mission Statement</span>
                        </div>

                        <h2 className="text-6xl md:text-8xl font-black text-white leading-tight tracking-tighter">
                            STOP<br />WASTING<br />TIME
                        </h2>

                        <p className="text-xl text-white/70 leading-relaxed font-light max-w-xl">
                            Every hour spent building the wrong thing is an hour you'll never get back. We built Verdict so you can fail fast or ship faster.
                        </p>

                        <Link
                            href="/about"
                            className="group inline-flex items-center gap-3 bg-red-500 text-white px-8 py-4 font-mono text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
                        >
                            <span>Read More</span>
                            <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </Link>
                    </div>

                    {/* Right: Stats Grid */}
                    <div className="border border-white/20 p-12">
                        <div className="space-y-8">
                            <p className="text-white/60 font-mono text-sm uppercase tracking-wider mb-8">Impact Since Launch</p>
                            {[
                                { stat: '500+', label: 'Founders' },
                                { stat: '$47M', label: 'Capital Saved' },
                                { stat: '10K+', label: 'Ideas Validated' },
                                { stat: '18mo', label: 'Avg. Time Saved' },
                            ].map((item, i) => (
                                <div key={i} className="border-b border-white/10 pb-6 last:border-b-0">
                                    <div className="text-5xl font-light text-white mb-2">{item.stat}</div>
                                    <div className="text-sm text-white/60 uppercase tracking-wider font-mono">{item.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// FOOTER - Brutalist Redesign
// ============================================================================
function Footer() {
    return (
        <footer className="bg-black border-t border-white/20">
            <div className="max-w-[1800px] mx-auto px-8 md:px-16">
                {/* Main footer content */}
                <div className="py-24">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-16 mb-16">
                        {/* Brand section */}
                        <div className="col-span-1 md:col-span-4">
                            <h3 className="text-3xl font-black text-white mb-4 tracking-tighter">VERDICT</h3>
                            <p className="text-sm text-white/60 font-mono mb-6 max-w-xs">
                                AI-powered validation. No bullshit.
                            </p>
                        </div>

                        {/* Links Grid */}
                        <div className="col-span-1 md:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-8">
                            {[
                                { title: "Product", links: ["Validate", "Intel", "Model", "Execute"] },
                                { title: "Company", links: ["About", "Showcase", "Community"] },
                                { title: "Resources", links: ["Docs", "Guides", "Support"] },
                                { title: "Legal", links: ["Privacy", "Terms", "Security"] },
                            ].map((section, i) => (
                                <div key={i}>
                                    <h4 className="text-xs text-white/40 font-mono uppercase tracking-wider mb-6">{section.title}</h4>
                                    <ul className="space-y-3">
                                        {section.links.map((link, j) => (
                                            <li key={j}>
                                                <Link href="#" className="text-sm text-white/70 hover:text-white font-light transition-colors">
                                                    {link}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bottom bar */}
                    <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-xs text-white/40 font-mono">
                            © {new Date().getFullYear()} Verdict. All rights reserved.
                        </p>
                        <div className="flex items-center gap-6">
                            {['GitHub', 'Twitter', 'LinkedIn'].map((social) => (
                                <a key={social} href="#" className="text-xs text-white/60 hover:text-white font-mono uppercase tracking-wider transition-colors">
                                    {social}
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

// ============================================================================
// MAIN PAGE with Lenis Smooth Scroll
// ============================================================================
export default function LandingPage() {
    const lenisRef = useRef<Lenis | null>(null);

    useEffect(() => {
        // Initialize Lenis
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });

        lenisRef.current = lenis;

        // Animation frame
        function raf(time: number) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);

        return () => {
            lenis.destroy();
        };
    }, []);

    return (
        <div className="bg-white">
            <style jsx global>{`
                @keyframes progress {
                    from { width: 0%; }
                    to { width: 100%; }
                }
                .animate-progress {
                    animation: progress linear;
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
            <Navigation />
            <Hero />
            <Subheadline />
            <CarouselSection />
            <ProductList />
            <MissionSection />
            <Footer />
        </div>
    );
}
