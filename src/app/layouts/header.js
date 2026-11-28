
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    IconPlane,
    IconBuilding,
    IconChevronDown,
    IconWorld,
    IconUserCircle,
    IconMenu2,
    IconX,
    IconUsers,
    IconBriefcase,
    IconTag,
    IconHeadset,
    IconArrowRight,
    IconSparkles,
    IconBeach,
    IconCompass,
    IconMapPin,
    IconSearch,
    IconHeart,
    IconCheck,
    IconShieldCheck,
    IconGlobe,
    IconArrowUpRight,
} from '@tabler/icons-react';

const holidayPackages = [
    {
        title: 'International',
        subtitle: 'Explore the world',
        href: '/holiday-packages/international',
        image: '/images/1.jpg',
        icon: IconWorld,
    },
    {
        title: 'Domestic',
        subtitle: 'Discover India',
        href: '/holiday-packages/domestic',
        image: '/images/2.jpg',
        icon: IconMapPin,
    },
    {
        title: 'Beach Holidays',
        subtitle: 'Relax by the sea',
        href: '/holiday-packages/beach',
        image: '/images/3.jpg',
        icon: IconBeach,
    },
    {
        title: 'Adventure',
        subtitle: 'Feel the thrill',
        href: '/holiday-packages/adventure',
        image: '/images/1.jpg',
        icon: IconCompass,
    },
    {
        title: 'Honeymoon',
        subtitle: 'Made for two',
        href: '/holiday-packages/honeymoon',
        image: '/images/2.jpg',
        icon: IconHeart,
    },
    {
        title: 'Family Trips',
        subtitle: 'Memories together',
        href: '/holiday-packages/family',
        image: '/images/3.jpg',
        icon: IconUsers,
    },
];

