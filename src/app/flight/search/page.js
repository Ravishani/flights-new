
'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    IconPlaneTilt,
    IconArrowRight,
    IconArrowsExchange,
    IconFilter,
    IconAdjustmentsHorizontal,
    IconClock,
    IconListDetails,
    IconLuggage,
    IconShieldCheck,
    IconChevronDown,
    IconHeart,
    IconX,
    IconCheck,
    IconRefresh,
    IconTicket,
    IconInfoCircle,
    IconWallet,
    IconBriefcase2,
    IconSearch,
    IconLoader2,
    IconAlertCircle,
    IconMapPin,
    IconUsers,
    IconPlaneDeparture,
    IconPlaneArrival,
    IconCalendar,
    IconRoute,
} from '@tabler/icons-react';
import ModifyFlightSearch from '@/app/components/ModifyFlightSearch';

const INITIAL_FILTERS = {
    stops: 'all',
    departure: [],
    airlines: [],
    refundable: false,
    baggage: false,
    meal: false,
};

const formatINR = (value) => {
    const amount = Number(value || 0);

    return `₹${amount.toLocaleString('en-IN', {
        maximumFractionDigits: 2,
    })}`;
};

const formatApiDate = (date) => {
    if (!date) return '';

    const value = String(date).trim();

    if (/^\d{8}$/.test(value)) return value;

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value.replaceAll('-', '');
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) return '';

    return `${parsed.getFullYear()}${String(parsed.getMonth() + 1).padStart(2, '0')}${String(parsed.getDate()).padStart(2, '0')}`;
};

const normalizeCabin = (cabin) => {
    const value = String(cabin || 'Economy')
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, '_');

    const allowed = [
        'ECONOMY',
        'PREMIUM_ECONOMY',
        'BUSINESS',
        'FIRST',
    ];

    return allowed.includes(value) ? value : 'ECONOMY';
};

const getPrice = (offer) => {
    if (
        offer?.best_price !== undefined &&
        offer?.best_price !== null &&
        Number.isFinite(Number(offer.best_price))
    ) {
        return Number(offer.best_price);
    }

    if (
        offer?.best_price_paise !== undefined &&
        offer?.best_price_paise !== null &&
        Number.isFinite(Number(offer.best_price_paise))
    ) {
        return Number(offer.best_price_paise) / 100;
    }

    const fare = offer?.fare_products?.[0];

    if (
        fare?.price_paise !== undefined &&
        Number.isFinite(Number(fare.price_paise))
    ) {
        return Number(fare.price_paise) / 100;
    }

    return 0;
};

const getExplicitLegPrice = (offer, direction) => {
    const isOutbound = direction === 'outbound';

    const directKeys = isOutbound
        ? ['outbound_price', 'outbound_total', 'departure_price', 'onward_price']
        : ['return_price', 'inbound_price', 'return_total', 'inbound_total'];

    for (const key of directKeys) {
        const value = offer?.[key];

        if (value !== undefined && value !== null && Number.isFinite(Number(value))) {
            return Number(value);
        }
    }

    const breakdown = offer?.price_breakdown;

    if (!breakdown || typeof breakdown !== 'object') return null;

    const leg = isOutbound
        ? breakdown.outbound || breakdown.onward || breakdown.departure
        : breakdown.return || breakdown.inbound;

    if (!leg || typeof leg !== 'object') return null;

    const amountKeys = [
        'total',
        'total_amount',
        'total_price',
        'amount',
        'price',
        'total_paise',
        'amount_paise',
        'price_paise',
    ];

    for (const key of amountKeys) {
        const value = leg[key];

        if (value !== undefined && value !== null && Number.isFinite(Number(value))) {
            const amount = Number(value);

            return key.endsWith('_paise') ? amount / 100 : amount;
        }
    }

    return null;
};

const getDuration = (minutes) => {
    const value = Number(minutes || 0);

    if (!value) return '—';

    const hours = Math.floor(value / 60);
    const remaining = value % 60;

    if (!hours) return `${remaining}m`;

    return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
};

const getTime = (value) => {
    if (!value) return '--:--';

    const stringValue = String(value);
    const match = stringValue.match(/(\d{1,2}):(\d{2})/);

    if (match) {
        return `${match[1].padStart(2, '0')}:${match[2]}`;
    }

    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
        return date.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    return stringValue;
};

const getDateTime = (segment, type) => {
    const keys = type === 'departure'
        ? [
            'departure_time',
            'departure_datetime',
            'depart_time',
            'departure',
            'dep_time',
            'std',
        ]
        : [
            'arrival_time',
            'arrival_datetime',
            'arrive_time',
            'arrival',
            'arr_time',
            'sta',
        ];

    for (const key of keys) {
        if (segment?.[key]) return segment[key];
    }

    const nested = type === 'departure'
        ? segment?.origin
        : segment?.dest;

    if (nested && typeof nested === 'object') {
        return nested?.time || nested?.datetime || nested?.date_time || '';
    }

    return '';
};

const getAirportCode = (segment, type) => {
    const keys = type === 'from'
        ? ['origin', 'from', 'origin_code', 'departure_airport']
        : ['dest', 'destination', 'to', 'destination_code', 'arrival_airport'];

    for (const key of keys) {
        const value = segment?.[key];

        if (typeof value === 'string' && value.length <= 5) {
            return value;
        }

        if (value && typeof value === 'object') {
            return value?.code || value?.iata || value?.airport_code || '';
        }
    }

    return '';
};

const getAirportName = (segment, type) => {
    const keys = type === 'from'
        ? ['origin_name', 'from_name', 'departure_airport_name']
        : ['destination_name', 'dest_name', 'to_name', 'arrival_airport_name'];

    for (const key of keys) {
        if (segment?.[key]) return segment[key];
    }

    return '';
};

const getAirlineCode = (offer, segment) => {
    return segment?.carrier || segment?.airline || offer?.airline || '';
};

const getFlightNumber = (offer, segment) => {
    const number =
        segment?.flight_no ||
        segment?.flight_number ||
        segment?.number ||
        '';

    if (number) {
        return `${getAirlineCode(offer, segment)} ${number}`.trim();
    }

    return offer?.flight_number || offer?.flight_no || '';
};

const getFare = (offer) => offer?.fare_products?.[0] || {};

const getBaggage = (offer) => getFare(offer)?.baggage || 'Not specified';

const getCabinBaggage = (offer) =>
    getFare(offer)?.cabin_baggage || 'Not specified';

const isRefundable = (offer) => {
    const fare = getFare(offer);

    return Boolean(fare?.refundable ?? offer?.refundable ?? false);
};

const hasMeal = (offer) => Boolean(getFare(offer)?.meal_included);

const getStops = (segments) => Math.max(0, (segments || []).length - 1);

