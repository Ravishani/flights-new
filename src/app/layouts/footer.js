"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    IconArrowUp,
    IconBrandFacebook,
    IconBrandInstagram,
    IconBrandX,
    IconBrandYoutube,
    IconChevronRight,
    IconMail,
    IconMapPin,
    IconSend,
    IconShieldCheck,
    IconWorld,
    IconPlaneTilt,
    IconSparkles,
    IconHeadset,
    IconCheck,
} from "@tabler/icons-react";

const destinations = [
    { name: "Dubai", href: "/holiday-packages/dubai" },
    { name: "Kashmir", href: "/holiday-packages/kashmir" },
    { name: "Maldives", href: "/holiday-packages/maldives" },
    { name: "Europe", href: "/holiday-packages/europe" },
];

const travelLinks = [
    { name: "Holiday Packages", href: "/holiday-packages" },
    { name: "Hotels", href: "/hotels" },
    { name: "Flights", href: "/flights" },
    { name: "Experiences", href: "/experiences" },
    { name: "Travel Blog", href: "/blog" },
];

const companyLinks = [
    { name: "About Tranzift", href: "/about" },
    { name: "Contact Us", href: "/contact" },
    { name: "Partner With Us", href: "/partners" },
    { name: "Careers", href: "/careers" },
];

const socials = [
    {
        label: "Facebook",
        href: "#",
        icon: <IconBrandFacebook size={17} />,
    },
    {
        label: "Instagram",
        href: "#",
        icon: <IconBrandInstagram size={17} />,
    },
    {
        label: "X",
        href: "#",
        icon: <IconBrandX size={16} />,
    },
    {
        label: "YouTube",
        href: "#",
        icon: <IconBrandYoutube size={18} />,
    },
];

