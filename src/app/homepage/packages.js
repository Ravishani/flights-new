"use client";

import Link from "next/link";
import {
    IconArrowUpRight,
    IconCalendar,
    IconMapPin,
    IconSparkles,
    IconStarFilled,
    IconShieldCheck,
    IconWallet,
    IconHeadset,
    IconChevronRight,
} from "@tabler/icons-react";

const packages = [
    {
        id: "01",
        slug: "dubai",
        title: "Dubai",
        country: "United Arab Emirates",
        subtitle: "Luxury escapes, iconic skylines & desert adventures",
        duration: "4 Nights / 5 Days",
        price: "₹39,999",
        rating: "4.8",
        reviews: "128",
        badge: "Signature",
        image:
            "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=90",
    },
    {
        id: "02",
        slug: "kashmir",
        title: "Kashmir",
        country: "India",
        subtitle: "Snow-capped mountains, lakes & timeless beauty",
        duration: "5 Nights / 6 Days",
        price: "₹24,999",
        rating: "4.9",
        reviews: "96",
        badge: "Popular",
        image:
            "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1400&q=90",
    },
    {
        id: "03",
        slug: "maldives",
        title: "Maldives",
        country: "Indian Ocean",
        subtitle: "Private islands, turquoise waters & serene luxury",
        duration: "4 Nights / 5 Days",
        price: "₹54,999",
        rating: "4.9",
        reviews: "84",
        badge: "Luxury",
        image:
            "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=90",
    },
    {
        id: "04",
        slug: "europe",
        title: "Europe",
        country: "Multiple Countries",
        subtitle: "Iconic cities, culture, cuisine & unforgettable moments",
        duration: "7 Nights / 8 Days",
        price: "₹89,999",
        rating: "4.8",
        reviews: "72",
        badge: "Trending",
        image:
            "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=90",
    },
];

const benefits = [
    {
        icon: IconSparkles,
        title: "500+ Curated Trips",
        description: "Handpicked experiences",
    },
    {
        icon: IconWallet,
        title: "Best Value",
        description: "Great trips, better prices",
    },
    {
        icon: IconHeadset,
        title: "24/7 Support",
        description: "We're here when you need us",
    },
];

export default function HolidayPackages() {
    const featured = packages[0];
    const secondary = packages.slice(1);

    return (
        <section className="relative overflow-hidden py-16 sm:py-20 lg:py-24">

            <div className="pointer-events-none absolute -left-52 top-10 h-[500px] w-[500px] rounded-full bg-accent/10 blur-[120px]" />
            <div className="pointer-events-none absolute -right-52 bottom-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]" />

            <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">

                <div className="mb-10 flex flex-col justify-between gap-7 sm:mb-12 lg:mb-14 lg:flex-row lg:items-end">

                    <div className="max-w-2xl">

                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-surface px-3 py-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />

                            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary">
                                Explore & Escape
                            </span>
                        </div>

                        <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.05em] text-primary-dark sm:text-[42px] lg:text-[50px]">
                            Holidays made for
                            <span className="ml-2 font-serif font-medium italic text-primary">
                                unforgettable moments.
                            </span>
                        </h2>

                        <p className="mt-4 max-w-xl text-[14px] leading-6 text-muted sm:text-[15px]">
                            Discover thoughtfully designed holiday packages
                            featuring beautiful destinations, memorable stays
                            and experiences worth travelling for.
                        </p>
                    </div>

                    <Link
                        href="/holiday-packages"
                        className="group inline-flex w-fit items-center gap-2 rounded-[8px] border border-primary bg-primary px-5 py-3.5 text-xs font-bold text-white shadow-[0_10px_25px_rgba(23,70,162,0.14)] transition-all duration-300 hover:bg-primary-dark"
                    >
                        View all holidays

                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10">
                            <IconArrowUpRight
                                size={14}
                                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </span>
                    </Link>
                </div>

                <div className="hidden lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:gap-5">

                    <Link
                        href={`/holiday-packages/${featured.slug}`}
                        className="group relative h-[610px] overflow-hidden rounded-[8px] bg-surface shadow-[0_20px_60px_rgba(23,32,51,0.10)]"
                    >
                        <img
                            src={featured.image}
                            alt={featured.title}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.055]"
                        />

