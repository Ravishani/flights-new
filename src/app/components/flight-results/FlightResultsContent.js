'use client';

import React from 'react'
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    IconPlaneTilt,
    IconArrowsExchange,
    IconFilter,
    IconAdjustmentsHorizontal,
    IconChevronDown,
    IconX,
    IconCheck,
    IconRefresh,
    IconInfoCircle,
    IconLoader2,
    IconAlertCircle,
    IconMapPin,
    IconUsers,
 
} from '@tabler/icons-react';
const INITIAL_FILTERS = {
    stops: 'all',
    departure: [],
    airlines: [],
    refundable: false,
    baggage: false,
    meal: false,
};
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
export default function FlightResultsContent() {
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