const getPeriod = (time) => {
    const hour = Number(String(time || '').split(':')[0]);

    if (Number.isNaN(hour)) return 'unknown';
    if (hour < 6) return 'early';
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';

    return 'evening';
};

const periodOptions = [
    { value: 'early', label: 'Early morning', time: '00–06' },
    { value: 'morning', label: 'Morning', time: '06–12' },
    { value: 'afternoon', label: 'Afternoon', time: '12–18' },
    { value: 'evening', label: 'Evening', time: '18–24' },
];

const getSearchPayload = (params) => {
    let multiCities = null;

    try {
        multiCities = JSON.parse(params.get('multiCities') || 'null');
    } catch {
        multiCities = null;
    }

    const tripType = params.get('tripType') || 'oneway';

    const departure =
        params.get('departure') ||
        params.get('departureDate') ||
        '';

    const departureDate =
        params.get('departureDate') ||
        params.get('departure') ||
        '';

    return {
        tripType,
        from: params.get('from') || '',
        to: params.get('to') || '',
        departure,
        departureDate,
        returnDate: params.get('returnDate') || '',
        adults: Math.max(1, Number(params.get('adults') || 1)),
        children: Math.max(0, Number(params.get('children') || 0)),
        infants: Math.max(0, Number(params.get('infants') || 0)),
        cabin: params.get('cabin') || 'Economy',
        cabinClass: params.get('cabinClass') || params.get('cabin') || 'Economy',
        multiCities,
    };
};

const getApiPayload = (payload) => {
    const apiPayload = {
        origin: String(payload.from || '').trim().toUpperCase(),
        dest: String(payload.to || '').trim().toUpperCase(),
        dod: formatApiDate(payload.departure),
        pax_adult: Number(payload.adults || 1),
        pax_child: Number(payload.children || 0),
        pax_infant: Number(payload.infants || 0),
        cabin: normalizeCabin(payload.cabinClass || payload.cabin),
        limit: 100,
    };

    if (payload.tripType === 'roundtrip') {
        apiPayload.doa = formatApiDate(payload.returnDate);
    }

    return apiPayload;
};

const getOffers = (result) => {
    const possibleResults = [
        result?.data?.data?.results,
        result?.data?.results,
        result?.data?.data?.offers,
        result?.data?.offers,
        result?.data?.results?.results,
    ];

    return possibleResults.find(Array.isArray) || [];
};

const splitJourneySegments = (offer, from, to) => {
    const allSegments = Array.isArray(offer?.segments)
        ? offer.segments
        : [];

    const explicitOutbound =
        offer?.outbound_segments ||
        offer?.outbound?.segments ||
        offer?.onward_segments;

    const explicitReturn =
        offer?.return_segments ||
        offer?.return?.segments ||
        offer?.inbound_segments;

    if (Array.isArray(explicitOutbound) && Array.isArray(explicitReturn)) {
        return {
            outbound: explicitOutbound,
            inbound: explicitReturn,
        };
    }

    if (!allSegments.length) {
        return { outbound: [], inbound: [] };
    }

    const origin = String(from || '').toUpperCase();
    const destination = String(to || '').toUpperCase();

    const destinationIndex = allSegments.findIndex((segment) => {
        return getAirportCode(segment, 'to').toUpperCase() === destination;
    });

    if (destinationIndex >= 0) {
        const outbound = allSegments.slice(0, destinationIndex + 1);
        const remaining = allSegments.slice(destinationIndex + 1);

        const inbound = remaining.length &&
            getAirportCode(remaining[0], 'from').toUpperCase() === destination
            ? remaining
            : [];

        return { outbound, inbound };
    }

    const originIndex = allSegments.findIndex((segment) => {
        return getAirportCode(segment, 'from').toUpperCase() === origin;
    });

    if (originIndex > 0) {
        return {
            outbound: allSegments.slice(0, originIndex),
            inbound: allSegments.slice(originIndex),
        };
    }

    return {
        outbound: allSegments,
        inbound: [],
    };
};

const makeJourney = (segments, fallbackFrom, fallbackTo, offer, duration) => {
    const first = segments[0] || {};
    const last = segments[segments.length - 1] || first;

    const departureValue = getDateTime(first, 'departure');
    const arrivalValue = getDateTime(last, 'arrival');

    const from = getAirportCode(first, 'from') || fallbackFrom;
    const to = getAirportCode(last, 'to') || fallbackTo;

    return {
        segments,
        from,
        to,
        fromCity: getAirportName(first, 'from') || first?.origin_name || from,
        toCity: getAirportName(last, 'to') || last?.destination_name || to,
        departure: getTime(departureValue),
        arrival: getTime(arrivalValue),
        departureDate: departureValue,
        arrivalDate: arrivalValue,
        duration: getDuration(duration),
        stops: getStops(segments),
        airline: getAirlineCode(offer, first) || offer?.airline_name || 'Airline',
        number: getFlightNumber(offer, first),
    };
};

function SectionTitle({ icon: Icon, title, clear }) {
    return (
        <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-[11px] font-extrabold text-slate-800">
                <Icon size={15} className="text-[#7518b8]" />
                {title}
            </h3>

            {clear && (
                <button
                    type="button"
                    onClick={clear}
                    className="text-[10px] font-bold text-[#7518b8] hover:underline"
                >
                    Clear
                </button>
            )}
        </div>
    );
}

function CheckOption({ checked, onChange, children }) {
    return (
        <label className="flex cursor-pointer items-center gap-2 py-1.5 text-[11px] text-slate-600 transition hover:text-[#7518b8]">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="h-3.5 w-3.5 accent-[#7518b8]"
            />
            {children}
        </label>
    );
}