<div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
                        <div className="absolute left-7 right-7 top-7 flex items-center justify-between">

                            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-xl">
                                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                {featured.badge}
                            </span>

                            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-primary">
                                <IconArrowUpRight size={18} />
                            </span>
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-9">

                            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-white/70">
                                <IconMapPin size={14} />
                                {featured.country}
                            </div>

                            <h3 className="text-[54px] font-bold leading-none tracking-[-0.05em] text-white">
                                {featured.title}
                            </h3>

                            <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/65">
                                {featured.subtitle}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-2">

                                <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3.5 py-2.5 text-[10px] font-medium text-white backdrop-blur-xl">
                                    <IconCalendar size={13} />
                                    {featured.duration}
                                </span>

                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/10 px-3.5 py-2.5 text-[10px] font-medium text-white backdrop-blur-xl">
                                    <IconStarFilled
                                        size={10}
                                        className="text-accent"
                                    />
                                    {featured.rating}
                                    <span className="text-white/40">
                                        ({featured.reviews})
                                    </span>
                                </span>
                            </div>

                            <div className="mt-6 flex items-end justify-between border-t border-white/15 pt-5">

                                <div>
                                    <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-white/45">
                                        Package starts from
                                    </p>

                                    <div className="mt-1 flex items-baseline gap-1.5">
                                        <span className="text-[27px] font-bold tracking-tight text-white">
                                            {featured.price}
                                        </span>

                                        <span className="text-[10px] text-white/45">
                                            / person
                                        </span>
                                    </div>
                                </div>

                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/70 transition-colors group-hover:text-white">
                                    Explore package
                                    <IconChevronRight size={14} />
                                </span>
                            </div>
                        </div>
                    </Link>

                    <div className="grid grid-cols-2 gap-5">

                        {secondary.map((item) => (
                            <Link
                                href={`/holiday-packages/${item.slug}`}
                                key={item.slug}
                                className={`group relative overflow-hidden rounded-[8px] bg-surface shadow-[0_14px_45px_rgba(23,32,51,0.08)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(23,32,51,0.12)] ${
                                    item.slug === "europe"
                                        ? "col-span-2 min-h-[295px]"
                                        : "min-h-[295px]"
                                }`}
                            >

                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.07]"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

                                <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[8px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-xl">
                                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                    {item.badge}
                                </span>

                                <span className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xl transition-all duration-300 group-hover:bg-white group-hover:text-primary">
                                    <IconArrowUpRight size={15} />
                                </span>

                                <div className="absolute bottom-0 left-0 right-0 p-5">

                                    <div className="flex items-center gap-1.5 text-[10px] font-medium text-white/60">
                                        <IconMapPin size={11} />
                                        {item.country}
                                    </div>

                                    <h3 className="mt-1 text-[28px] font-bold tracking-[-0.035em] text-white">
                                        {item.title}
                                    </h3>

                                    <p className="mt-1 line-clamp-1 text-[11px] leading-5 text-white/55">
                                        {item.subtitle}
                                    </p>

                                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">

                                        <div className="flex items-center gap-3 text-[9px] text-white/60">

                                            <span className="flex items-center gap-1.5">
                                                <IconCalendar size={11} />
                                                {item.duration}
                                            </span>

                                            <span className="h-1 w-1 rounded-full bg-white/25" />

                                            <span className="flex items-center gap-1">
                                                <IconStarFilled
                                                    size={9}
                                                    className="text-accent"
                                                />
                                                {item.rating}
                                            </span>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-[7px] font-semibold uppercase tracking-[0.16em] text-white/35">
                                                From
                                            </p>

                                            <p className="mt-0.5 text-[15px] font-bold text-white">
                                                {item.price}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-3 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

                    {packages.map((item) => (
                        <Link
                            href={`/holiday-packages/${item.slug}`}
                            key={item.slug}
                            className="group relative min-w-[300px] overflow-hidden rounded-[8px] bg-surface shadow-[0_12px_35px_rgba(23,32,51,0.10)] sm:min-w-[350px]"
                        >
                            <div className="relative h-[435px]">

                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-primary-dark via-primary-dark/15 to-transparent" />

                                <div className="absolute left-4 right-4 top-4 flex items-center justify-between">

                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-xl">
                                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                        {item.badge}
                                    </span>

                                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xl">
                                        <IconArrowUpRight size={15} />
                                    </span>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 p-5">

                                    <div className="flex items-center gap-1.5 text-xs text-white/65">
                                        <IconMapPin size={13} />
                                        {item.country}
                                    </div>

                                    <h3 className="mt-1 text-[32px] font-bold tracking-[-0.04em] text-white">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2 text-xs leading-5 text-white/60">
                                        {item.subtitle}
                                    </p>

                                    <div className="mt-4 flex gap-2">

                                        <span className="rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-[9px] font-medium text-white backdrop-blur-xl">
                                            {item.duration}
                                        </span>

                                        <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-[9px] font-medium text-white backdrop-blur-xl">
                                            <IconStarFilled
                                                size={9}
                                                className="text-accent"
                                            />
                                            {item.rating}
                                        </span>
                                    </div>

                                    <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">

                                        <div>
                                            <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-white/40">
                                                Starting from
                                            </p>

                                            <p className="mt-1 text-xl font-bold text-white">
                                                {item.price}
                                            </p>
                                        </div>

                                        <span className="flex items-center gap-1 text-[10px] font-semibold text-white/70">
                                            Explore
                                            <IconChevronRight size={13} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="mt-8">

                    <div className="overflow-hidden rounded-[24px] border border-border bg-background shadow-[0_8px_30px_rgba(23,32,51,0.04)]">

                        <div className="grid lg:grid-cols-3">

                            {benefits.map((benefit, index) => {
                                const Icon = benefit.icon;

                                return (
                                    <div
                                        key={benefit.title}
                                        className={`group flex items-center gap-4 px-5 py-5 sm:px-7 lg:px-8 lg:py-6 ${
                                            index !== benefits.length - 1
                                                ? "border-b border-border lg:border-b-0 lg:border-r"
                                                : ""
                                        }`}
                                    >

                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] bg-surface text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                                            <Icon
                                                size={20}
                                                stroke={1.8}
                                            />
                                        </div>

                                        <div>
                                            <h4 className="text-[14px] font-bold text-foreground">
                                                {benefit.title}
                                            </h4>

                                            <p className="mt-0.5 text-[10px] leading-5 text-muted">
                                                {benefit.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-3 flex items-center justify-center gap-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-muted">
                        <IconShieldCheck
                            size={13}
                            className="text-primary"
                        />
                        Trusted travel experiences
                        <span className="h-1 w-1 rounded-full bg-border" />
                        Travel with confidence
                    </div>
                </div>
            </div>
        </section>
    );
}