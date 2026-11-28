
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    IconPlane,
    IconPlaneDeparture,
    IconPlaneArrival,
    IconArrowsLeftRight,
    IconCalendar,
    IconUsers,
    IconSearch,
    IconMapPin,
    IconChevronDown,
    IconPlus,
    IconMinus,
    IconCheck,
    IconX,
    IconArrowRight,
    IconLoader2,
    IconAlertCircle,
    IconHistory,
    IconRefresh,
    IconClock,
    IconChevronLeft,
    IconChevronRight,
} from '@tabler/icons-react';

const tripTypes = [
    { id: 'oneway', label: 'One Way' },
    { id: 'roundtrip', label: 'Round Trip' },
    { id: 'multicity', label: 'Multi City' },
];

const cabinTypes = [
    'Economy',
    'Premium Economy',
    'Business',
    'First Class',
];

const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

const STORAGE_KEYS = {
    search: 'travel_portal_last_search',
    recentSearches: 'travel_portal_recent_searches',
    recentAirports: 'travel_portal_recent_airports',
    response: 'travel_portal_last_search_response',
};

const emptyMultiCities = [
    { from: '', to: '', date: '' },
    { from: '', to: '', date: '' },
];

const dateToString = (date) => {
    if (!(date instanceof Date)) return '';

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
};