function Filters({
    filters,
    setFilters,
    maxPrice,
    setMaxPrice,
    priceLimit,
    airlines,
    reset,
}) {
    const update = (key, value) => {
        setFilters((previous) => ({ ...previous, [key]: value }));
    };

    const toggle = (key, value) => {
        setFilters((previous) => ({
            ...previous,
            [key]: previous[key].includes(value)
                ? previous[key].filter((item) => item !== value)
                : [...previous[key], value],
        }));
    };

    return (
        <div className="space-y-4">
            <div>
                <SectionTitle
                    icon={IconPlaneTilt}
                    title="Stops"
                    clear={() => update('stops', 'all')}
                />

                {[
                    ['all', 'Any stops'],
                    ['0', 'Non-stop only'],
                    ['1', '1 stop'],
                    ['2', '2+ stops'],
                ].map(([value, label]) => (
                    <label
                        key={value}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-[11px] text-slate-600 hover:bg-purple-50"
                    >
                        <input
                            type="radio"
                            name="flight-stops"
                            checked={filters.stops === value}
                            onChange={() => update('stops', value)}
                            className="accent-[#7518b8]"
                        />
                        {label}
                    </label>
                ))}
            </div>

            <div className="border-t border-slate-100 pt-3">
                <SectionTitle
                    icon={IconClock}
                    title="Departure time"
                    clear={() => update('departure', [])}
                />

                <div className="grid grid-cols-2 gap-1.5">
                    {periodOptions.map((period) => {
                        const active = filters.departure.includes(period.value);

                        return (
                            <button
                                key={period.value}
                                type="button"
                                onClick={() => toggle('departure', period.value)}
                                className={`rounded-lg border p-2 text-left transition ${active
                                    ? 'border-[#7518b8] bg-purple-50 text-[#7518b8]'
                                    : 'border-slate-200 text-slate-500 hover:border-purple-200'
                                    }`}
                            >
                                <IconClock size={15} />
                                <p className="mt-1 text-[9px] font-extrabold">{period.label}</p>
                                <p className="text-[9px] opacity-60">{period.time}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
                <SectionTitle
                    icon={IconWallet}
                    title="Maximum price"
                    clear={() => setMaxPrice(priceLimit)}
                />

                <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">{formatINR(0)}</span>
                    <span className="rounded-md bg-purple-50 px-2 py-1 text-[10px] font-extrabold text-[#7518b8]">
                        {formatINR(maxPrice)}
                    </span>
                </div>

                <input
                    type="range"
                    min="0"
                    max={Math.max(priceLimit, 1)}
                    step="100"
                    value={Math.min(maxPrice, priceLimit || 1)}
                    onChange={(event) => setMaxPrice(Number(event.target.value))}
                    className="w-full cursor-pointer accent-[#7518b8]"
                    aria-label="Maximum ticket price"
                />

                <div className="mt-1 flex justify-between text-[9px] text-slate-400">
                    <span>Budget</span>
                    <span>Highest fare</span>
                </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
                <SectionTitle
                    icon={IconSearch}
                    title="Airlines"
                    clear={() => update('airlines', [])}
                />

                {airlines.map((airline) => (
                    <CheckOption
                        key={airline}
                        checked={filters.airlines.includes(airline)}
                        onChange={() => toggle('airlines', airline)}
                    >
                        {airline}
                    </CheckOption>
                ))}

                {!airlines.length && (
                    <p className="text-[10px] text-slate-400">
                        No airline information available.
                    </p>
                )}
            </div>

            <div className="border-t border-slate-100 pt-3">
                <SectionTitle icon={IconShieldCheck} title="Fare options" />

                <CheckOption
                    checked={filters.refundable}
                    onChange={(value) => update('refundable', value)}
                >
                    Refundable tickets
                </CheckOption>

                <CheckOption
                    checked={filters.baggage}
                    onChange={(value) => update('baggage', value)}
                >
                    Checked baggage included
                </CheckOption>

                <CheckOption
                    checked={filters.meal}
                    onChange={(value) => update('meal', value)}
                >
                    Meals included
                </CheckOption>
            </div>

            <button
                type="button"
                onClick={reset}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-purple-200 text-[11px] font-extrabold text-[#7518b8] transition hover:bg-purple-50"
            >
                <IconRefresh size={14} />
                Reset all filters
            </button>
        </div>
    );
}

function JourneyPanel({ journey, type, date, price }) {
    if (!journey?.segments?.length) return null;

    const isReturn = type === 'return';
    const Icon = isReturn ? IconPlaneArrival : IconPlaneDeparture;

    return (
        <div className={`rounded-xl border p-3 sm:p-4 ${isReturn
            ? 'border-orange-100 bg-orange-50/40'
            : 'border-purple-100 bg-purple-50/35'
            }`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${isReturn
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-purple-100 text-[#7518b8]'
                        }`}>
                        <Icon size={17} />
                    </div>

                    <div>
                        <h4 className="text-[11px] font-extrabold text-slate-900">
                            {isReturn ? 'Return Journey' : 'Departure Journey'}
                        </h4>
                        <p className="text-[9px] text-slate-500">
                            {isReturn ? 'Your journey back' : 'Your onward journey'}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {date && (
                        <span className="flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[9px] font-bold text-slate-600">
                            <IconCalendar size={12} />
                            {date}
                        </span>
                    )}

                    {price !== null && (
                        <span className="rounded-md bg-white px-2 py-1 text-[10px] font-extrabold text-slate-900">
                            {formatINR(price)}
                        </span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_85px_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_130px_minmax(0,1fr)]">
                <div className="min-w-0">
                    <p className="text-[9px] font-semibold text-slate-400">DEPARTURE</p>
                    <p className="mt-0.5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                        {journey.departure}
                    </p>
                    <p className="mt-0.5 text-[11px] font-extrabold text-[#5c059e]">
                        {journey.from}
                    </p>
                    <p className="truncate text-[9px] text-slate-400">
                        {journey.fromCity}
                    </p>
                </div>

                <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-500">
                        {journey.duration}
                    </p>

                    <div className="my-2 flex items-center">
                        <span className="h-1.5 w-1.5 rounded-full border border-purple-300" />
                        <span className="relative mx-1 h-px flex-1 bg-purple-200">
                            <IconPlaneTilt
                                size={14}
                                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 bg-white text-[#7518b8]"
                            />
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-[#7518b8]" />
                    </div>

                    <span className={`text-[9px] font-bold ${journey.stops === 0 ? 'text-emerald-600' : 'text-amber-600'
                        }`}>
                        {journey.stops === 0
                            ? 'Non-stop'
                            : `${journey.stops} stop${journey.stops > 1 ? 's' : ''}`}
                    </span>
                </div>

                <div className="min-w-0 text-right">
                    <p className="text-[9px] font-semibold text-slate-400">ARRIVAL</p>
                    <p className="mt-0.5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                        {journey.arrival}
                    </p>
                    <p className="mt-0.5 text-[11px] font-extrabold text-[#5c059e]">
                        {journey.to}
                    </p>
                    <p className="truncate text-[9px] text-slate-400">
                        {journey.toCity}
                    </p>
                </div>
            </div>

            {journey.segments.length > 1 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-2.5">
                    <IconRoute size={13} className="text-[#7518b8]" />
                    <span className="text-[9px] font-bold text-slate-500">
                        Connecting route:
                    </span>

                    {journey.segments.map((segment, index) => (
                        <span
                            key={`${type}-route-${index}`}
                            className="flex items-center gap-1 text-[9px] font-extrabold text-slate-700"
                        >
                            {getAirportCode(segment, 'from')}
                            <IconArrowRight size={10} className="text-slate-400" />
                            {getAirportCode(segment, 'to')}
                            {index < journey.segments.length - 1 && (
                                <span className="mx-1 text-slate-300">·</span>
                            )}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

function FlightCard({
    flight,
    favorite,
    selected,
    expanded,
    onFavorite,
    onSelect,
    onExpand,
    tripType,
    departureDate,
    returnDate,
}) {
    const isRoundTrip = tripType === 'roundtrip';

    return (
        <article
            className={`group overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${selected
                ? 'border-[#7518b8] ring-2 ring-[#7518b8]/10 shadow-[0_8px_28px_rgba(117,24,184,.10)]'
                : 'border-slate-200/80 shadow-[0_3px_15px_rgba(30,15,50,.035)] hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-[0_10px_28px_rgba(30,15,50,.08)]'
                }`}
        >
            {/* Airline Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 text-xs font-black text-[#7518b8] ring-1 ring-purple-100">
                    {flight.code || '—'}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[13px] font-extrabold text-slate-900 sm:text-sm">
                            {flight.airline}
                        </h3>

                        {flight.number && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-500">
                                {flight.number}
                            </span>
                        )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-purple-50 px-2 py-1 text-[9px] font-bold text-[#7518b8]">
                            {flight.cabin}
                        </span>

                        {flight.seats > 0 && (
                            <span className="flex items-center gap-1 text-[9px] font-medium text-amber-600">
                                <IconUsers size={11} />
                                {flight.seats} seats left
                            </span>
                        )}

                        {isRoundTrip && (
                            <span className="rounded-md bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">
                                Round Trip
                            </span>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => onFavorite(flight.id)}
                    aria-label={favorite ? 'Remove saved flight' : 'Save flight'}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${favorite
                        ? 'border-rose-100 bg-rose-50 text-rose-500'
                        : 'border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500'
                        }`}
                >
                    <IconHeart size={17} fill={favorite ? 'currentColor' : 'none'} />
                </button>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Journey Sections */}
            <div className="space-y-3.5 p-3.5 sm:p-4">
                <JourneyPanel
                    journey={flight.outbound}
                    type="outbound"
                    date={departureDate}
                    price={flight.outboundPrice}
                />

                {isRoundTrip && flight.inbound?.segments?.length > 0 && (
                    <JourneyPanel
                        journey={flight.inbound}
                        type="return"
                        date={returnDate}
                        price={flight.returnPrice}
                    />
                )}

                {isRoundTrip && !flight.inbound?.segments?.length && (
                    <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                        <IconInfoCircle
                            size={17}
                            className="mt-0.5 shrink-0 text-amber-700"
                        />

                        <div>
                            <p className="text-[10px] font-extrabold text-amber-900">
                                Return journey details unavailable
                            </p>

                            <p className="mt-1 text-[9px] leading-4 text-amber-800">
                                The provider has not supplied separate return flight
                                details for this offer. Please verify before proceeding.
                            </p>
                        </div>
                    </div>
                )}

                {/* Travel Benefits */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
                    <span className="flex items-center gap-1.5 text-[9px] font-medium text-slate-600">
                        <IconLuggage size={14} className="text-[#7518b8]" />
                        {flight.baggage} check-in
                    </span>

                    <span className="flex items-center gap-1.5 text-[9px] font-medium text-slate-600">
                        <IconBriefcase2 size={14} className="text-[#7518b8]" />
                        {flight.cabinBaggage} cabin
                    </span>

                    <span
                        className={`flex items-center gap-1.5 text-[9px] font-medium ${flight.meal ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                    >
                        <IconTicket size={14} />
                        {flight.meal ? 'Meal included' : 'No meal'}
                    </span>

                    <span
                        className={`flex items-center gap-1.5 text-[9px] font-medium ${flight.refundable ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                    >
                        <IconRefresh size={14} />
                        {flight.refundable ? 'Refundable' : 'Non-refundable'}
                    </span>
                </div>

                {/* Details Toggle */}
                <button
                    type="button"
                    onClick={() => onExpand(flight.id)}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 text-[10px] font-bold text-slate-600 transition hover:bg-purple-50 hover:text-[#7518b8]"
                >
                    <span className="flex items-center gap-2">
                        <IconListDetails size={14} />
                        {expanded
                            ? 'Hide flight details'
                            : 'View complete flight details'}
                    </span>

                    <IconChevronDown
                        size={15}
                        className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''
                            }`}
                    />
                </button>
            </div>

            {/* Fare & Booking */}
            <div className="border-t border-purple-100 bg-gradient-to-r from-[#fbf8ff] via-white to-[#fbf8ff] px-4 py-4 sm:px-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-extrabold uppercase tracking-[1.3px] text-slate-400">
                                {isRoundTrip
                                    ? 'Total round-trip fare'
                                    : 'Total flight fare'}
                            </span>

                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[8px] font-bold text-emerald-700">
                                Provider fare
                            </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-baseline gap-2">
                            <span className="text-[22px] font-black tracking-tight text-slate-950 sm:text-[24px]">
                                {formatINR(flight.price)}
                            </span>

                            <span className="text-[9px] font-medium text-slate-400">
                                {flight.currency || 'INR'}
                            </span>
                        </div>

                        {isRoundTrip && (
                            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                                {flight.outboundPrice !== null && (
                                    <span className="text-[9px] font-semibold text-slate-500">
                                        Outbound: {formatINR(flight.outboundPrice)}
                                    </span>
                                )}

                                {flight.returnPrice !== null && (
                                    <span className="text-[9px] font-semibold text-slate-500">
                                        Return: {formatINR(flight.returnPrice)}
                                    </span>
                                )}

                                {flight.outboundPrice === null &&
                                    flight.returnPrice === null && (
                                        <span className="text-[9px] text-slate-400">
                                            Combined journey fare
                                        </span>
                                    )}
                            </div>
                        )}

                        {flight.fareBrand && (
                            <p className="mt-1.5 text-[9px] font-bold capitalize text-[#7518b8]">
                                {flight.fareBrand.replaceAll('_', ' ')}
                            </p>
                        )}
                    </div>

                    <div className="flex shrink-0 flex-col gap-2 sm:w-48">
                        <button
                            type="button"
                            onClick={() => onSelect(flight)}
                            className={`flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-[11px] font-extrabold text-white shadow-sm transition-all active:scale-[.98] ${selected
                                ? 'bg-emerald-600 hover:bg-emerald-700'
                                : 'bg-gradient-to-r from-[#7518b8] to-[#57088e] hover:shadow-md hover:shadow-purple-200'
                                }`}
                        >
                            {selected ? (
                                <>
                                    <IconCheck size={16} />
                                    Flight Selected
                                </>
                            ) : (
                                <>
                                    {isRoundTrip ? 'Select Round Trip' : 'Select Flight'}
                                    <IconArrowRight size={15} />
                                </>
                            )}
                        </button>

                        <p className="flex items-center justify-center gap-1.5 text-[9px] font-medium text-slate-400">
                            <IconShieldCheck
                                size={12}
                                className="text-emerald-600"
                            />
                            Secure booking · Provider fare
                        </p>
                    </div>
                </div>
            </div>

            {/* Expanded Flight Details */}
            {expanded && (
                <div className="border-t border-purple-100 bg-white p-4 sm:p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-[#7518b8]">
                            <IconListDetails size={16} />
                        </div>

                        <div>
                            <h4 className="text-xs font-extrabold text-slate-900">
                                Flight information
                            </h4>

                            <p className="text-[9px] text-slate-400">
                                Complete segment and fare details
                            </p>
                        </div>
                    </div>

                    {[
                        {
                            title: 'Departure journey',
                            journey: flight.outbound,
                        },
                        ...(isRoundTrip && flight.inbound?.segments?.length
                            ? [
                                {
                                    title: 'Return journey',
                                    journey: flight.inbound,
                                },
                            ]
                            : []),
                    ].map(({ title, journey }) => (
                        <div key={title} className="mb-5 last:mb-0">
                            <div className="mb-3 flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#7518b8]" />

                                <h5 className="text-[10px] font-extrabold uppercase tracking-wider text-[#7518b8]">
                                    {title}
                                </h5>
                            </div>

                            <div className="space-y-3">
                                {journey.segments.map((segment, index) => {
                                    const carrier =
                                        segment?.carrier ||
                                        segment?.airline ||
                                        flight.code;

                                    const flightNumber =
                                        segment?.flight_no ||
                                        segment?.flight_number ||
                                        '';

                                    const origin = getAirportCode(segment, 'from');
                                    const destination = getAirportCode(segment, 'to');

                                    return (
                                        <div
                                            key={`${title}-${index}`}
                                            className="rounded-xl border border-slate-100 bg-white p-3 transition hover:border-purple-100"
                                        >
                                            <div className="mb-3 flex items-center justify-between gap-2">
                                                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                                                    Segment {index + 1}
                                                </span>

                                                <span className="rounded-md bg-purple-50 px-2 py-1 text-[9px] font-bold text-[#7518b8]">
                                                    {carrier} {flightNumber}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="min-w-0 rounded-lg bg-slate-50 p-2.5">
                                                    <p className="text-[8px] font-bold uppercase tracking-wider text-slate-400">
                                                        <IconPlaneDeparture
                                                            size={11}
                                                            className="mr-1 inline text-[#7518b8]"
                                                        />
                                                        Departure
                                                    </p>

                                                    <p className="mt-1 text-xl font-black leading-tight text-slate-900">
                                                        {getTime(getDateTime(segment, 'departure'))}
                                                    </p>

                                                    <p className="mt-1 text-[11px] font-extrabold text-[#7518b8]">
                                                        {origin}
                                                    </p>

                                                    <p className="mt-0.5 truncate text-[9px] text-slate-400">
                                                        {getAirportName(segment, 'from')}
                                                    </p>
                                                </div>

                                                <div className="min-w-0 rounded-lg bg-slate-50 p-2.5">
                                                    <p className="text-[8px] font-bold uppercase tracking-wider text-slate-400">
                                                        <IconPlaneArrival
                                                            size={11}
                                                            className="mr-1 inline text-[#7518b8]"
                                                        />
                                                        Arrival
                                                    </p>

                                                    <p className="mt-1 text-xl font-black leading-tight text-slate-900">
                                                        {getTime(getDateTime(segment, 'arrival'))}
                                                    </p>

                                                    <p className="mt-1 text-[11px] font-extrabold text-[#7518b8]">
                                                        {destination}
                                                    </p>

                                                    <p className="mt-0.5 truncate text-[9px] text-slate-400">
                                                        {getAirportName(segment, 'to')}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}

                    <div className="mt-3 grid grid-cols-3 gap-2">
                        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2">
                            <IconShieldCheck
                                size={15}
                                className="shrink-0 text-[#7518b8]"
                            />

                            <div className="min-w-0">
                                <p className="truncate text-[9px] font-bold text-slate-700">
                                    {flight.refundable ? 'Refundable' : 'Non-refundable'}
                                </p>
                                <p className="text-[8px] text-slate-400">
                                    Fare policy
                                </p>
                            </div>
                        </div>

                        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2">
                            <IconLuggage
                                size={15}
                                className="shrink-0 text-[#7518b8]"
                            />

                            <div className="min-w-0">
                                <p className="truncate text-[9px] font-bold text-slate-700">
                                    {flight.baggage}
                                </p>
                                <p className="truncate text-[8px] text-slate-400">
                                    Check-in baggage
                                </p>
                            </div>
                        </div>

                        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2">
                            <IconTicket
                                size={15}
                                className="shrink-0 text-[#7518b8]"
                            />

                            <div className="min-w-0">
                                <p className="truncate text-[9px] font-bold text-slate-700">
                                    {flight.fareBrand || 'Standard'}
                                </p>
                                <p className="text-[8px] text-slate-400">
                                    Fare type
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 px-1 text-[9px] text-slate-500">
                        <IconBriefcase2 size={12} className="text-[#7518b8]" />
                        <span>Cabin baggage:</span>
                        <span className="font-semibold text-slate-700">
                            {flight.cabinBaggage}
                        </span>

                        {flight.meal && (
                            <>
                                <span className="mx-1 text-slate-300">|</span>
                                <IconCheck size={12} className="text-emerald-600" />
                                <span className="font-semibold text-emerald-700">
                                    Meal included
                                </span>
                            </>
                        )}
                    </div>

                    <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            Offer reference
                        </p>

                        <p className="mt-1 break-all text-[10px] font-semibold text-slate-700">
                            {flight.offerId || 'Not available'}
                        </p>
                    </div>
                </div>
            )}
        </article>
    );
}

function LoadingState() {
    return (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-[#7518b8]">
                <IconLoader2 size={28} className="animate-spin" />
            </div>

            <h2 className="mt-4 text-base font-extrabold text-slate-900">
                Searching available flights
            </h2>

            <p className="mt-1 text-xs text-slate-500">
                Finding the latest fares from our flight providers.
            </p>
        </div>
    );
}

function EmptyState({ onRetry }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-[#7518b8]">
                <IconPlaneTilt size={27} />
            </div>

            <h3 className="mt-4 text-base font-extrabold text-slate-900">
                No flights found
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                No available flights were returned for this search. Try another date or route.
            </p>

            <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#7518b8] px-4 text-xs font-bold text-white hover:bg-[#57088e]"
            >
                <IconRefresh size={14} />
                Search again
            </button>
        </div>
    );
}

function FlightResultsContent() {
    const searchParams = useSearchParams();
    const queryString = searchParams.toString();

    const [searchData, setSearchData] = useState(null);
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [maxPrice, setMaxPrice] = useState(0);
    const [sortBy, setSortBy] = useState('cheapest');
    const [favorites, setFavorites] = useState([]);
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [expanded, setExpanded] = useState([]);
    const [mobileFilters, setMobileFilters] = useState(false);
    const [editSearch, setEditSearch] = useState(false);

    const [responseInfo, setResponseInfo] = useState({
        total: 0,
        traceId: '',
        searchId: '',
    });

    const fetchFlights = useCallback(async (payload, signal) => {
        setLoading(true);
        setError('');
        setFlights([]);
        setSelectedFlight(null);
        setFilters(INITIAL_FILTERS);
        setFavorites([]);
        setExpanded([]);

        try {
            if (payload.tripType === 'multicity') {
                throw new Error(
                    'Multi-city search is not yet supported by the connected flight API.'
                );
            }

            if (!payload.from || !payload.to || !payload.departure) {
                throw new Error(
                    'Invalid search details. Please select route and departure date again.'
                );
            }

            if (
                payload.from.trim().toUpperCase() ===
                payload.to.trim().toUpperCase()
            ) {
                throw new Error('Origin and destination airports cannot be the same.');
            }

            if (payload.tripType === 'roundtrip' && !payload.returnDate) {
                throw new Error('Please select a return date for your round-trip search.');
            }

            const apiPayload = getApiPayload(payload);

            if (!apiPayload.dod) {
                throw new Error('Invalid departure date. Please select your departure date again.');
            }

            if (payload.tripType === 'roundtrip' && !apiPayload.doa) {
                throw new Error('Invalid return date. Please select your return date again.');
            }

            if (
                payload.tripType === 'roundtrip' &&
                apiPayload.doa <= apiPayload.dod
            ) {
                throw new Error('Return date must be after the departure date.');
            }

            if (apiPayload.pax_infant > apiPayload.pax_adult) {
                throw new Error('The number of infants cannot exceed the number of adults.');
            }

            const response = await fetch('/api/flights/search', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(apiPayload),
                cache: 'no-store',
                signal,
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message ||
                    result?.error ||
                    'Unable to fetch flights. Please try again.'
                );
            }

            const offers = getOffers(result);

            if (!Array.isArray(offers)) {
                throw new Error('Invalid flight results received from provider.');
            }

            const isRoundTrip = payload.tripType === 'roundtrip';

            const mappedFlights = offers.map((offer, index) => {
                const { outbound, inbound } = splitJourneySegments(
                    offer,
                    payload.from,
                    payload.to
                );

                const fare = getFare(offer);

                const outboundJourney = makeJourney(
                    outbound,
                    payload.from,
                    payload.to,
                    offer,
                    offer?.outbound_duration_minutes ??
                    offer?.duration_minutes ??
                    offer?.total_duration
                );

                const inboundJourney = makeJourney(
                    inbound,
                    payload.to,
                    payload.from,
                    offer,
                    offer?.return_duration_minutes ??
                    offer?.inbound_duration_minutes
                );

                const firstSegment = outbound[0] || {};
                const airlineCode = getAirlineCode(offer, firstSegment);

                return {
                    id: offer?.offer_id || `${offer?.search_id || 'flight'}-${index}`,
                    offerId: offer?.offer_id || '',
                    searchId: offer?.search_id || '',
                    signature: offer?.signature || '',
                    airline: offer?.airline_name || airlineCode || 'Airline',
                    code: airlineCode,
                    number: getFlightNumber(offer, firstSegment),
                    outbound: outboundJourney,
                    inbound: inboundJourney,
                    outboundPrice: getExplicitLegPrice(offer, 'outbound'),
                    returnPrice: getExplicitLegPrice(offer, 'return'),
                    departure: outboundJourney.departure,
                    arrival: outboundJourney.arrival,
                    from: outboundJourney.from,
                    to: outboundJourney.to,
                    fromCity: outboundJourney.fromCity,
                    toCity: outboundJourney.toCity,
                    departureDate: outboundJourney.departureDate,
                    arrivalDate: outboundJourney.arrivalDate,
                    duration: outboundJourney.duration,
                    minutes: Number(
                        offer?.outbound_duration_minutes ??
                        offer?.duration_minutes ??
                        offer?.total_duration ??
                        0
                    ),
                    stops: outboundJourney.stops,
                    price: getPrice(offer),
                    currency: offer?.currency || fare?.currency || 'INR',
                    baggage: getBaggage(offer),
                    cabinBaggage: getCabinBaggage(offer),
                    refundable: isRefundable(offer),
                    meal: hasMeal(offer),
                    seats: Number(offer?.seats_available || 0),
                    cabin: fare?.cabin || payload.cabinClass || 'Economy',
                    fareBrand: fare?.brand || '',
                    fareId: fare?.fare_id || '',
                    period: getPeriod(outboundJourney.departure),
                    segments: isRoundTrip
                        ? [...outbound, ...inbound]
                        : outbound,
                    raw: offer,
                };
            }).filter((flight) => flight.price > 0);

            setFlights(mappedFlights);

            const prices = mappedFlights.map((flight) => flight.price);
            setMaxPrice(prices.length ? Math.max(...prices) : 0);

            setResponseInfo({
                total:
                    result?.data?.data?.total_results ??
                    result?.data?.total_results ??
                    mappedFlights.length,
                traceId: result?.data?.trace_id || '',
                searchId:
                    result?.data?.data?.search_id ||
                    result?.data?.search_id ||
                    '',
            });

            try {
                sessionStorage.setItem(
                    'travel_portal_last_search',
                    JSON.stringify(payload)
                );

                sessionStorage.setItem(
                    'travel_portal_last_search_response',
                    JSON.stringify(result.data)
                );
            } catch {
                // Session storage is optional.
            }
        } catch (exception) {
            if (exception.name === 'AbortError') return;

            setError(
                exception.message ||
                'Something went wrong while loading flights.'
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(queryString);
        const payload = getSearchPayload(params);

        setSearchData(payload);

        const controller = new AbortController();

        fetchFlights(payload, controller.signal);

        return () => controller.abort();
    }, [queryString, fetchFlights]);

    const resetFilters = () => {
        setFilters(INITIAL_FILTERS);

        const prices = flights.map((flight) => flight.price);
        setMaxPrice(prices.length ? Math.max(...prices) : 0);
    };

    const airlines = useMemo(
        () => [...new Set(flights.map((flight) => flight.airline))].sort(),
        [flights]
    );

    const priceLimit = useMemo(
        () => Math.max(...flights.map((flight) => flight.price), 0),
        [flights]
    );

    const filteredFlights = useMemo(() => {
        const results = flights.filter((flight) => {
            if (filters.stops === '0' && flight.stops !== 0) return false;
            if (filters.stops === '1' && flight.stops !== 1) return false;
            if (filters.stops === '2' && flight.stops < 2) return false;

            if (
                filters.airlines.length &&
                !filters.airlines.includes(flight.airline)
            ) return false;

            if (
                filters.departure.length &&
                !filters.departure.includes(flight.period)
            ) return false;

            if (filters.refundable && !flight.refundable) return false;

            if (
                filters.baggage &&
                (!flight.baggage || flight.baggage === 'Not specified')
            ) return false;

            if (filters.meal && !flight.meal) return false;
            if (flight.price > maxPrice) return false;

            return true;
        });

        return [...results].sort((a, b) => {
            if (sortBy === 'cheapest') return a.price - b.price;
            if (sortBy === 'fastest') return a.minutes - b.minutes;
            if (sortBy === 'earliest') return a.departure.localeCompare(b.departure);
            if (sortBy === 'latest') return b.departure.localeCompare(a.departure);

            return a.price - b.price;
        });
    }, [flights, filters, maxPrice, sortBy]);

    const cheapest = [...flights].sort((a, b) => a.price - b.price)[0];
    const fastest = [...flights].sort((a, b) => a.minutes - b.minutes)[0];
    const earliest = [...flights].sort((a, b) => a.departure.localeCompare(b.departure))[0];
    const latest = [...flights].sort((a, b) => b.departure.localeCompare(a.departure))[0];

    const sortTabs = [
        {
            key: 'cheapest',
            label: 'Cheapest',
            value: cheapest ? formatINR(cheapest.price) : '—',
        },
        {
            key: 'fastest',
            label: 'Fastest',
            value: fastest?.duration || '—',
        },
        {
            key: 'earliest',
            label: 'Earliest',
            value: earliest?.departure || '—',
        },
        {
            key: 'latest',
            label: 'Latest',
            value: latest?.departure || '—',
        },
    ];

    const activeFilterCount =
        Number(filters.stops !== 'all') +
        filters.departure.length +
        filters.airlines.length +
        Number(filters.refundable) +
        Number(filters.baggage) +
        Number(filters.meal) +
        Number(maxPrice !== priceLimit);

    const toggleFavorite = (id) => {
        setFavorites((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    const toggleDetails = (id) => {
        setExpanded((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    const formatSearchDate = (date) => {
        if (!date) return '';

        const parsed = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsed.getTime())) return date;

        return parsed.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const totalPassengers = searchData
        ? searchData.adults + searchData.children + searchData.infants
        : 0;

    const handleRetry = () => {
        if (!searchData) return;

        const controller = new AbortController();
        fetchFlights(searchData, controller.signal);
    };

    return (
        <main className="min-h-screen bg-[#f4f5fa] text-slate-800">
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-[0_2px_8px_rgba(20,20,40,.025)]">
                <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-3 py-3 sm:px-5 lg:px-8">
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5 text-xs sm:gap-4 sm:text-sm">
                        <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
                            <IconMapPin size={14} className="text-[#7518b8]" />
                            {searchData?.from || 'From'}
                        </div>

                        <IconArrowsExchange size={16} className="shrink-0 text-slate-400" />

                        <div className="font-extrabold text-slate-900">
                            {searchData?.to || 'To'}
                        </div>

                        <span className="hidden h-5 w-px bg-slate-200 sm:block" />

                        <span className="text-slate-500">
                            {formatSearchDate(searchData?.departure)}
                        </span>

                        {searchData?.tripType === 'roundtrip' && (
                            <>
                                <span className="hidden text-slate-300 sm:inline">—</span>
                                <span className="text-slate-500">
                                    Return: {formatSearchDate(searchData?.returnDate)}
                                </span>
                            </>
                        )}

                        <span className="hidden h-5 w-px bg-slate-200 sm:block" />

                        <span className="flex items-center gap-1 text-slate-500">
                            <IconUsers size={13} />
                            {totalPassengers || 1} Traveller{totalPassengers === 1 ? '' : 's'}
                        </span>

                        <span className="hidden rounded-full bg-purple-50 px-2 py-1 text-[10px] font-bold text-[#7518b8] sm:inline-flex">
                            {searchData?.cabin || 'Economy'}
                        </span>

                        <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${searchData?.tripType === 'roundtrip'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-purple-50 text-[#7518b8]'
                            }`}>
                            {searchData?.tripType === 'roundtrip' ? 'Round Trip' : 'One Way'}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setEditSearch((previous) => !previous)}
                        className={`flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-[11px] font-extrabold transition sm:px-4 ${editSearch
                            ? 'border-purple-300 bg-purple-50 text-[#7518b8]'
                            : 'border-purple-200 bg-white text-[#7518b8] hover:bg-purple-50'
                            }`}
                    >
                        {editSearch ? 'Close Search' : 'Edit Search'}
                        {editSearch ? <IconX size={14} /> : <IconChevronDown size={14} />}
                    </button>
                </div>

                {editSearch && (
                    <div className="border-t border-slate-100 bg-white px-3 py-4 sm:px-5 lg:px-8">
                        <div className="mx-auto max-w-[1400px]">
                            <ModifyFlightSearch onClose={() => setEditSearch(false)} />
                        </div>
                    </div>
                )}
            </header>

            <section className="mx-auto max-w-[1400px] px-3 pb-12 pt-4 sm:px-5 sm:pt-5 lg:px-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                            {searchData?.tripType === 'roundtrip'
                                ? 'Round-trip flight results'
                                : 'One-way flight results'}
                        </h1>

                        <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                            {loading
                                ? 'Searching live flight availability...'
                                : `${filteredFlights.length} of ${flights.length} available offers`}

                            {responseInfo.total > flights.length
                                ? ` · ${responseInfo.total} total results from provider`
                                : ''}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {responseInfo.searchId && (
                            <span className="hidden rounded-lg border border-slate-200 bg-white px-3 py-2 text-[9px] text-slate-400 sm:block">
                                Search ID: {responseInfo.searchId}
                            </span>
                        )}

                        <span className="flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-[10px] font-bold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Live API results
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                        <IconAlertCircle size={19} className="mt-0.5 shrink-0 text-rose-600" />

                        <div className="min-w-0 flex-1">
                            <h3 className="text-xs font-extrabold text-rose-800">
                                Unable to load flights
                            </h3>

                            <p className="mt-1 text-[11px] leading-5 text-rose-700">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={handleRetry}
                                className="mt-2 text-[10px] font-extrabold text-rose-800 underline"
                            >
                                Try again
                            </button>
                        </div>
                    </div>
                )}

                {loading ? (
                    <LoadingState />
                ) : error ? null : flights.length === 0 ? (
                    <EmptyState onRetry={handleRetry} />
                ) : (
                    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[245px_minmax(0,1fr)]">
                        <aside className="sticky top-[90px] hidden max-h-[calc(100vh-110px)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm lg:block">
                            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                                <div>
                                    <h2 className="text-sm font-extrabold text-slate-900">Filters</h2>
                                    <p className="mt-0.5 text-[10px] text-slate-400">
                                        {filteredFlights.length} flights found
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="text-[10px] font-bold text-[#7518b8] hover:underline"
                                >
                                    Reset all
                                </button>
                            </div>

                            <Filters
                                filters={filters}
                                setFilters={setFilters}
                                maxPrice={maxPrice}
                                setMaxPrice={setMaxPrice}
                                priceLimit={priceLimit}
                                airlines={airlines}
                                reset={resetFilters}
                            />
                        </aside>

                        <div className="min-w-0">
                            <div className="mb-3 grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:grid-cols-4">
                                {sortTabs.map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setSortBy(tab.key)}
                                        className={`relative min-w-0 border-b border-r border-slate-100 px-3 py-2.5 text-left transition last:border-r-0 sm:border-b-0 ${sortBy === tab.key ? 'bg-purple-50' : 'hover:bg-slate-50'
                                            }`}
                                    >
                                        <span className={`block text-xs font-extrabold ${sortBy === tab.key ? 'text-[#7518b8]' : 'text-slate-800'
                                            }`}>
                                            {tab.label}
                                        </span>

                                        <span className={`mt-0.5 block text-[10px] font-semibold ${sortBy === tab.key ? 'text-[#7518b8]' : 'text-slate-400'
                                            }`}>
                                            {tab.value}
                                        </span>

                                        {sortBy === tab.key && (
                                            <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#7518b8]" />
                                        )}
                                    </button>
                                ))}
                            </div>

                            <div className="mb-3 flex items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
                                        Available flights
                                        <span className="ml-2 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-[#7518b8]">
                                            {filteredFlights.length}
                                        </span>
                                    </h2>

                                    <p className="mt-1 text-[10px] text-slate-500">
                                        {searchData?.from}
                                        <span className="mx-1.5">→</span>
                                        {searchData?.to}

                                        {searchData?.departure && (
                                            <>
                                                <span className="mx-1.5">·</span>
                                                {formatSearchDate(searchData.departure)}
                                            </>
                                        )}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setMobileFilters(true)}
                                    className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-700 hover:border-purple-300 lg:hidden"
                                >
                                    <IconFilter size={14} />
                                    Filters

                                    {activeFilterCount > 0 && (
                                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7518b8] px-1 text-[9px] text-white">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </button>
                            </div>

                            <div className="space-y-3">
                                {filteredFlights.length ? (
                                    filteredFlights.map((flight) => (
                                        <FlightCard
                                            key={flight.id}
                                            flight={flight}
                                            favorite={favorites.includes(flight.id)}
                                            selected={selectedFlight?.id === flight.id}
                                            expanded={expanded.includes(flight.id)}
                                            onFavorite={toggleFavorite}
                                            onSelect={setSelectedFlight}
                                            onExpand={toggleDetails}
                                            tripType={searchData?.tripType}
                                            departureDate={formatSearchDate(searchData?.departure)}
                                            returnDate={formatSearchDate(searchData?.returnDate)}
                                        />
                                    ))
                                ) : (
                                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">
                                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-[#7518b8]">
                                            <IconPlaneTilt size={24} />
                                        </div>

                                        <h3 className="mt-3 text-base font-extrabold text-slate-900">
                                            No matching flights
                                        </h3>

                                        <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                                            Try changing your filters or increasing your maximum fare.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={resetFilters}
                                            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#7518b8] px-4 text-xs font-bold text-white hover:bg-[#57088e]"
                                        >
                                            <IconRefresh size={14} />
                                            Clear filters
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 rounded-xl border border-purple-100 bg-white p-3.5">
                                <div className="flex items-start gap-2.5">
                                    <IconInfoCircle size={17} className="mt-0.5 shrink-0 text-[#7518b8]" />

                                    <div>
                                        <h3 className="text-[11px] font-extrabold text-slate-800">
                                            Fare information
                                        </h3>

                                        <p className="mt-1 text-[10px] leading-4 text-slate-500">
                                            Prices, baggage allowance, meal availability and refundability are displayed from the flight provider response. Individual outbound and return fares are shown only when supplied separately by the provider. Final fare and conditions should be verified before booking.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {mobileFilters && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        type="button"
                        aria-label="Close filters"
                        onClick={() => setMobileFilters(false)}
                        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
                    />

                    <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <IconAdjustmentsHorizontal size={18} className="text-[#7518b8]" />

                                <div>
                                    <h3 className="text-sm font-extrabold text-slate-900">Filters</h3>
                                    <p className="text-[10px] text-slate-400">Find the right flight</p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setMobileFilters(false)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600"
                            >
                                <IconX size={17} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4">
                            <Filters
                                filters={filters}
                                setFilters={setFilters}
                                maxPrice={maxPrice}
                                setMaxPrice={setMaxPrice}
                                priceLimit={priceLimit}
                                airlines={airlines}
                                reset={resetFilters}
                            />
                        </div>

                        <div className="border-t border-slate-100 p-3">
                            <button
                                type="button"
                                onClick={() => setMobileFilters(false)}
                                className="h-10 w-full rounded-lg bg-[#7518b8] text-xs font-extrabold text-white hover:bg-[#57088e]"
                            >
                                Show {filteredFlights.length} flights
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {selectedFlight && (
                <div className="fixed bottom-3 left-3 right-3 z-40 mx-auto flex max-w-lg items-center gap-2.5 rounded-xl border border-purple-100 bg-white p-3 shadow-[0_10px_35px_rgba(39,10,58,.16)] sm:bottom-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <IconCheck size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-extrabold text-slate-900">
                            {searchData?.tripType === 'roundtrip'
                                ? 'Round-trip journey selected'
                                : 'Flight selected'}
                        </p>

                        <p className="mt-0.5 truncate text-[10px] text-slate-500">
                            {selectedFlight.airline}
                            {' · '}
                            {selectedFlight.number}
                            {' · '}
                            {formatINR(selectedFlight.price)}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSelectedFlight(null)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                        aria-label="Dismiss selection"
                    >
                        <IconX size={16} />
                    </button>
                </div>
            )}
        </main>
    );
}

export default function FlightListPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-[#f4f5fa] p-5">
                    <div className="mx-auto max-w-[1400px]">
                        <LoadingState />
                    </div>
                </main>
            }
        >
            <FlightResultsContent />
        </Suspense>
    );
}