export default function Footer() {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [email, setEmail] = useState("");

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const documentHeight =
                document.documentElement.scrollHeight - window.innerHeight;

            const progress =
                documentHeight > 0
                    ? Math.min(100, Math.max(0, (scrollTop / documentHeight) * 100))
                    : 0;

            setScrollProgress(progress);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleSubscribe = (event) => {
        event.preventDefault();

        if (!email.trim()) return;
    };

    return (
        <footer className="relative isolate overflow-hidden bg-[#080B14] text-white">
            <div className="pointer-events-none absolute -left-40 -top-32 h-[420px] w-[420px] rounded-full bg-primary/20 blur-[130px]" />
            <div className="pointer-events-none absolute -right-40 top-1/3 h-[400px] w-[400px] rounded-full bg-accent/10 blur-[140px]" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-[220px] w-[420px] rounded-full bg-primary/10 blur-[120px]" />

            <div className="relative mx-auto max-w-[1480px] px-5 sm:px-7 lg:px-10 xl:px-12">
                <div className="grid gap-10 py-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.35fr_0.8fr_0.95fr_0.8fr_1.15fr] lg:gap-8 lg:py-14">
                    <div>
                        <Link
                            href="/"
                            className="group inline-flex items-center gap-3"
                        >
                            <span className="relative flex h-12 w-12 items-center justify-center rounded-[8px] bg-gradient-to-br from-white to-slate-200 text-primary-dark shadow-[0_8px_30px_rgba(255,255,255,0.12)] transition duration-300 group-hover:-rotate-6 group-hover:scale-105">
                                <IconPlaneTilt
                                    size={25}
                                    stroke={1.8}
                                    className="-rotate-12"
                                />
                            </span>

                            <span>
                                <span className="block text-[25px] font-black leading-none tracking-[-0.06em] text-white">
                                    Travel<span className="text-accent">Pro</span>
                                </span>

                                <span className="mt-1.5 block text-[8px] font-bold uppercase tracking-[0.27em] text-white/35">
                                    Explore beyond boundaries
                                </span>
                            </span>
                        </Link>

                        <p className="mt-5 max-w-[290px] text-[13px] leading-[1.9] text-white/45">
                            Discover incredible destinations, find better travel
                            experiences and make every journey worth remembering.
                        </p>

                        <div className="mt-6 flex items-center gap-2">
                            {socials.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    aria-label={social.label}
                                    className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-white/[0.09] bg-white/[0.035] text-white/55 transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:bg-accent hover:text-white hover:shadow-[0_8px_25px_rgba(0,0,0,0.2)]"
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>

                        <div className="mt-6 flex items-center gap-2 text-[10px] font-semibold text-white/35">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
                            Your next journey starts here
                        </div>
                    </div>

                    <FooterColumn
                        title="Destinations"
                        subtitle="Explore places"
                        links={destinations}
                    />

                    <FooterColumn
                        title="Travel"
                        subtitle="Plan your journey"
                        links={travelLinks}
                    />

                    <FooterColumn
                        title="Company"
                        subtitle="Get to know us"
                        links={companyLinks}
                    />

                    <div>
                        <div className="mb-5">
                            <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-accent/10 text-accent">
                                    <IconSparkles size={15} />
                                </span>

                                <h3 className="text-[12px] font-black uppercase tracking-[0.17em] text-white/80">
                                    Travel Updates
                                </h3>
                            </div>

                            <p className="mt-3 text-[13px] leading-6 text-white/40">
                                Get travel inspiration, destination ideas and
                                exclusive offers delivered to your inbox.
                            </p>
                        </div>

                        <form onSubmit={handleSubscribe} className="relative">
                            <div className="relative flex h-[50px] items-center rounded-[8px] border border-white/10 bg-white/[0.045] p-1 transition duration-300 focus-within:border-accent/50 focus-within:bg-white/[0.07]">
                                <IconMail
                                    size={17}
                                    className="ml-3 shrink-0 text-white/35"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="Enter your email"
                                    required
                                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-[12px] text-white outline-none placeholder:text-white/30"
                                />

                                <button
                                    type="submit"
                                    aria-label="Subscribe"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-accent text-white shadow-lg transition duration-300 hover:bg-primary hover:shadow-accent/20"
                                >
                                    <IconSend size={16} />
                                </button>
                            </div>
                        </form>

                        <div className="mt-3 flex items-center gap-2 text-[10px] text-white/30">
                            <IconShieldCheck size={14} className="text-emerald-400/70" />
                            No spam. Unsubscribe anytime.
                        </div>

                        <div className="mt-6 flex items-center gap-3 border-t border-white/[0.08] pt-4">
                            <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-white/[0.05] text-accent">
                                <IconHeadset size={18} />
                            </div>

                            <div>
                                <p className="text-[11px] font-bold text-white/75">
                                    Need travel assistance?
                                </p>

                                <Link
                                    href="/contact"
                                    className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold text-accent transition hover:text-white"
                                >
                                    Contact our team
                                    <IconChevronRight size={12} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-y border-white/[0.08] py-5">
                    <div className="grid gap-4 sm:grid-cols-3 sm:gap-3">
                        <InfoCard
                            icon={<IconWorld size={19} />}
                            title="Explore Worldwide"
                            text="Discover destinations across the globe"
                        />

                        <InfoCard
                            icon={<IconShieldCheck size={19} />}
                            title="Travel with Confidence"
                            text="Plan your journey with peace of mind"
                        />

                        <InfoCard
                            icon={<IconMapPin size={19} />}
                            title="Made for Travellers"
                            text="Travel experiences built around you"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-[11px] font-medium text-white/35">
                            © 2026 TravelPro. All rights reserved.
                        </p>

                        <p className="mt-1 text-[10px] text-white/20">
                            Explore more. Experience more.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link
                            href="/privacy-policy"
                            className="text-[11px] font-medium text-white/35 transition hover:text-accent"
                        >
                            Privacy Policy
                        </Link>

                        <Link
                            href="/terms"
                            className="text-[11px] font-medium text-white/35 transition hover:text-accent"
                        >
                            Terms & Conditions
                        </Link>

                        <Link
                            href="/refund-policy"
                            className="text-[11px] font-medium text-white/35 transition hover:text-accent"
                        >
                            Refund Policy
                        </Link>
                    </div>
                </div>
            </div>

            <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className={`group fixed bottom-5 right-5 z-50 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-primary-dark text-white shadow-[0_10px_35px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:scale-105 sm:bottom-7 sm:right-7 ${
                    scrollProgress > 5
                        ? "visible translate-y-0 opacity-100"
                        : "invisible translate-y-5 opacity-0"
                }`}
            >
                <svg
                    className="absolute inset-0 h-full w-full -rotate-90"
                    viewBox="0 0 52 52"
                >
                    <circle
                        cx="26"
                        cy="26"
                        r="22"
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="2.5"
                    />

                    <circle
                        cx="26"
                        cy="26"
                        r="22"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 22}
                        strokeDashoffset={
                            2 * Math.PI * 22 -
                            (scrollProgress / 100) * (2 * Math.PI * 22)
                        }
                        className="transition-[stroke-dashoffset] duration-150"
                    />
                </svg>

                <span className="absolute inset-[7px] rounded-full bg-primary-dark transition duration-300 group-hover:bg-primary" />

                <IconArrowUp
                    size={19}
                    className="relative z-10 transition duration-300 group-hover:-translate-y-0.5"
                />
            </button>
        </footer>
    );
}

function FooterColumn({ title, subtitle, links }) {
    return (
        <div>
            <h3 className="text-[12px] font-black uppercase tracking-[0.17em] text-white/80">
                {title}
            </h3>

            <p className="mt-1.5 text-[10px] text-white/25">
                {subtitle}
            </p>

            <ul className="mt-5 space-y-3.5">
                {links.map((item) => (
                    <li key={item.name}>
                        <Link
                            href={item.href}
                            className="group inline-flex items-center gap-1.5 text-[12px] font-medium text-white/40 transition duration-300 hover:translate-x-1 hover:text-accent"
                        >
                            <span>{item.name}</span>

                            <IconChevronRight
                                size={13}
                                className="translate-x-[-4px] opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function InfoCard({ icon, title, text }) {
    return (
        <div className="group flex items-center gap-3 rounded-[8px] border border-transparent px-2 py-2 transition duration-300 hover:border-white/[0.07] hover:bg-white/[0.025]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-white/[0.045] text-accent/80 transition duration-300 group-hover:bg-accent group-hover:text-white">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-[11px] font-bold text-white/65">
                    {title}
                </p>

                <p className="mt-1 text-[10px] leading-4 text-white/30">
                    {text}
                </p>
            </div>
        </div>
    );
}