const formatDate = (value) => {
    if (!value) return '';

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const getAirportCode = (value) => {
    const match = value?.match(/\(([A-Z]{3})\)/);
    return match ? match[1] : '';
};

const getAirportCity = (value) => {
    if (!value) return '';

    return value.replace(/\s*\([A-Z]{3}\)/, '');
};

const normalizeAirport = (value) => {
    if (!value) return '';

    const clean = String(value).trim();

    if (/^[A-Z]{3}$/.test(clean)) {
        return `${clean} (${clean})`;
    }

    return clean;
};

const readSession = (key, fallback) => {
    try {
        if (typeof window === 'undefined') return fallback;

        const value = sessionStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
};

const saveSession = (key, value) => {
    try {
        if (typeof window !== 'undefined') {
            sessionStorage.setItem(key, JSON.stringify(value));
        }
    } catch (error) {
        console.error('Session storage error:', error);
    }
};

const fieldClass =
    'flex h-[48px] w-full min-w-0 items-center gap-2 rounded-[7px] border px-2.5 text-left transition-all';

const inactiveClass =
    'border-slate-200 bg-[#F8FAFC] hover:border-slate-300 hover:bg-white';

const activeClass =
    'border-[var(--primary)] bg-white shadow-[0_0_0_2px_rgba(117,24,184,.08)]';

const popupClass =
    'absolute z-[5000] overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-[0_15px_45px_rgba(15,23,42,.16)]';

export default function ModifyFlightSearch({
    onClose,
    initialSearch = null,
}) {
    const router = useRouter();
    const formRef = useRef(null);
    const toastTimerRef = useRef(null);

    const [todayString, setTodayString] = useState('');
    const [tripType, setTripType] = useState('oneway');

    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [departure, setDeparture] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [cabin, setCabin] = useState('Economy');

    const [travellers, setTravellers] = useState({
        adults: 1,
        children: 0,
        infants: 0,
    });

    const [multiCities, setMultiCities] = useState(emptyMultiCities);

    const [activeLocation, setActiveLocation] = useState(null);
    const [activeDate, setActiveDate] = useState(null);
    const [travellerOpen, setTravellerOpen] = useState(false);
    const [cabinOpen, setCabinOpen] = useState(false);

    const [locationSearch, setLocationSearch] = useState({});
    const [datePicker, setDatePicker] = useState({
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
    });

    const [recentSearches, setRecentSearches] = useState([]);
    const [recentAirports, setRecentAirports] = useState([]);
    const [showRecent, setShowRecent] = useState(false);

    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState('');
    const [toast, setToast] = useState(null);
    const [restored, setRestored] = useState(false);

    const totalTravellers =
        travellers.adults + travellers.children + travellers.infants;

    const showToast = useCallback((message, type = 'success') => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }

        setToast({
            message,
            type,
            id: Date.now(),
        });

        toastTimerRef.current = setTimeout(() => {
            setToast(null);
        }, 3000);
    }, []);

    const closeAll = useCallback(() => {
        setActiveLocation(null);
        setActiveDate(null);
        setTravellerOpen(false);
        setCabinOpen(false);
    }, []);

    useEffect(() => {
        const now = new Date();

        setTodayString(dateToString(now));

        setDatePicker({
            month: now.getMonth(),
            year: now.getFullYear(),
        });

        const savedSearch = readSession(STORAGE_KEYS.search, null);

        const source = initialSearch || savedSearch;

        if (source) {
            setTripType(source.tripType || 'oneway');

            setFrom(normalizeAirport(source.from || ''));
            setTo(normalizeAirport(source.to || ''));

            setDeparture(
                source.departure || source.departureDate || ''
            );

            setReturnDate(source.returnDate || '');

            setCabin(
                source.cabin || source.cabinClass || 'Economy'
            );

            setTravellers(
                source.travellers || {
                    adults: Number(source.adults) || 1,
                    children: Number(source.children) || 0,
                    infants: Number(source.infants) || 0,
                }
            );

            setMultiCities(
                source.multiCities?.length
                    ? source.multiCities.map((city) => ({
                        from: normalizeAirport(city.from || ''),
                        to: normalizeAirport(city.to || ''),
                        date: city.date || '',
                    }))
                    : emptyMultiCities
            );
        }

        setRecentSearches(
            readSession(STORAGE_KEYS.recentSearches, [])
        );

        setRecentAirports(
            readSession(STORAGE_KEYS.recentAirports, [])
        );

        setRestored(true);
    }, [initialSearch]);

    useEffect(() => {
        if (!restored) return;

        saveSession(STORAGE_KEYS.search, {
            tripType,
            from,
            to,
            departure,
            returnDate,
            cabin,
            travellers,
            multiCities,
        });
    }, [
        restored,
        tripType,
        from,
        to,
        departure,
        returnDate,
        cabin,
        travellers,
        multiCities,
    ]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                formRef.current &&
                !formRef.current.contains(event.target)
            ) {
                closeAll();
                setShowRecent(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [closeAll]);

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) {
                clearTimeout(toastTimerRef.current);
            }
        };
    }, []);

    const openLocation = (type) => {
        setActiveDate(null);
        setTravellerOpen(false);
        setCabinOpen(false);
        setShowRecent(false);
        setActiveLocation(type);
    };

    const openTravellers = (value) => {
        setActiveLocation(null);
        setActiveDate(null);
        setCabinOpen(false);
        setTravellerOpen(value);
    };

    const swapLocations = () => {
        setFrom(to);
        setTo(from);
        setLocationSearch({});
    };

    const updateTraveller = (type, amount) => {
        setTravellers((current) => {
            const nextValue = Math.max(
                type === 'adults' ? 1 : 0,
                current[type] + amount
            );

            const updated = {
                ...current,
                [type]: nextValue,
            };

            const total =
                updated.adults +
                updated.children +
                updated.infants;

            if (total > 9) {
                showToast('Maximum 9 travellers are allowed.', 'error');
                return current;
            }

            if (updated.infants > updated.adults) {
                showToast(
                    'Infants cannot exceed the number of adults.',
                    'error'
                );
                return current;
            }

            return updated;
        });
    };

    const addRecentAirport = (item) => {
        if (!item?.code) return;

        const airport = {
            city: item.city || '',
            airport: item.airport || '',
            code: item.code.toUpperCase(),
            country: item.country || '',
            countryCode: item.countryCode || '',
        };

        setRecentAirports((current) => {
            const updated = [
                airport,
                ...current.filter((old) => old.code !== airport.code),
            ].slice(0, 8);

            saveSession(STORAGE_KEYS.recentAirports, updated);

            return updated;
        });
    };

    const selectLocation = (type, item) => {
        const value = `${item.city} (${item.code})`;

        if (type === 'from') setFrom(value);
        if (type === 'to') setTo(value);

        addRecentAirport(item);

        setLocationSearch((current) => ({
            ...current,
            [type]: '',
        }));

        setActiveLocation(null);
    };

    const selectMultiLocation = (index, field, item) => {
        updateMultiCity(
            index,
            field,
            `${item.city} (${item.code})`
        );

        addRecentAirport(item);

        setLocationSearch((current) => ({
            ...current,
            [`multi-${index}-${field}`]: '',
        }));

        setActiveLocation(null);
    };

    const selectRecentAirport = (item, field = 'from') => {
        const value = `${item.city} (${item.code})`;

        if (field === 'from') {
            setFrom(value);
        } else {
            setTo(value);
        }

        setShowRecent(false);
        closeAll();

        showToast(`${item.city} selected successfully.`);
    };

    const addMultiCity = () => {
        if (multiCities.length >= 5) {
            showToast('Maximum 5 flight segments are allowed.', 'error');
            return;
        }

        setMultiCities((current) => [
            ...current,
            { from: '', to: '', date: '' },
        ]);
    };

    const removeMultiCity = (index) => {
        if (multiCities.length <= 2) return;

        setMultiCities((current) =>
            current.filter((_, i) => i !== index)
        );

        closeAll();
    };

    const updateMultiCity = (index, field, value) => {
        setMultiCities((current) =>
            current.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        );
    };

    const openDatePicker = (type, currentValue = '') => {
        setActiveLocation(null);
        setTravellerOpen(false);
        setCabinOpen(false);
        setActiveDate(type);

        if (currentValue) {
            const [year, month] = currentValue.split('-');

            setDatePicker({
                month: Number(month) - 1,
                year: Number(year),
            });
        }
    };

    const selectDate = (date) => {
        const selected = date instanceof Date
            ? dateToString(date)
            : date;

        if (activeDate === 'departure') {
            setDeparture(selected);

            if (returnDate && returnDate < selected) {
                setReturnDate('');
            }
        }

        if (activeDate === 'return') {
            if (departure && selected < departure) return;
            setReturnDate(selected);
        }

        if (
            typeof activeDate === 'string' &&
            activeDate.startsWith('multi-')
        ) {
            const index = Number(activeDate.replace('multi-', ''));
            updateMultiCity(index, 'date', selected);
        }

        setActiveDate(null);
    };

    const previousMonth = () => {
        setDatePicker((current) => {
            if (!todayString) return current;

            const [minYear, minMonth] = todayString
                .split('-')
                .map(Number);

            if (
                current.year < minYear ||
                (
                    current.year === minYear &&
                    current.month <= minMonth - 1
                )
            ) {
                return current;
            }

            if (current.month === 0) {
                return {
                    month: 11,
                    year: current.year - 1,
                };
            }

            return {
                month: current.month - 1,
                year: current.year,
            };
        });
    };

    const nextMonth = () => {
        setDatePicker((current) => {
            if (current.month === 11) {
                return {
                    month: 0,
                    year: current.year + 1,
                };
            }

            return {
                month: current.month + 1,
                year: current.year,
            };
        });
    };

    const handleTripTypeChange = (type) => {
        setTripType(type);
        closeAll();

        if (type !== 'roundtrip') {
            setReturnDate('');
        }

        showToast(
            `${tripTypes.find((item) => item.id === type)?.label} selected.`
        );
    };

    const restoreRecentSearch = (item) => {
        if (!item) return;

        setTripType(item.tripType || 'oneway');
        setFrom(item.from || '');
        setTo(item.to || '');
        setDeparture(item.departure || '');
        setReturnDate(item.returnDate || '');
        setCabin(item.cabin || 'Economy');

        setTravellers(item.travellers || {
            adults: 1,
            children: 0,
            infants: 0,
        });

        setMultiCities(
            item.multiCities?.length
                ? item.multiCities
                : emptyMultiCities
        );

        setShowRecent(false);
        closeAll();

        showToast('Previous flight search restored.');
    };

    const saveRecentSearch = (data) => {
        const entry = {
            ...data,
            id: Date.now(),
            savedAt: new Date().toISOString(),
        };

        setRecentSearches((current) => {
            const updated = [
                entry,
                ...current.filter((item) => (
                    item.from !== entry.from ||
                    item.to !== entry.to ||
                    item.departure !== entry.departure ||
                    item.tripType !== entry.tripType
                )),
            ].slice(0, 5);

            saveSession(STORAGE_KEYS.recentSearches, updated);

            return updated;
        });
    };

    const handleSearch = (event) => {
        event.preventDefault();

        if (searching) return;

        setSearchError('');

        if (
            travellers.adults < 1 ||
            totalTravellers > 9 ||
            travellers.infants > travellers.adults
        ) {
            showToast('Please check your traveller details.', 'error');
            return;
        }

        if (tripType !== 'multicity') {
            if (!from || !to || !departure) {
                showToast(
                    'Please select departure, destination and travel date.',
                    'error'
                );
                return;
            }

            if (!getAirportCode(from) || !getAirportCode(to)) {
                showToast('Please select valid airports from the list.', 'error');
                return;
            }

            if (getAirportCode(from) === getAirportCode(to)) {
                showToast(
                    'Departure and destination airports cannot be the same.',
                    'error'
                );
                return;
            }

            if (departure < todayString) {
                showToast('Departure date cannot be in the past.', 'error');
                return;
            }

            if (tripType === 'roundtrip') {
                if (!returnDate) {
                    showToast('Please select your return date.', 'error');
                    return;
                }

                if (returnDate < departure) {
                    showToast(
                        'Return date cannot be before departure date.',
                        'error'
                    );
                    return;
                }
            }
        } else {
            const invalidRoute = multiCities.some((city) => (
                !city.from ||
                !city.to ||
                !city.date ||
                !getAirportCode(city.from) ||
                !getAirportCode(city.to)
            ));

            if (invalidRoute) {
                showToast(
                    'Please complete all multi-city flight details.',
                    'error'
                );
                return;
            }

            const invalidSameAirport = multiCities.some((city) => (
                getAirportCode(city.from) === getAirportCode(city.to)
            ));

            if (invalidSameAirport) {
                showToast(
                    'Departure and destination airports cannot be the same.',
                    'error'
                );
                return;
            }

            const invalidDate = multiCities.some(
                (city) => city.date < todayString
            );

            if (invalidDate) {
                showToast('Flight dates cannot be in the past.', 'error');
                return;
            }

            const invalidSequence = multiCities.some((city, index) => {
                if (index === 0) return false;
                return city.date < multiCities[index - 1].date;
            });

            if (invalidSequence) {
                showToast(
                    'Multi-city flight dates must be in chronological order.',
                    'error'
                );
                return;
            }
        }

        const searchData = {
            tripType,

            from: tripType === 'multicity'
                ? ''
                : getAirportCode(from),

            to: tripType === 'multicity'
                ? ''
                : getAirportCode(to),

            departure,
            departureDate: departure,

            returnDate: tripType === 'roundtrip'
                ? returnDate
                : null,

            adults: travellers.adults,
            children: travellers.children,
            infants: travellers.infants,

            cabinClass: cabin,
            cabin,
            travellers,

            multiCities: tripType === 'multicity'
                ? multiCities.map((city) => ({
                    from: getAirportCode(city.from),
                    to: getAirportCode(city.to),
                    date: city.date,
                }))
                : null,
        };

        try {
            setSearching(true);

            saveSession(STORAGE_KEYS.search, searchData);

            saveRecentSearch({
                tripType,
                from,
                to,
                departure,
                returnDate,
                cabin,
                travellers,
                multiCities,
            });

            sessionStorage.removeItem(STORAGE_KEYS.response);

            const params = new URLSearchParams();

            params.set('tripType', searchData.tripType);
            params.set('adults', String(searchData.adults));
            params.set('children', String(searchData.children));
            params.set('infants', String(searchData.infants));
            params.set('cabin', searchData.cabin);
            params.set('cabinClass', searchData.cabinClass);

            if (tripType === 'multicity') {
                params.set(
                    'multiCities',
                    JSON.stringify(searchData.multiCities)
                );
            } else {
                params.set('from', searchData.from);
                params.set('to', searchData.to);
                params.set('departure', searchData.departure);
                params.set('departureDate', searchData.departureDate);

                if (tripType === 'roundtrip') {
                    params.set('returnDate', searchData.returnDate);
                }
            }

            closeAll();

            router.push(`/flight/search?${params.toString()}`);

            onClose?.();
        } catch (error) {
            console.error('Flight Search Navigation Error:', error);

            setSearchError(
                error.message || 'Unable to continue flight search.'
            );

            showToast(
                error.message || 'Unable to continue flight search.',
                'error'
            );

            setSearching(false);
        }
    };

    const locationProps = (
        type,
        label,
        value,
        icon,
        placeholder,
        onSelect
    ) => ({
        type,
        label,
        value,
        icon,
        placeholder,
        activeLocation,
        setActiveLocation: openLocation,
        searchValue: locationSearch[type] || '',
        setSearchValue: (text) => {
            setLocationSearch((current) => ({
                ...current,
                [type]: text,
            }));
        },
        onSelect,
    });

    const dateProps = (type, label, value, minDate) => ({
        label,
        value,
        active: activeDate === type,
        open: activeDate === type,
        onClick: () => openDatePicker(type, value),
        datePicker,
        todayString,
        minDate,
        previousMonth,
        nextMonth,
        selectDate,
    });

    return (
        <div
            ref={formRef}
            className="relative z-[30] mx-auto w-full min-w-0"
        >
            {toast && (
                <div className="fixed right-4 top-5 z-[99999] w-[calc(100%-32px)] max-w-[340px]">
                    <div className={`flex items-center gap-3 rounded-[8px] border bg-white p-3 shadow-xl ${
                        toast.type === 'error'
                            ? 'border-red-200'
                            : 'border-emerald-200'
                    }`}>
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] ${
                            toast.type === 'error'
                                ? 'bg-red-50 text-red-500'
                                : 'bg-emerald-50 text-emerald-600'
                        }`}>
                            {toast.type === 'error'
                                ? <IconAlertCircle size={17} />
                                : <IconCheck size={17} />}
                        </span>

                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-extrabold text-slate-800">
                                {toast.type === 'error' ? 'Error' : 'Success'}
                            </p>
                            <p className="mt-0.5 text-[10px] text-slate-500">
                                {toast.message}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setToast(null)}
                            className="text-slate-400 hover:text-slate-700"
                        >
                            <IconX size={15} />
                        </button>
                    </div>
                </div>
            )}

            <form
                onSubmit={handleSearch}
                className="relative overflow-visible rounded-[9px] border border-slate-200 bg-white p-3 shadow-[0_12px_35px_rgba(15,23,42,.09)] sm:p-4"
            >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-[7px] bg-purple-50 text-[var(--primary)]">
                            <IconPlane size={17} />
                        </span>

                        <div>
                            <h2 className="text-[13px] font-extrabold text-slate-800">
                                Modify flight search
                            </h2>
                            <p className="text-[9px] text-slate-400">
                                Update your journey details
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex rounded-[7px] border border-slate-200 bg-slate-50 p-1">
                            {tripTypes.map((type) => (
                                <button
                                    key={type.id}
                                    type="button"
                                    onClick={() => handleTripTypeChange(type.id)}
                                    className={`rounded-[5px] px-2.5 py-1.5 text-[9px] font-extrabold transition ${
                                        tripType === type.id
                                            ? 'bg-[var(--primary)] text-white shadow-sm'
                                            : 'text-slate-500 hover:bg-white'
                                    }`}
                                >
                                    {type.label}
                                </button>
                            ))}
                        </div>

                        {onClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close modify search"
                                className="flex h-8 w-8 items-center justify-center rounded-[7px] border border-slate-200 text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
                            >
                                <IconX size={16} />
                            </button>
                        )}
                    </div>
                </div>

                {tripType !== 'multicity' ? (
                    <div className={`grid grid-cols-1 gap-2 ${
                        tripType === 'roundtrip'
                            ? 'lg:grid-cols-[1.2fr_1.2fr_.9fr_.9fr_1fr_130px]'
                            : 'lg:grid-cols-[1.35fr_1.35fr_1fr_1.1fr_130px]'
                    }`}>
                        <LocationField
                            {...locationProps(
                                'from',
                                'FROM',
                                from,
                                IconPlaneDeparture,
                                'Departure city',
                                (item) => selectLocation('from', item)
                            )}
                        />

                        <div className="relative min-w-0">
                            <LocationField
                                {...locationProps(
                                    'to',
                                    'TO',
                                    to,
                                    IconPlaneArrival,
                                    'Destination city',
                                    (item) => selectLocation('to', item)
                                )}
                            />

                            <button
                                type="button"
                                aria-label="Swap locations"
                                onClick={swapLocations}
                                className="absolute left-1/2 top-0 z-[300] flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[var(--primary)] shadow-sm transition hover:rotate-180 hover:bg-purple-50 sm:left-0 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
                            >
                                <IconArrowsLeftRight size={14} />
                            </button>
                        </div>

                        <DateField
                            {...dateProps(
                                'departure',
                                'DEPARTURE',
                                departure,
                                todayString
                            )}
                        />

                        {tripType === 'roundtrip' && (
                            <DateField
                                {...dateProps(
                                    'return',
                                    'RETURN',
                                    returnDate,
                                    departure || todayString
                                )}
                                disabled={!departure}
                            />
                        )}

                        <TravellerField
                            travellers={travellers}
                            totalTravellers={totalTravellers}
                            cabin={cabin}
                            open={travellerOpen}
                            setOpen={openTravellers}
                            cabinOpen={cabinOpen}
                            setCabinOpen={setCabinOpen}
                            setCabin={setCabin}
                            updateTraveller={updateTraveller}
                        />

                        <SearchButton searching={searching} />
                    </div>
                ) : (
                    <div className="space-y-2">
                        {multiCities.map((city, index) => (
                            <div
                                key={index}
                                className="rounded-[8px] border border-slate-200 bg-slate-50/70 p-2.5"
                            >
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-[10px] font-extrabold text-slate-700">
                                        Flight {index + 1}
                                    </span>

                                    {multiCities.length > 2 && (
                                        <button
                                            type="button"
                                            onClick={() => removeMultiCity(index)}
                                            className="flex h-6 w-6 items-center justify-center rounded-[5px] text-slate-400 hover:bg-red-50 hover:text-red-500"
                                        >
                                            <IconX size={14} />
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-2 lg:grid-cols-[1fr_1fr_1fr]">
                                    <LocationField
                                        {...locationProps(
                                            `multi-${index}-from`,
                                            'FROM',
                                            city.from,
                                            IconPlaneDeparture,
                                            'Departure city',
                                            (item) => selectMultiLocation(index, 'from', item)
                                        )}
                                    />

                                    <div className="relative min-w-0">
                                        <LocationField
                                            {...locationProps(
                                                `multi-${index}-to`,
                                                'TO',
                                                city.to,
                                                IconPlaneArrival,
                                                'Destination city',
                                                (item) => selectMultiLocation(index, 'to', item)
                                            )}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => {
                                                updateMultiCity(index, 'from', city.to);
                                                updateMultiCity(index, 'to', city.from);
                                            }}
                                            className="absolute left-1/2 top-0 z-[300] flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[var(--primary)] shadow-sm sm:left-0 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
                                        >
                                            <IconArrowsLeftRight size={13} />
                                        </button>
                                    </div>

                                    <DateField
                                        {...dateProps(
                                            `multi-${index}`,
                                            'DEPARTURE',
                                            city.date,
                                            todayString
                                        )}
                                    />
                                </div>
                            </div>
                        ))}

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <button
                                type="button"
                                onClick={addMultiCity}
                                disabled={multiCities.length >= 5}
                                className="flex items-center gap-1.5 rounded-[6px] px-2 py-2 text-[10px] font-extrabold text-[var(--primary)] hover:bg-purple-50 disabled:opacity-40"
                            >
                                <IconPlus size={15} />
                                Add another flight
                                <span className="text-slate-400">
                                    ({multiCities.length}/5)
                                </span>
                            </button>

                            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                                <div className="sm:w-[210px]">
                                    <TravellerField
                                        travellers={travellers}
                                        totalTravellers={totalTravellers}
                                        cabin={cabin}
                                        open={travellerOpen}
                                        setOpen={openTravellers}
                                        cabinOpen={cabinOpen}
                                        setCabinOpen={setCabinOpen}
                                        setCabin={setCabin}
                                        updateTraveller={updateTraveller}
                                    />
                                </div>

                                <SearchButton searching={searching} />
                            </div>
                        </div>
                    </div>
                )}

                {searchError && (
                    <div className="mt-3 flex items-center gap-2 rounded-[7px] border border-red-100 bg-red-50 px-3 py-2">
                        <IconAlertCircle size={15} className="text-red-500" />
                        <p className="text-[10px] font-semibold text-red-600">
                            {searchError}
                        </p>
                    </div>
                )}

                {restored && (
                    <div className="mt-3 border-t border-slate-100 pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <IconHistory size={15} className="text-[var(--primary)]" />
                                <span className="text-[10px] font-extrabold text-slate-700">
                                    Recent searches
                                </span>
                            </div>

                            {recentSearches.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowRecent(!showRecent)}
                                    className="flex items-center gap-1 text-[9px] font-bold text-[var(--primary)] hover:underline"
                                >
                                    {showRecent ? 'Hide history' : 'View history'}
                                    <IconChevronDown
                                        size={12}
                                        className={showRecent ? 'rotate-180' : ''}
                                    />
                                </button>
                            )}
                        </div>

                        {showRecent && recentSearches.length > 0 && (
                            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {recentSearches.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => restoreRecentSearch(item)}
                                        className="flex items-center justify-between gap-2 rounded-[7px] border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-purple-200 hover:bg-white"
                                    >
                                        <div className="flex min-w-0 items-center gap-2">
                                            <IconPlane size={15} className="shrink-0 text-[var(--primary)]" />

                                            <div className="min-w-0">
                                                <p className="truncate text-[10px] font-extrabold text-slate-700">
                                                    {item.tripType === 'multicity'
                                                        ? 'Multi City Journey'
                                                        : `${getAirportCode(item.from)} → ${getAirportCode(item.to)}`}
                                                </p>

                                                <p className="mt-0.5 text-[9px] text-slate-400">
                                                    {formatDate(item.departure)}
                                                    {' · '}
                                                    {item.travellers?.adults || 1} Adult(s)
                                                </p>
                                            </div>
                                        </div>

                                        <IconRefresh size={14} className="shrink-0 text-slate-400" />
                                    </button>
                                ))}
                            </div>
                        )}

                        {recentAirports.length > 0 && (
                            <div className="mt-3">
                                <div className="mb-2 flex items-center gap-1.5">
                                    <IconClock size={13} className="text-slate-400" />
                                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                                        Recent airports
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {recentAirports.map((airport) => (
                                        <div
                                            key={airport.code}
                                            className="flex items-center gap-1 rounded-[6px] border border-slate-200 bg-slate-50 p-1"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => selectRecentAirport(airport, 'from')}
                                                className="flex items-center gap-1 rounded px-1.5 py-1 text-[9px] font-bold text-slate-600 hover:bg-white"
                                            >
                                                <IconMapPin size={11} className="text-[var(--primary)]" />
                                                {airport.city}
                                                <span className="font-extrabold text-[var(--primary)]">
                                                    {airport.code}
                                                </span>
                                            </button>

                                            <span className="h-3 w-px bg-slate-200" />

                                            <button
                                                type="button"
                                                onClick={() => selectRecentAirport(airport, 'to')}
                                                className="rounded px-1.5 py-1 text-[8px] font-extrabold text-slate-400 hover:bg-white hover:text-[var(--primary)]"
                                            >
                                                To
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </form>
        </div>
    );
}

function SearchButton({ searching = false }) {
    return (
        <button
            type="submit"
            disabled={searching}
            className="flex h-[48px] w-full items-center justify-center gap-2 rounded-[7px] bg-gradient-to-r from-[var(--primary-dark)] to-[var(--primary)] px-3 text-[10px] font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto lg:min-w-[125px]"
        >
            {searching ? (
                <>
                    <IconLoader2 size={16} className="animate-spin" />
                    Searching
                </>
            ) : (
                <>
                    <IconSearch size={16} />
                    Search
                    <IconArrowRight size={13} />
                </>
            )}
        </button>
    );
}

function LocationField({
    type,
    label,
    value,
    placeholder,
    icon: ItemIcon,
    activeLocation,
    setActiveLocation,
    searchValue,
    setSearchValue,
    onSelect,
}) {
    const SafeIcon = ItemIcon || IconMapPin;
    const isOpen = activeLocation === type;

    const [airports, setAirports] = useState([]);
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const search = searchValue?.trim() || '';

    useEffect(() => {
        if (!isOpen || search.length < 2) {
            setAirports([]);
            setLoading(false);
            setApiError('');
            return;
        }

        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setApiError('');

                const cacheKey = `travel_portal_airport_search_${search.toLowerCase()}`;
                const cached = readSession(cacheKey, null);

                if (cached?.success && cached?.data) {
                    setAirports(cached.data);
                    setLoading(false);
                    return;
                }

                const response = await fetch(
                    `/api/airports?q=${encodeURIComponent(search)}&limit=50`,
                    {
                        method: 'GET',
                        signal: controller.signal,
                        headers: {
                            Accept: 'application/json',
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error('Airport service is unavailable.');
                }

                const result = await response.json();

                if (!result.success) {
                    throw new Error(
                        result.message || 'Unable to load airports.'
                    );
                }

                if (!controller.signal.aborted) {
                    setAirports(result.data || []);
                    saveSession(cacheKey, result);
                }
            } catch (error) {
                if (error.name !== 'AbortError') {
                    setApiError(
                        error.message || 'Unable to load airports.'
                    );
                    setAirports([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 350);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [search, isOpen]);

    const code = getAirportCode(value);
    const city = getAirportCity(value);

    const handleOpen = () => {
        setSearchValue('');
        setActiveLocation(type);
    };

    return (
        <div className="relative z-10 w-full min-w-0">
            <div className={`${fieldClass} ${isOpen ? activeClass : inactiveClass}`}>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] ${
                    isOpen
                        ? 'bg-purple-50 text-[var(--primary)]'
                        : 'bg-white text-[var(--primary)]'
                }`}>
                    <SafeIcon size={16} />
                </span>

                <div className="min-w-0 flex-1">
                    <span className="block text-[8px] font-extrabold tracking-[.12em] text-slate-400">
                        {label}
                    </span>

                    {value ? (
                        <button
                            type="button"
                            onClick={handleOpen}
                            className="mt-0.5 flex w-full min-w-0 items-center gap-1.5 text-left"
                        >
                            <span className="truncate text-[11px] font-extrabold text-slate-800">
                                {city}
                            </span>

                            <span className="shrink-0 rounded-[4px] bg-purple-50 px-1 py-0.5 text-[8px] font-extrabold text-[var(--primary)]">
                                {code}
                            </span>
                        </button>
                    ) : (
                        <input
                            type="text"
                            value={searchValue || ''}
                            onFocus={() => setActiveLocation(type)}
                            onChange={(event) => {
                                setSearchValue(event.target.value);
                                setActiveLocation(type);
                            }}
                            placeholder={placeholder}
                            className="mt-0.5 block w-full min-w-0 border-0 bg-transparent p-0 text-[10px] font-bold text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0"
                        />
                    )}
                </div>

                <IconChevronDown
                    size={13}
                    className={`shrink-0 text-slate-400 transition ${
                        isOpen ? 'rotate-180 text-[var(--primary)]' : ''
                    }`}
                />
            </div>

            {isOpen && (
                <div className={`${popupClass} left-1/2 top-[55px] w-[calc(100vw-30px)] max-w-[350px] -translate-x-1/2 p-2 sm:left-0 sm:w-[350px] sm:max-w-[calc(100vw-40px)] sm:translate-x-0`}>
                    <div className="border-b border-slate-100 px-2 pb-2">
                        <p className="text-[10px] font-extrabold text-slate-800">
                            Select airport
                        </p>

                        <div className="mt-2 flex h-9 items-center gap-2 rounded-[6px] border border-slate-200 bg-slate-50 px-2.5 focus-within:border-[var(--primary)] focus-within:bg-white">
                            <IconSearch size={14} className="text-slate-400" />

                            <input
                                type="text"
                                autoFocus
                                value={searchValue || ''}
                                onChange={(event) => setSearchValue(event.target.value)}
                                placeholder="Search city, airport or code..."
                                className="w-full border-0 bg-transparent p-0 text-[10px] font-semibold outline-none placeholder:text-slate-400 focus:ring-0"
                            />

                            {searchValue && (
                                <button
                                    type="button"
                                    onClick={() => setSearchValue('')}
                                    className="text-slate-400"
                                >
                                    <IconX size={13} />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="max-h-[230px] overflow-y-auto pt-1">
                        {search.length < 2 ? (
                            <div className="px-3 py-6 text-center">
                                <IconSearch size={22} className="mx-auto text-slate-300" />
                                <p className="mt-2 text-[10px] font-bold text-slate-500">
                                    Search your airport
                                </p>
                                <p className="mt-1 text-[9px] text-slate-400">
                                    Enter at least 2 characters
                                </p>
                            </div>
                        ) : loading ? (
                            <div className="px-3 py-6 text-center">
                                <IconLoader2 size={22} className="mx-auto animate-spin text-[var(--primary)]" />
                                <p className="mt-2 text-[10px] font-bold text-slate-500">
                                    Searching airports...
                                </p>
                            </div>
                        ) : apiError ? (
                            <div className="px-3 py-6 text-center">
                                <IconAlertCircle size={22} className="mx-auto text-red-400" />
                                <p className="mt-2 text-[10px] font-bold text-red-500">
                                    {apiError}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSearchValue(search)}
                                    className="mt-2 text-[9px] font-bold text-[var(--primary)]"
                                >
                                    Try again
                                </button>
                            </div>
                        ) : airports.length > 0 ? (
                            airports.map((item) => (
                                <button
                                    key={`${item.code}-${item.airport}`}
                                    type="button"
                                    onClick={() => onSelect(item)}
                                    className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2.5 text-left transition hover:bg-purple-50"
                                >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-slate-100 text-[var(--primary)]">
                                        <IconMapPin size={15} />
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="truncate text-[10px] font-extrabold text-slate-800">
                                                {item.city}
                                            </span>
                                            <span className="rounded-[4px] bg-purple-50 px-1.5 py-0.5 text-[8px] font-extrabold text-[var(--primary)]">
                                                {item.code}
                                            </span>
                                        </span>

                                        <span className="mt-0.5 block truncate text-[9px] text-slate-500">
                                            {item.airport}
                                        </span>

                                        <span className="mt-0.5 block text-[8px] text-slate-400">
                                            {item.country}
                                        </span>
                                    </span>
                                </button>
                            ))
                        ) : (
                            <div className="px-3 py-6 text-center">
                                <IconMapPin size={22} className="mx-auto text-slate-300" />
                                <p className="mt-2 text-[10px] font-bold text-slate-500">
                                    No airport found
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function DateField({
    label,
    value,
    onClick,
    disabled = false,
    active = false,
    open = false,
    datePicker,
    todayString,
    minDate,
    previousMonth,
    nextMonth,
    selectDate,
}) {
    const date = value ? new Date(`${value}T00:00:00`) : null;

    return (
        <div className="relative z-10 w-full min-w-0">
            <button
                type="button"
                disabled={disabled}
                onClick={onClick}
                className={`${fieldClass} ${
                    disabled
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-50'
                        : active
                            ? activeClass
                            : inactiveClass
                }`}
            >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-white text-[var(--primary)]">
                    <IconCalendar size={16} />
                </span>

                <span className="min-w-0 flex-1">
                    <span className="block text-[8px] font-extrabold tracking-[.12em] text-slate-400">
                        {label}
                    </span>

                    <span className={`mt-0.5 block truncate text-[10px] font-extrabold ${
                        value ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                        {date && !Number.isNaN(date.getTime())
                            ? formatDate(value)
                            : 'Select date'}
                    </span>
                </span>

                <IconChevronDown
                    size={13}
                    className={`shrink-0 text-slate-400 ${
                        active ? 'rotate-180 text-[var(--primary)]' : ''
                    }`}
                />
            </button>

            {open && todayString && (
                <DatePicker
                    value={value}
                    minDate={minDate}
                    todayString={todayString}
                    datePicker={datePicker}
                    previousMonth={previousMonth}
                    nextMonth={nextMonth}
                    selectDate={selectDate}
                />
            )}
        </div>
    );
}

function DatePicker({
    value,
    minDate,
    todayString,
    datePicker,
    previousMonth,
    nextMonth,
    selectDate,
}) {
    const { month, year } = datePicker;

    if (!todayString) return null;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const minimumDate = minDate || todayString;

    const [minYear, minMonth] = minimumDate.split('-').map(Number);

    const previousDisabled =
        year < minYear ||
        (year === minYear && month <= minMonth - 1);

    const days = [];

    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        days.push(new Date(year, month, day));
    }

    return (
        <div className={`${popupClass} left-1/2 top-[55px] w-[290px] -translate-x-1/2 p-3 sm:left-0 sm:translate-x-0`}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                    <p className="text-[8px] font-extrabold uppercase tracking-wider text-slate-400">
                        Travel calendar
                    </p>
                    <p className="mt-0.5 text-[13px] font-extrabold text-slate-800">
                        {monthNames[month]} {year}
                    </p>
                </div>

                <div className="flex gap-1">
                    <button
                        type="button"
                        disabled={previousDisabled}
                        onClick={previousMonth}
                        className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
                    >
                        <IconChevronLeft size={14} />
                    </button>

                    <button
                        type="button"
                        onClick={nextMonth}
                        className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-slate-200 text-slate-500 hover:bg-slate-50"
                    >
                        <IconChevronRight size={14} />
                    </button>
                </div>
            </div>

            <div className="mt-2 grid grid-cols-7 gap-1">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                    <div
                        key={`${day}-${index}`}
                        className="py-1 text-center text-[8px] font-extrabold text-slate-400"
                    >
                        {day}
                    </div>
                ))}

                {days.map((date, index) => {
                    if (!date) {
                        return <div key={`empty-${index}`} className="h-8" />;
                    }

                    const dateString = dateToString(date);
                    const disabled = dateString < minimumDate;
                    const selected = value === dateString;
                    const isToday = todayString === dateString;

                    return (
                        <button
                            key={dateString}
                            type="button"
                            disabled={disabled}
                            onClick={() => selectDate(date)}
                            className={`relative flex h-8 items-center justify-center rounded-[5px] text-[9px] font-bold transition ${
                                disabled
                                    ? 'cursor-not-allowed text-slate-300'
                                    : selected
                                        ? 'bg-[var(--primary)] text-white'
                                        : 'text-slate-700 hover:bg-purple-50 hover:text-[var(--primary)]'
                            }`}
                        >
                            {date.getDate()}

                            {isToday && !selected && (
                                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[var(--primary)]" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function TravellerField({
    travellers,
    totalTravellers,
    cabin,
    open,
    setOpen,
    cabinOpen,
    setCabinOpen,
    setCabin,
    updateTraveller,
}) {
    return (
        <div className="relative z-20 w-full min-w-0">
            <button
                type="button"
                onClick={() => {
                    setOpen(!open);
                    setCabinOpen(false);
                }}
                className={`${fieldClass} ${open ? activeClass : inactiveClass}`}
            >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-white text-[var(--primary)]">
                    <IconUsers size={16} />
                </span>

                <span className="min-w-0 flex-1">
                    <span className="block text-[8px] font-extrabold tracking-[.12em] text-slate-400">
                        TRAVELLERS
                    </span>

                    <span className="mt-0.5 block truncate text-[10px] font-extrabold text-slate-800">
                        {totalTravellers} Traveller{totalTravellers > 1 ? 's' : ''}
                    </span>

                    <span className="block truncate text-[8px] text-slate-400">
                        {cabin}
                    </span>
                </span>

                <IconChevronDown
                    size={13}
                    className={`shrink-0 text-slate-400 ${
                        open ? 'rotate-180 text-[var(--primary)]' : ''
                    }`}
                />
            </button>

            {open && (
                <div className={`${popupClass} left-1/2 top-[55px] w-[285px] -translate-x-1/2 p-3 sm:left-auto sm:right-0 sm:translate-x-0`}>
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                        <div>
                            <p className="text-[8px] font-extrabold uppercase tracking-wider text-slate-400">
                                Passenger details
                            </p>
                            <p className="mt-0.5 text-[12px] font-extrabold text-slate-800">
                                Who&apos;s travelling?
                            </p>
                        </div>
                        <IconUsers size={18} className="text-[var(--primary)]" />
                    </div>

                    <TravellerRow
                        title="Adults"
                        subtitle="12+ years"
                        value={travellers.adults}
                        min={1}
                        onMinus={() => updateTraveller('adults', -1)}
                        onPlus={() => updateTraveller('adults', 1)}
                    />

                    <TravellerRow
                        title="Children"
                        subtitle="2–11 years"
                        value={travellers.children}
                        onMinus={() => updateTraveller('children', -1)}
                        onPlus={() => updateTraveller('children', 1)}
                    />

                    <TravellerRow
                        title="Infants"
                        subtitle="Under 2 years"
                        value={travellers.infants}
                        onMinus={() => updateTraveller('infants', -1)}
                        onPlus={() => updateTraveller('infants', 1)}
                    />

                    <div className="mt-2 border-t border-slate-100 pt-2">
                        <button
                            type="button"
                            onClick={() => setCabinOpen(!cabinOpen)}
                            className="flex w-full items-center justify-between rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2.5 text-left"
                        >
                            <span>
                                <span className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400">
                                    Cabin class
                                </span>
                                <span className="mt-0.5 block text-[10px] font-extrabold text-slate-700">
                                    {cabin}
                                </span>
                            </span>

                            <IconChevronDown
                                size={13}
                                className={`text-slate-400 ${
                                    cabinOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {cabinOpen && (
                            <div className="mt-1 max-h-[140px] overflow-y-auto rounded-[6px] border border-slate-100 bg-white p-1">
                                {cabinTypes.map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => {
                                            setCabin(item);
                                            setCabinOpen(false);
                                        }}
                                        className={`flex w-full items-center justify-between rounded-[5px] px-2.5 py-2 text-left text-[9px] font-bold ${
                                            cabin === item
                                                ? 'bg-purple-50 text-[var(--primary)]'
                                                : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {item}
                                        {cabin === item && <IconCheck size={13} />}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function TravellerRow({
    title,
    subtitle,
    value,
    min = 0,
    onMinus,
    onPlus,
}) {
    return (
        <div className="flex items-center justify-between border-b border-slate-100 py-2">
            <div>
                <p className="text-[10px] font-extrabold text-slate-700">
                    {title}
                </p>
                <p className="text-[8px] text-slate-400">
                    {subtitle}
                </p>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={value <= min}
                    onClick={onMinus}
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-slate-200 text-slate-500 hover:bg-purple-50 hover:text-[var(--primary)] disabled:opacity-30"
                >
                    <IconMinus size={12} />
                </button>

                <span className="w-4 text-center text-[10px] font-extrabold tabular-nums text-slate-800">
                    {value}
                </span>

                <button
                    type="button"
                    onClick={onPlus}
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-slate-200 text-slate-500 hover:bg-purple-50 hover:text-[var(--primary)]"
                >
                    <IconPlus size={12} />
                </button>
            </div>
        </div>
    );
}
