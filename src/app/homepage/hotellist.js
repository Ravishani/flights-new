
"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  IconArrowUpRight,
  IconHeart,
  IconMapPin,
  IconStarFilled,
  IconWifi,
  IconSwimming,
  IconCoffee,
  IconSparkles,
  IconCheck,
} from "@tabler/icons-react";

const hotels = [
  {
    id: 1,
    name: "Atlantis The Royal",
    location: "Palm Jumeirah, Dubai",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=90",
    rating: "4.9",
    reviews: "2,458",
    price: "₹24,999",
    oldPrice: "₹32,999",
    offer: "25% OFF",
    tag: "Luxury Choice",
    amenities: [
      { icon: IconWifi, text: "Free WiFi" },
      { icon: IconSwimming, text: "Pool" },
      { icon: IconCoffee, text: "Breakfast" },
    ],
  },
  {
    id: 2,
    name: "Burj Al Arab Jumeirah",
    location: "Jumeirah Beach, Dubai",
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1400&q=90",
    rating: "4.8",
    reviews: "1,892",
    price: "₹36,999",
    oldPrice: "₹45,999",
    offer: "20% OFF",
    tag: "Most Popular",
    amenities: [
      { icon: IconWifi, text: "Free WiFi" },
      { icon: IconSwimming, text: "Pool" },
      { icon: IconCoffee, text: "Breakfast" },
    ],
  },
  {
    id: 3,
    name: "The Ritz-Carlton",
    location: "Downtown Dubai",
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=90",
    rating: "4.7",
    reviews: "1,426",
    price: "₹21,499",
    oldPrice: "₹28,999",
    offer: "26% OFF",
    tag: "Top Rated",
    amenities: [
      { icon: IconWifi, text: "Free WiFi" },
      { icon: IconSwimming, text: "Pool" },
      { icon: IconCoffee, text: "Breakfast" },
    ],
  },
  {
    id: 4,
    name: "One&Only Royal Mirage",
    location: "Jumeirah Beach, Dubai",
    image:
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=90",
    rating: "4.8",
    reviews: "1,174",
    price: "₹18,999",
    oldPrice: "₹24,999",
    offer: "24% OFF",
    tag: "Editor's Pick",
    amenities: [
      { icon: IconWifi, text: "Free WiFi" },
      { icon: IconSwimming, text: "Pool" },
      { icon: IconCoffee, text: "Breakfast" },
    ],
  },
];

