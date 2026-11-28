"use client";

import {
    IconSparkles,
    IconShieldCheck,
    IconClock,
    IconWorld,

} from "@tabler/icons-react";
import Search from "../search";


export default function Hero() {
    return (
        <section className="relative w-full max-w-full overflow-x-clip overflow-y-visible bg-slate-950">
            <div className="absolute inset-0 overflow-hidden">
                <img
                    src="/images/1.jpg"
                    alt="Travel destination"
                    className="h-full min-h-[980px] w-full object-cover object-center sm:min-h-[820px]"
                />

                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/40 to-slate-950/95" />

                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/20 to-slate-950/40" />
            </div>

            <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-blue-500/20 blur-[130px]" />

            <div className="pointer-events-none absolute -right-40 top-20 h-[450px] w-[450px] rounded-full bg-sky-400/20 blur-[140px]" />

            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-52 bg-gradient-to-t from-slate-950 to-transparent" />

            <div className="relative mx-auto w-full max-w-[1440px] min-w-0 px-3 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:pb-28 lg:pt-24 xl:px-8">
                <div className="mx-auto w-full max-w-[1050px] min-w-0 text-center">
                    <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 shadow-xl backdrop-blur-xl sm:mb-6 sm:px-4 sm:py-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-sky-300">
                            <IconSparkles size={13} />
                        </span>

                        <span className="truncate text-[9px] font-black uppercase tracking-[0.15em] text-white sm:text-[10px] sm:tracking-[0.2em]">
                            Your journey starts here
                        </span>
                    </div>

                    <h1 className="text-[35px] font-black leading-[1] text-white sm:text-[50px] md:text-[50px] lg:text-[60px] xl:text-[60px]">
                        Explore the world.
                        <span className="mt-2 block bg-gradient-to-r from-sky-300 via-blue-200 to-white bg-clip-text text-transparent">
                            Travel your way.
                        </span>
                    </h1>

                    <p className="mx-auto mt-2 max-w-2xl text-[13px] leading-6 text-white/70 sm:mt-2 sm:text-base sm:leading-7">
                        Search thousands of flights and discover the perfect
                        journey at the best available price.
                    </p>

                    <div className="mt-2 flex max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[9px] font-bold text-white/60 sm:mt-7 sm:gap-5 sm:text-[10px]">
                        <span className="flex items-center gap-1.5">
                            <IconShieldCheck
                                size={15}
                                className="text-emerald-400"
                            />
                            Secure booking
                        </span>

                        <span className="hidden h-3 w-px bg-white/20 sm:block" />

                        <span className="flex items-center gap-1.5">
                            <IconClock
                                size={15}
                                className="text-sky-300"
                            />
                            Best fares
                        </span>

                        <span className="hidden h-3 w-px bg-white/20 sm:block" />

                        <span className="flex items-center gap-1.5">
                            <IconWorld
                                size={15}
                                className="text-sky-300"
                            />
                            500+ destinations
                        </span>
                    </div>
                </div>

                <Search />
            </div>
        </section>
    );
}