const currencies = [
    { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
    { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
    { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
    { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪' },
    { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
];

const languages = [
    { code: 'EN', name: 'English', native: 'English' },
    { code: 'HI', name: 'Hindi', native: 'हिन्दी' },
    { code: 'AR', name: 'Arabic', native: 'العربية' },
];

const mainLinks = [
    {
        title: 'Deals',
        href: '/deals',
        icon: IconTag,
        badge: 'Hot',
        description: 'Exclusive travel offers',
    },
    {
        title: 'My Trips',
        href: '/my-trips',
        icon: IconBriefcase,
        description: 'Manage your bookings',
    },
    {
        title: 'Support',
        href: '/support',
        icon: IconHeadset,
        description: "We're here to help",
    },
];

const primaryButton =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[var(--primary-dark)] to-[var(--primary)] font-extrabold text-white shadow-lg shadow-purple-900/15 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl';

export default function Header() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileSubMenu, setMobileSubMenu] = useState(null);

    const [activeMenu, setActiveMenu] = useState(null);
    const [currency, setCurrency] = useState('INR');
    const [language, setLanguage] = useState('EN');

    useEffect(() => {
        const savedCurrency = localStorage.getItem('travelpro_currency');
        const savedLanguage = localStorage.getItem('travelpro_language');

        if (savedCurrency && currencies.some((item) => item.code === savedCurrency)) {
            setCurrency(savedCurrency);
        }

        if (savedLanguage && languages.some((item) => item.code === savedLanguage)) {
            setLanguage(savedLanguage);
        }
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
                setMobileSubMenu(null);
                setActiveMenu(null);
            }
        };

        document.addEventListener('keydown', handleEscape);

        return () => {
            document.body.style.overflow = '';
            document.removeEventListener('keydown', handleEscape);
        };
    }, [mobileOpen]);

    const closeMobile = () => {
        setMobileOpen(false);
        setMobileSubMenu(null);
    };

    const closeMenus = () => setActiveMenu(null);

    const toggleMenu = (menu) => {
        setActiveMenu((current) => current === menu ? null : menu);
    };

    const selectCurrency = (value) => {
        setCurrency(value);
        localStorage.setItem('travelpro_currency', value);
        closeMenus();
        setMobileSubMenu(null);
    };

    const selectLanguage = (value) => {
        setLanguage(value);
        localStorage.setItem('travelpro_language', value);
        closeMenus();
        setMobileSubMenu(null);
    };

    return (
        <>
            <header className="sticky top-0 z-[80] w-full">
                <div className="hidden bg-[var(--primary-dark)] text-white lg:block">
                    <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-6 xl:px-8">
                        <div className="flex items-center gap-5 text-[10px] font-semibold tracking-wide text-white/75">
                            <TopInfo icon={IconShieldCheck} text="Best price guarantee" />
                            <TopInfo icon={IconUsers} text="Trusted by 50K+ travellers" />
                            <TopInfo icon={IconHeadset} text="24/7 travel support" />
                        </div>

                        <div className="flex items-center gap-2 text-[11px]">
                            <span className="text-white/50">Need help?</span>
                            <a
                                href="tel:+911234567890"
                                className="font-extrabold text-white transition hover:text-sky-300"
                            >
                                +91 12345 67890
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-b border-slate-200/80 bg-white/95 shadow-[0_5px_25px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                    <div className="mx-auto flex h-[70px] max-w-[1440px] items-center px-4 sm:px-6 xl:px-8">
                        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary-dark)] to-[var(--primary)] text-white shadow-lg shadow-purple-900/20 transition duration-300 group-hover:-rotate-6 group-hover:scale-105">
                                <IconPlane size={22} stroke={1.8} className="-rotate-12" />
                            </div>

                            <div>
                                <div className="text-[19px] font-black leading-none tracking-tight text-[var(--primary-dark)]">
                                    Travel<span className="text-[var(--primary)]">Pro</span>
                                </div>
                                <div className="mt-1 text-[8px] font-bold uppercase tracking-[0.23em] text-slate-400">
                                    Travel smarter
                                </div>
                            </div>
                        </Link>

                        <nav className="ml-7 hidden h-full items-center gap-1 lg:flex xl:ml-10">
                            <NavLink href="/" title="Home" />

                            <DesktopDropdown
                                label="Book"
                                open={activeMenu === 'book'}
                                onClick={() => toggleMenu('book')}
                                onMouseEnter={() => setActiveMenu('book')}
                                onMouseLeave={closeMenus}
                            >
                                <BookDropdown onNavigate={closeMenus} />
                            </DesktopDropdown>

                            <DesktopDropdown
                                label="Holiday Packages"
                                open={activeMenu === 'holiday'}
                                onClick={() => toggleMenu('holiday')}
                                onMouseEnter={() => setActiveMenu('holiday')}
                                onMouseLeave={closeMenus}
                                wide
                            >
                                <HolidayDropdown onNavigate={closeMenus} />
                            </DesktopDropdown>

                            {mainLinks.map((item) => {
                                const ItemIcon = item.icon;

                                return (
                                    <Link
                                        key={item.title}
                                        href={item.href}
                                        className="group relative flex h-10 items-center gap-2 rounded-lg px-3 text-[12px] font-bold text-slate-600 transition hover:bg-purple-50 hover:text-[var(--primary)]"
                                    >
                                        <ItemIcon size={16} stroke={1.8} />
                                        {item.title}

                                        {item.badge && (
                                            <span className="absolute -right-1 -top-1 rounded-full bg-orange-500 px-1.5 py-0.5 text-[7px] font-black text-white">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="ml-auto hidden items-center gap-1 lg:flex">
                            <DesktopSelector
                                label="Currency"
                                value={currency}
                                open={activeMenu === 'currency'}
                                onClick={() => toggleMenu('currency')}
                                onMouseEnter={() => setActiveMenu('currency')}
                                onMouseLeave={closeMenus}
                                icon={<span className="text-base">{currencies.find((item) => item.code === currency)?.flag || '🇮🇳'}</span>}
                            >
                                <SelectorContent
                                    title="Display currency"
                                    items={currencies}
                                    selected={currency}
                                    onSelect={selectCurrency}
                                    type="currency"
                                />
                            </DesktopSelector>

                            <DesktopSelector
                                label="Language"
                                value={language}
                                open={activeMenu === 'language'}
                                onClick={() => toggleMenu('language')}
                                onMouseEnter={() => setActiveMenu('language')}
                                onMouseLeave={closeMenus}
                                icon={<IconGlobe size={16} />}
                            >
                                <SelectorContent
                                    title="Choose language"
                                    items={languages}
                                    selected={language}
                                    onSelect={selectLanguage}
                                    type="language"
                                />
                            </DesktopSelector>

                            <div className="mx-2 h-7 w-px bg-slate-200" />

                            <Link
                                href="/login"
                                className="flex h-10 items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold text-slate-600 transition hover:bg-purple-50 hover:text-[var(--primary)]"
                            >
                                <IconUserCircle size={18} />
                                Sign in
                            </Link>

                            <Link
                                href="/plan-trip"
                                className={`${primaryButton} group h-10 px-4 text-[10px]`}
                            >
                                <IconSparkles size={15} />
                                Plan My Trip
                                <IconArrowRight size={14} className="transition group-hover:translate-x-1" />
                            </Link>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open menu"
                            className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-purple-200 hover:bg-purple-50 hover:text-[var(--primary)] lg:hidden"
                        >
                            <IconMenu2 size={22} />
                        </button>
                    </div>
                </div>
            </header>

            <div className={`fixed inset-0 z-[100] lg:hidden ${mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
                <div
                    onClick={closeMobile}
                    className={`absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? 'opacity-100' : 'opacity-0'}`}
                />

                <div
                    className={`absolute right-0 top-0 flex h-[100dvh] w-[min(92%,430px)] flex-col overflow-hidden bg-white shadow-[-20px_0_80px_rgba(15,23,42,0.25)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${mobileOpen ? 'translate-x-0' : 'translate-x-full'}`}
                >
                    <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[var(--primary-dark)] via-[var(--primary)] to-purple-500 px-5 pb-5 pt-5 text-white">
                        <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
                        <div className="absolute -bottom-20 left-12 h-40 w-40 rounded-full bg-sky-300/10 blur-3xl" />

                        <div className="relative flex items-center justify-between">
                            <Link href="/" onClick={closeMobile} className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md">
                                    <IconPlane size={22} className="-rotate-12" />
                                </div>

                                <div>
                                    <div className="text-[19px] font-black leading-none">
                                        Travel<span className="text-sky-300">Pro</span>
                                    </div>
                                    <div className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-white/60">
                                        Travel smarter
                                    </div>
                                </div>
                            </Link>

                            <button
                                type="button"
                                onClick={closeMobile}
                                aria-label="Close menu"
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
                            >
                                <IconX size={20} />
                            </button>
                        </div>

                        <Link
                            href="/holiday-packages"
                            onClick={closeMobile}
                            className="relative mt-5 flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-md"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                                <IconSearch size={17} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-bold text-white">
                                    Where do you want to go?
                                </p>
                                <p className="mt-0.5 text-[9px] text-white/55">
                                    Explore destinations and holidays
                                </p>
                            </div>

                            <IconArrowUpRight size={17} className="text-white/70" />
                        </Link>
                    </div>

                    <div className="relative flex-1 overflow-hidden">
                        <div className={`absolute inset-0 flex flex-col overflow-y-auto bg-white transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${mobileSubMenu ? '-translate-x-full' : 'translate-x-0'}`}>
                            <div className="px-4 pb-5 pt-5">
                                <div className="mb-4 flex items-end justify-between px-2">
                                    <div>
                                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--primary)]">
                                            Explore
                                        </p>
                                        <h3 className="mt-1 text-[17px] font-black text-slate-900">
                                            Plan your perfect trip
                                        </h3>
                                    </div>

                                    <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[8px] font-black text-emerald-600">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        24/7 Support
                                    </span>
                                </div>

                                <div className="space-y-1">
                                    <MobileNavLink
                                        href="/"
                                        icon={IconWorld}
                                        title="Home"
                                        description="Discover amazing destinations"
                                        onClick={closeMobile}
                                    />

                                    <MobileNavButton
                                        icon={IconPlane}
                                        title="Book"
                                        description="Flights and hotels"
                                        onClick={() => setMobileSubMenu('book')}
                                    />

                                    <MobileNavButton
                                        icon={IconBeach}
                                        title="Holiday Packages"
                                        description="Curated trips and experiences"
                                        badge="POPULAR"
                                        orange
                                        onClick={() => setMobileSubMenu('holiday')}
                                    />

                                    {mainLinks.map((item) => (
                                        <MobileNavLink
                                            key={item.title}
                                            href={item.href}
                                            icon={item.icon}
                                            title={item.title}
                                            description={item.description}
                                            badge={item.badge}
                                            onClick={closeMobile}
                                        />
                                    ))}
                                </div>

                                <div className="my-5 h-px bg-slate-100" />

                                <p className="mb-2 px-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                                    Preferences
                                </p>

                                <div className="space-y-1">
                                    <MobileNavButton
                                        icon={IconWorld}
                                        title="Currency"
                                        description="Choose display currency"
                                        value={`${currencies.find((item) => item.code === currency)?.flag || '🇮🇳'} ${currency}`}
                                        onClick={() => setMobileSubMenu('currency')}
                                    />

                                    <MobileNavButton
                                        icon={IconGlobe}
                                        title="Language"
                                        description="Choose preferred language"
                                        value={language}
                                        onClick={() => setMobileSubMenu('language')}
                                    />
                                </div>
                            </div>

                            <div className="mt-auto border-t border-slate-100 bg-white p-4">
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href="/login"
                                        onClick={closeMobile}
                                        className="flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 text-[10px] font-black text-slate-700 transition hover:border-purple-200 hover:bg-purple-50 hover:text-[var(--primary)]"
                                    >
                                        <IconUserCircle size={17} />
                                        Sign in
                                    </Link>

                                    <Link
                                        href="/plan-trip"
                                        onClick={closeMobile}
                                        className={`${primaryButton} h-11 text-[10px]`}
                                    >
                                        <IconSparkles size={15} />
                                        Plan My Trip
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className={`absolute inset-0 overflow-y-auto bg-white transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${mobileSubMenu ? 'translate-x-0' : 'translate-x-full'}`}>
                            {mobileSubMenu === 'book' && (
                                <MobileSubMenu
                                    title="Book"
                                    subtitle="Start your next journey"
                                    icon={IconPlane}
                                    onBack={() => setMobileSubMenu(null)}
                                >
                                    <div className="space-y-3">
                                        <MobileBookCard
                                            href="/flights"
                                            title="Flights"
                                            description="Compare fares and find flights for your next journey."
                                            icon={IconPlane}
                                            onClick={closeMobile}
                                        />

                                        <MobileBookCard
                                            href="/hotels"
                                            title="Hotels"
                                            description="Discover comfortable stays around the world."
                                            icon={IconBuilding}
                                            sky
                                            onClick={closeMobile}
                                        />
                                    </div>
                                </MobileSubMenu>
                            )}

                            {mobileSubMenu === 'holiday' && (
                                <MobileHolidayMenu
                                    onBack={() => setMobileSubMenu(null)}
                                    onClose={closeMobile}
                                />
                            )}

                            {mobileSubMenu === 'currency' && (
                                <MobileSubMenu
                                    title="Currency"
                                    subtitle="Select your preferred currency"
                                    icon={IconWorld}
                                    onBack={() => setMobileSubMenu(null)}
                                >
                                    <div className="space-y-2">
                                        {currencies.map((item) => (
                                            <SelectionCard
                                                key={item.code}
                                                selected={currency === item.code}
                                                onClick={() => selectCurrency(item.code)}
                                                leading={<span className="text-2xl">{item.flag}</span>}
                                                title={item.code}
                                                subtitle={item.name}
                                            />
                                        ))}
                                    </div>
                                </MobileSubMenu>
                            )}

                            {mobileSubMenu === 'language' && (
                                <MobileSubMenu
                                    title="Language"
                                    subtitle="Choose your preferred language"
                                    icon={IconGlobe}
                                    onBack={() => setMobileSubMenu(null)}
                                >
                                    <div className="space-y-2">
                                        {languages.map((item) => (
                                            <SelectionCard
                                                key={item.code}
                                                selected={language === item.code}
                                                onClick={() => selectLanguage(item.code)}
                                                leading={
                                                    <span className="text-[11px] font-black">
                                                        {item.code}
                                                    </span>
                                                }
                                                title={item.name}
                                                subtitle={item.native}
                                            />
                                        ))}
                                    </div>
                                </MobileSubMenu>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function TopInfo({ icon: ItemIcon, text }) {
    return (
        <span className="flex items-center gap-1.5">
            <ItemIcon size={13} className="text-sky-300" />
            {text}
        </span>
    );
}

function NavLink({ href, title }) {
    return (
        <Link
            href={href}
            className="relative flex h-10 items-center rounded-lg px-3 text-[12px] font-bold text-slate-600 transition hover:bg-purple-50 hover:text-[var(--primary)]"
        >
            {title}
        </Link>
    );
}

function DesktopDropdown({
    label,
    open,
    onClick,
    onMouseEnter,
    onMouseLeave,
    wide,
    children,
}) {
    return (
        <div
            className="relative flex h-full items-center"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <button
                type="button"
                onClick={onClick}
                aria-expanded={open}
                className={`group flex h-10 items-center gap-1.5 rounded-lg px-3 text-[12px] font-bold transition ${
                    open
                        ? 'bg-purple-50 text-[var(--primary)]'
                        : 'text-slate-600 hover:bg-purple-50 hover:text-[var(--primary)]'
                }`}
            >
                {label}
                <IconChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </button>

            <div className={`absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2 transition-all duration-200 ${open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0'}`}>
                <div className={`overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.16)] ${wide ? 'w-[790px]' : 'w-[440px]'}`}>
                    {children}
                </div>
            </div>
        </div>
    );
}

function BookDropdown({ onNavigate }) {
    return (
        <div className="p-4">
            <div className="rounded-xl bg-gradient-to-br from-purple-50 via-white to-slate-50 p-4">
                <div className="flex items-start justify-between">
                    <div>
                        <span className="rounded-full bg-purple-100 px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-[var(--primary)]">
                            Book online
                        </span>
                        <h3 className="mt-3 text-[18px] font-black text-slate-900">
                            Where would you like to go?
                        </h3>
                        <p className="mt-1 text-[10px] text-slate-500">
                            Everything you need for a better journey.
                        </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[var(--primary)] shadow-sm">
                        <IconSparkles size={20} />
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                    <BookCard
                        href="/flights"
                        title="Flights"
                        description="Compare fares and book flights worldwide."
                        icon={IconPlane}
                        onClick={onNavigate}
                    />

                    <BookCard
                        href="/hotels"
                        title="Hotels"
                        description="Find comfortable stays for every budget."
                        icon={IconBuilding}
                        sky
                        onClick={onNavigate}
                    />
                </div>
            </div>
        </div>
    );
}

function BookCard({ href, title, description, icon: ItemIcon, sky, onClick }) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className="group rounded-xl border border-slate-100 bg-white p-3.5 transition duration-300 hover:-translate-y-1 hover:border-purple-200 hover:shadow-lg"
        >
            <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${sky ? 'bg-sky-50 text-sky-600' : 'bg-purple-50 text-[var(--primary)]'} transition group-hover:bg-[var(--primary)] group-hover:text-white`}>
                    <ItemIcon size={21} />
                </div>
                <IconArrowUpRight size={16} className="text-slate-300 transition group-hover:text-[var(--primary)]" />
            </div>

            <h4 className="mt-3 text-[13px] font-black text-slate-900">
                {title}
            </h4>
            <p className="mt-1 text-[9px] leading-4 text-slate-500">
                {description}
            </p>
        </Link>
    );
}

function HolidayDropdown({ onNavigate }) {
    return (
        <div className="p-4">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <span className="text-[8px] font-black uppercase tracking-[0.2em] text-[var(--primary)]">
                        Curated escapes
                    </span>
                    <h3 className="mt-1 text-[18px] font-black text-slate-900">
                        Discover your next escape
                    </h3>
                </div>

                <Link
                    href="/holiday-packages"
                    onClick={onNavigate}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-[10px] font-black text-[var(--primary)] transition hover:bg-purple-50"
                >
                    View all
                    <IconArrowRight size={14} />
                </Link>
            </div>

            <div className="grid grid-cols-3 gap-3">
                {holidayPackages.map((item) => (
                    <HolidayCard
                        key={item.title}
                        item={item}
                        onClick={onNavigate}
                    />
                ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[var(--primary-dark)] to-[var(--primary)] px-4 py-3 text-white">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                        <IconSparkles size={17} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black">Need a custom holiday?</p>
                        <p className="mt-0.5 text-[8px] text-white/65">
                            Let our experts plan your trip.
                        </p>
                    </div>
                </div>

                <Link
                    href="/plan-trip"
                    onClick={onNavigate}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[9px] font-black text-[var(--primary-dark)] transition hover:bg-purple-50"
                >
                    Plan a trip
                    <IconArrowRight size={13} />
                </Link>
            </div>
        </div>
    );
}

function HolidayCard({ item, onClick }) {
    const ItemIcon = item.icon || IconWorld;

    return (
        <Link
            href={item.href}
            onClick={onClick}
            className="group relative h-[135px] overflow-hidden rounded-xl bg-slate-900"
        >
            <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

            <div className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-[var(--primary)]">
                <ItemIcon size={14} />
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="flex items-end justify-between gap-1">
                    <div className="min-w-0">
                        <h4 className="truncate text-[11px] font-black text-white">
                            {item.title}
                        </h4>
                        <p className="mt-0.5 truncate text-[8px] text-white/65">
                            {item.subtitle}
                        </p>
                    </div>

                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-[var(--primary)]">
                        <IconArrowRight size={14} />
                    </div>
                </div>
            </div>
        </Link>
    );
}

function DesktopSelector({
    label,
    value,
    open,
    onClick,
    onMouseEnter,
    onMouseLeave,
    icon,
    children,
}) {
    return (
        <div
            className="relative flex h-full items-center"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <button
                type="button"
                onClick={onClick}
                aria-expanded={open}
                className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[10px] font-black transition ${
                    open
                        ? 'bg-purple-50 text-[var(--primary)]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-[var(--primary)]'
                }`}
            >
                {icon}
                {value}
                <IconChevronDown size={12} className={`transition ${open ? 'rotate-180' : ''}`} />
            </button>

            <div className={`absolute right-0 top-full z-50 w-[225px] pt-2 transition-all duration-200 ${open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0'}`}>
                <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-[0_20px_50px_rgba(15,23,42,0.14)]">
                    {children}
                </div>
            </div>
        </div>
    );
}

function SelectorContent({ title, items, selected, onSelect, type }) {
    return (
        <>
            <div className="px-3 pb-2 pt-2">
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-400">
                    {title}
                </p>
            </div>

            {items.map((item) => (
                <button
                    key={item.code}
                    type="button"
                    onClick={() => onSelect(item.code)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                        selected === item.code ? 'bg-purple-50' : 'hover:bg-slate-50'
                    }`}
                >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        selected === item.code ? 'bg-white text-[var(--primary)]' : 'bg-slate-100 text-slate-500'
                    }`}>
                        {type === 'currency'
                            ? <span className="text-lg">{item.flag}</span>
                            : <span className="text-[9px] font-black">{item.code}</span>}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className={`text-[10px] font-black ${selected === item.code ? 'text-[var(--primary)]' : 'text-slate-700'}`}>
                            {item.code}
                        </p>
                        <p className="truncate text-[9px] text-slate-400">
                            {item.name}
                        </p>
                    </div>

                    {selected === item.code && (
                        <IconCheck size={15} className="text-[var(--primary)]" />
                    )}
                </button>
            ))}
        </>
    );
}

function MobileNavLink({
    href,
    icon: ItemIcon,
    title,
    description,
    badge,
    onClick,
}) {
    const SafeIcon = ItemIcon || IconTag;

    return (
        <Link
            href={href}
            onClick={onClick}
            className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-slate-50"
        >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-purple-50 group-hover:text-[var(--primary)]">
                <SafeIcon size={19} />
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <span className="text-[12px] font-black text-slate-900">
                        {title}
                    </span>
                    {badge && (
                        <span className="rounded-full bg-orange-500 px-1.5 py-0.5 text-[7px] font-black text-white">
                            {badge}
                        </span>
                    )}
                </div>
                <p className="mt-0.5 truncate text-[9px] text-slate-400">
                    {description}
                </p>
            </div>

            <IconArrowRight size={16} className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
        </Link>
    );
}

function MobileNavButton({
    icon: ItemIcon,
    title,
    description,
    value,
    badge,
    orange,
    onClick,
}) {
    const SafeIcon = ItemIcon || IconWorld;

    return (
        <button
            type="button"
            onClick={onClick}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-slate-50"
        >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                orange ? 'bg-orange-50 text-orange-500' : 'bg-purple-50 text-[var(--primary)]'
            }`}>
                <SafeIcon size={19} />
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <span className="text-[12px] font-black text-slate-900">
                        {title}
                    </span>
                    {badge && (
                        <span className="rounded-full bg-orange-50 px-1.5 py-0.5 text-[7px] font-black text-orange-600">
                            {badge}
                        </span>
                    )}
                </div>
                <p className="mt-0.5 truncate text-[9px] text-slate-400">
                    {description}
                </p>
            </div>

            {value && (
                <span className="rounded-lg bg-slate-100 px-2 py-1 text-[9px] font-black text-slate-500">
                    {value}
                </span>
            )}

            <IconArrowRight size={16} className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
        </button>
    );
}

function MobileSubMenu({ title, subtitle, icon: HeaderIcon, onBack, children }) {
    const SafeIcon = HeaderIcon || IconWorld;

    return (
        <div className="flex min-h-full flex-col bg-white">
            <div className="shrink-0 border-b border-slate-100 px-5 py-4">
                <button
                    type="button"
                    onClick={onBack}
                    className="mb-4 flex items-center gap-2 text-[10px] font-black text-slate-500 transition hover:text-[var(--primary)]"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                        <IconArrowRight size={15} className="rotate-180" />
                    </span>
                    Back to menu
                </button>

                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-[var(--primary)]">
                        <SafeIcon size={22} />
                    </div>
                    <div>
                        <h3 className="text-[16px] font-black text-slate-900">
                            {title}
                        </h3>
                        <p className="mt-0.5 text-[9px] text-slate-400">
                            {subtitle}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex-1 px-5 py-5">
                {children}
            </div>
        </div>
    );
}

function SelectionCard({ selected, onClick, leading, title, subtitle }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                selected
                    ? 'border-purple-200 bg-purple-50'
                    : 'border-slate-100 bg-white hover:border-purple-100 hover:bg-slate-50'
            }`}
        >
            <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    selected ? 'bg-white text-[var(--primary)]' : 'bg-slate-100 text-slate-500'
                }`}>
                    {leading}
                </div>

                <div>
                    <p className="text-[12px] font-black text-slate-900">
                        {title}
                    </p>
                    <p className="mt-0.5 text-[9px] text-slate-400">
                        {subtitle}
                    </p>
                </div>
            </div>

            {selected ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary)] text-white">
                    <IconCheck size={14} />
                </span>
            ) : (
                <IconArrowRight size={16} className="text-slate-300" />
            )}
        </button>
    );
}

function MobileBookCard({
    href,
    title,
    description,
    icon: ItemIcon,
    sky,
    onClick,
}) {
    const SafeIcon = ItemIcon || IconPlane;

    return (
        <Link
            href={href}
            onClick={onClick}
            className={`group block rounded-xl border border-slate-100 p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                sky ? 'bg-gradient-to-br from-sky-50 to-white' : 'bg-gradient-to-br from-purple-50 to-white'
            }`}
        >
            <div className="flex items-center gap-3">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ${
                    sky ? 'text-sky-600' : 'text-[var(--primary)]'
                }`}>
                    <SafeIcon size={24} />
                </div>

                <div className="min-w-0 flex-1">
                    <h4 className="text-[13px] font-black text-slate-900">
                        {title}
                    </h4>
                    <p className="mt-1 text-[9px] leading-4 text-slate-500">
                        {description}
                    </p>
                </div>

                <IconArrowRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
            </div>
        </Link>
    );
}