export default function HotelList() {
  return (
    <section className="relative overflow-hidden bg-[#f7faff] py-14 sm:py-16">
      <div className="pointer-events-none absolute -left-40 top-20 h-[350px] w-[350px] rounded-full bg-[#e7f2ff] blur-3xl" />

      <div className="pointer-events-none absolute -right-40 bottom-0 h-[350px] w-[350px] rounded-full bg-[#edf7ff] blur-3xl" />

      <div className="relative mx-auto max-w-[1440px] px-6 xl:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#dce8f7] bg-white px-3 py-1.5 shadow-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1746A2] text-white">
                <IconSparkles size={10} />
              </span>

              <span className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#1746A2]">
                Handpicked Stays
              </span>
            </div>

            <h2 className="text-3xl font-black tracking-[-0.03em] text-[#0B2E6F] sm:text-4xl lg:text-[38px] lg:leading-[1.1]">
              Find a stay worth{" "}
              <span className="text-[#1746A2]">travelling for.</span>
            </h2>

            <p className="mt-2.5 max-w-lg text-[13px] leading-5.5 text-slate-500">
              Discover exceptional hotels and resorts, carefully selected for
              comfort, location and unforgettable experiences.
            </p>
          </div>

          <Link
            href="/hotels"
            className="group inline-flex w-fit items-center gap-2 rounded-[8px] bg-[#1746A2] px-4 py-2.5 text-[11px] font-bold text-white shadow-[0_8px_20px_rgba(23,70,162,0.18)] transition-all duration-300 hover:bg-[#0B2E6F]"
          >
            Explore All Hotels

            <IconArrowUpRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {hotels.map((hotel) => (
            <article
              key={hotel.id}
              className="group overflow-hidden rounded-[8px] border border-slate-100 bg-white shadow-[0_12px_40px_rgba(11,46,111,0.07)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_22px_55px_rgba(11,46,111,0.13)]"
            >
              <div className="relative h-[300px] overflow-hidden">
                <Image
                  src={hotel.image}
                  alt={hotel.name}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 via-[55%] to-transparent" />

                <div className="absolute inset-0 bg-gradient-to-t from-black/[0.90] via-black/[0.58] via-[45%] to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_top,black_0%,black_10%,transparent_50%)] [-webkit-mask-image:linear-gradient(to_top,black_0%,black_10%,transparent_50%)]" />

                <div className="absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                <div className="absolute left-4 right-4 top-4 z-20 flex items-start justify-between gap-2">
                  <div className="flex gap-1.5">
                    <span className="rounded-full border border-white/30 bg-white/90 px-2.5 py-1.5 text-[8px] font-extrabold text-[#1746A2] shadow-lg backdrop-blur-md">
                      {hotel.tag}
                    </span>

                    <span className="rounded-full border border-white/20 bg-[#1746A2]/90 px-2.5 py-1.5 text-[8px] font-extrabold text-white shadow-lg backdrop-blur-md">
                      {hotel.offer}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={`Save ${hotel.name}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-red-500"
                  >
                    <IconHeart size={15} stroke={1.8} />
                  </button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 z-20 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md border border-white/20 bg-white/95 px-2 py-1 shadow-lg">
                      <IconStarFilled
                        size={11}
                        className="text-amber-400"
                      />

                      <span className="text-[10px] font-extrabold text-[#0B2E6F]">
                        {hotel.rating}
                      </span>
                    </div>

                    <span className="text-[9px] font-medium text-white/90">
                      {hotel.reviews} reviews
                    </span>
                  </div>

                  <h3 className="text-[16px] font-extrabold leading-tight  text-white">
                    {hotel.name}
                  </h3>

                  <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-white/85">
                    <IconMapPin size={12} />
                    {hotel.location}
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {hotel.amenities.map((amenity) => {
                      const AmenityIcon = amenity.icon;

                      return (
                        <span
                          key={amenity.text}
                          className="inline-flex items-center gap-1 rounded-md border border-white/25 bg-white/10 px-2 py-1 text-[8px] font-semibold text-white backdrop-blur-md"
                        >
                          <AmenityIcon size={10} />
                          {amenity.text}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="mb-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      Starting from
                    </p>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 line-through">
                        {hotel.oldPrice}
                      </span>

                      <span className="text-[19px] font-black  text-[#0B2E6F]">
                        {hotel.price}
                      </span>
                    </div>

                    <p className="mt-0.5 text-[8px] text-slate-400">
                      per night · taxes may apply
                    </p>
                  </div>

                  <Link
                    href={`/hotels/${hotel.id}`}
                    className="group/button flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#1746A2] text-white shadow-[0_7px_16px_rgba(23,70,162,0.2)] transition-all duration-300 hover:w-[100px] hover:bg-[#0B2E6F]"
                  >
                    <span className="hidden text-[9px] font-bold group-hover/button:block">
                      View Hotel
                    </span>

                    <IconArrowUpRight
                      size={15}
                      className="transition-transform group-hover/button:-translate-y-0.5 group-hover/button:translate-x-0.5"
                    />
                  </Link>
                </div>

                <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2.5">
                  <IconCheck
                    size={11}
                    className="text-emerald-500"
                  />

                  <span className="text-[8px] font-semibold text-slate-500">
                    Best price · Secure booking · Instant confirmation
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-7 flex justify-center">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-[#dce8f5] bg-white px-4 py-2.5 shadow-sm">
            <div className="flex items-center gap-1.5">
              <IconStarFilled
                size={12}
                className="text-amber-400"
              />

              <span className="text-[9px] font-bold text-[#0B2E6F]">
                4.8/5 Guest Rating
              </span>
            </div>

            <span className="hidden h-3.5 w-px bg-slate-200 sm:block" />

            <span className="text-[9px] font-medium text-slate-500">
              10,000+ happy travellers
            </span>

            <span className="hidden h-3.5 w-px bg-slate-200 sm:block" />

            <span className="text-[9px] font-semibold text-emerald-600">
              Best price guaranteed
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