function MobileHolidayMenu({ onBack, onClose }) {
    const featured = holidayPackages[0];
    const FeaturedIcon = featured.icon || IconWorld;

    return (
        <div className="min-h-full bg-slate-50">
            <div className="border-b border-slate-100 bg-white px-5 pb-5 pt-4">
                <button
                    type="button"
                    onClick={onBack}
                    className="mb-5 flex items-center gap-2 text-[10px] font-black text-slate-500 transition hover:text-[var(--primary)]"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                        <IconArrowRight size={15} className="rotate-180" />
                    </span>
                    Back to menu
                </button>

                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[var(--primary)]">
                            Holiday collection
                        </p>
                        <h3 className="mt-1 text-[19px] font-black leading-tight text-slate-900">
                            Find your perfect escape
                        </h3>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[var(--primary)]">
                        <IconBeach size={20} />
                    </div>
                </div>
            </div>

            <div className="px-5 py-5">
                <Link
                    href={featured.href}
                    onClick={onClose}
                    className="group relative block h-[175px] overflow-hidden rounded-xl bg-slate-900 shadow-lg"
                >
                    <img
                        src={featured.image}
                        alt={featured.title}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

                    <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-1.5 text-white backdrop-blur-md">
                        <FeaturedIcon size={13} />
                        <span className="text-[8px] font-black uppercase tracking-wider">
                            Featured destination
                        </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                        <div>
                            <p className="text-[8px] font-bold uppercase tracking-wider text-sky-300">
                                Explore the world
                            </p>
                            <h4 className="mt-1 text-[21px] font-black text-white">
                                {featured.title}
                            </h4>
                            <p className="mt-1 text-[9px] text-white/65">
                                {featured.subtitle}
                            </p>
                        </div>

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[var(--primary)] transition group-hover:translate-x-1">
                            <IconArrowRight size={17} />
                        </div>
                    </div>
                </Link>

                <div className="mt-5 flex items-end justify-between">
                    <div>
                        <p className="text-[8px] font-black uppercase tracking-[0.18em] text-slate-400">
                            Explore more
                        </p>
                        <h4 className="mt-1 text-[13px] font-black text-slate-900">
                            Trips for every mood
                        </h4>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-[8px] font-black text-slate-400 shadow-sm">
                        {holidayPackages.length - 1} OPTIONS
                    </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                    {holidayPackages.slice(1).map((item) => (
                        <MobileHolidayGridCard
                            key={item.title}
                            item={item}
                            onClick={onClose}
                        />
                    ))}
                </div>

                <Link
                    href="/holiday-packages"
                    onClick={onClose}
                    className="group mt-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-[var(--primary-dark)] to-[var(--primary)] px-4 py-3.5 text-white shadow-lg shadow-purple-900/15"
                >
                    <div>
                        <p className="text-[10px] font-black">
                            View all holidays
                        </p>
                        <p className="mt-0.5 text-[8px] text-white/60">
                            Explore every destination
                        </p>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 transition group-hover:translate-x-1">
                        <IconArrowRight size={15} />
                    </div>
                </Link>
            </div>
        </div>
    );
}

function MobileHolidayGridCard({ item, onClick }) {
    const ItemIcon = item.icon || IconWorld;

    return (
        <Link
            href={item.href}
            onClick={onClick}
            className="group overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
        >
            <div className="relative h-[95px] overflow-hidden bg-slate-200">
                <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                <div className="absolute bottom-2 left-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-md">
                    <ItemIcon size={13} />
                </div>
            </div>

            <div className="p-2.5">
                <div className="flex items-center justify-between gap-1">
                    <h5 className="truncate text-[10px] font-black text-slate-900">
                        {item.title}
                    </h5>
                    <IconArrowRight size={13} className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
                </div>
                <p className="mt-1 truncate text-[8px] text-slate-400">
                    {item.subtitle}
                </p>
            </div>
        </Link>
    );
}
