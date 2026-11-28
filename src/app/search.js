
'use client';

import { useEffect, useRef, useState } from 'react';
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
  IconShieldCheck,
  IconCheck,
  IconX,
  IconChevronLeft,
  IconChevronRight,
  IconArrowRight,
  IconSparkles,
  IconLoader2,
  IconAlertCircle,
  IconHistory,
  IconClock,
  IconRefresh,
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

  const [year, month, day] = value.split('-');

  return `${day} ${monthNames[Number(month) - 1]?.slice(0, 3)} ${year}`;
};

const getDateParts = (value, fallback) => {
  if (!value) return fallback;

  const [year, month] = value.split('-');

  return {
    month: Number(month) - 1,
    year: Number(year),
  };
};

const fieldBase =
  'relative flex min-h-[70px] w-full min-w-0 items-center gap-3 rounded-[8px] border px-3.5 text-left transition-all duration-200';

const fieldInactive =
  'border-[#E1E8F1] bg-[#F7F9FC] hover:border-[#B9CBE0] hover:bg-white';

const fieldActive =
  'border-[var(--primary)] bg-white shadow-[0_0_0_3px_rgba(37,99,235,0.09),0_8px_22px_rgba(15,23,42,0.05)]';

const fieldLabel =
  'block text-[9px] font-extrabold uppercase tracking-[0.15em] text-slate-500';

const popupClass =
  'absolute z-[5000] overflow-hidden rounded-[8px] border border-[#E0E7F0] bg-white shadow-[0_22px_65px_rgba(15,23,42,0.16)]';

const getAirportCode = (value) => {
  const match = value?.match(/\(([A-Z]{3})\)/);
  return match ? match[1] : '';
};

const getAirportCity = (value) => {
  return value?.replace(/\s*\([A-Z]{3}\)/, '') || '';
};

const readSession = (key, fallback) => {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const saveSession = (key, value) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Session storage error:', error);
  }
};

export default function Search() {
  const router = useRouter();

  
  const [todayString, setTodayString] = useState('');
  const [tripType, setTripType] = useState('roundtrip');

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

  const [multiCities, setMultiCities] = useState([
    { from: '', to: '', date: '' },
    { from: '', to: '', date: '' },
  ]);

  const [activeLocation, setActiveLocation] = useState(null);
  const [activeDate, setActiveDate] = useState(null);
  const [travellerOpen, setTravellerOpen] = useState(false);
  const [cabinOpen, setCabinOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState({});

  const [datePicker, setDatePicker] = useState({
    month: 0,
    year: 2000,
  });

  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [recentSearches, setRecentSearches] = useState([]);
  const [recentAirports, setRecentAirports] = useState([]);
  const [showRecent, setShowRecent] = useState(false);

  const [toast, setToast] = useState(null);
  const [restored, setRestored] = useState(false);

  const formRef = useRef(null);
  const toastTimerRef = useRef(null);

  const totalTravellers =
    travellers.adults + travellers.children + travellers.infants;

  useEffect(() => {
    const now = new Date();

    setTodayString(dateToString(now));

    setDatePicker({
      month: now.getMonth(),
      year: now.getFullYear(),
    });
  }, []);

useEffect(() => {
    const savedSearch = readSession(STORAGE_KEYS.search, null);

    const savedAirports = readSession(
        STORAGE_KEYS.recentAirports,
        []
    );

    const savedRecentSearches = readSession(
        STORAGE_KEYS.recentSearches,
        []
    );

    // Convert airport code into city name + airport code.
    const getAirportLabel = (value) => {
        if (!value) return '';

        // Already formatted: Mumbai (BOM)
        if (/\([A-Z]{3}\)/.test(value)) {
            return value;
        }

        // Only airport code: BOM
        const code = value.trim().toUpperCase();

        const airport = savedAirports.find(
            (item) => item.code?.toUpperCase() === code
        );

        return airport
            ? `${airport.city} (${airport.code.toUpperCase()})`
            : `${code} (${code})`;
    };

    if (savedSearch) {
        setTripType(savedSearch.tripType || 'roundtrip');

        setFrom(getAirportLabel(savedSearch.from));
        setTo(getAirportLabel(savedSearch.to));

        setDeparture(
            savedSearch.departure ||
            savedSearch.departureDate ||
            ''
        );

        setReturnDate(savedSearch.returnDate || '');

        setCabin(
            savedSearch.cabin ||
            savedSearch.cabinClass ||
            'Economy'
        );

        setTravellers({
            adults: Number(
                savedSearch.travellers?.adults ??
                savedSearch.adults ??
                1
            ),
            children: Number(
                savedSearch.travellers?.children ??
                savedSearch.children ??
                0
            ),
            infants: Number(
                savedSearch.travellers?.infants ??
                savedSearch.infants ??
                0
            ),
        });

        setMultiCities(
            savedSearch.multiCities?.length
                ? savedSearch.multiCities.map((city) => ({
                    from: getAirportLabel(city.from),
                    to: getAirportLabel(city.to),
                    date: city.date || '',
                }))
                : [
                    { from: '', to: '', date: '' },
                    { from: '', to: '', date: '' },
                ]
        );
    }

    setRecentSearches(savedRecentSearches);
    setRecentAirports(savedAirports);

    setRestored(true);
}, []);

  useEffect(() => {
    if (!restored) return;

    const searchState = {
      tripType,
      from,
      to,
      departure,
      returnDate,
      cabin,
      travellers,
      multiCities,
    };

    saveSession(STORAGE_KEYS.search, searchState);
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
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message, type = 'success') => {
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
    }, 3500);
  };

  const closeAll = () => {
    setActiveLocation(null);
    setActiveDate(null);
    setTravellerOpen(false);
    setCabinOpen(false);
  };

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
      latitude: item.latitude ?? null,
      longitude: item.longitude ?? null,
      type: item.type || '',
    };

    setRecentAirports((current) => {
      const updated = [
        airport,
        ...current.filter(
          (old) => old.code !== airport.code
        ),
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
    showToast('Flight segment removed.');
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

    setDatePicker((current) =>
      getDateParts(currentValue, current)
    );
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

      const minimumMonth = minMonth - 1;

      if (
        current.year < minYear ||
        (
          current.year === minYear &&
          current.month <= minimumMonth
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

    setTripType(item.tripType || 'roundtrip');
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
        : [
          { from: '', to: '', date: '' },
          { from: '', to: '', date: '' },
        ]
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

  // URL-BASED SEARCH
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
      if (multiCities.length < 2) {
        showToast('Add at least 2 flight segments.', 'error');
        return;
      }

      const invalidRoute = multiCities.some((city) => {
        return (
          !city.from ||
          !city.to ||
          !city.date ||
          !getAirportCode(city.from) ||
          !getAirportCode(city.to)
        );
      });

      if (invalidRoute) {
        showToast(
          'Please complete all multi-city flight details.',
          'error'
        );
        return;
      }

      const invalidSameAirport = multiCities.some((city) => {
        return (
          getAirportCode(city.from) ===
          getAirportCode(city.to)
        );
      });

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
        showToast(
          'Flight dates cannot be in the past.',
          'error'
        );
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

      // Save complete search parameters.
      saveSession(STORAGE_KEYS.search, searchData);

      // Save recent search.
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

      // Remove old API response so previous results are not displayed.
      sessionStorage.removeItem(STORAGE_KEYS.response);

      // Build URL parameters.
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

      console.log('Flight Search Data:', searchData);
      console.log('Flight Search URL:', params.toString());

      // Navigate to results page.
      router.push(`/flight/search?${params.toString()}`);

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
      className="relative z-[1] mx-auto mt-7 w-full max-w-[1280px] min-w-0 sm:mt-10"
    >
      {toast && (
        <div
          key={toast.id}
          className="fixed right-4 top-5 z-[99999] w-[calc(100%-32px)] max-w-[380px] animate-[slideIn_.3s_ease-out]"
        >
          <div className={`flex items-center gap-3 rounded-[8px] border bg-white p-4 shadow-[0_15px_45px_rgba(15,23,42,0.18)] ${toast.type === 'error'
            ? 'border-red-200'
            : 'border-emerald-200'
            }`}>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] ${toast.type === 'error'
              ? 'bg-red-50 text-red-500'
              : 'bg-emerald-50 text-emerald-600'
              }`}>
              {toast.type === 'error'
                ? <IconAlertCircle size={21} />
                : <IconCheck size={21} />}
            </span>

            <div className="min-w-0 flex-1">
              <p className={`text-[11px] font-extrabold ${toast.type === 'error'
                ? 'text-red-700'
                : 'text-emerald-700'
                }`}>
                {toast.type === 'error'
                  ? 'Something went wrong'
                  : 'Success'}
              </p>

              <p className="mt-1 text-[10px] font-medium leading-relaxed text-slate-600">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <IconX size={15} />
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSearch}
        className="relative overflow-visible rounded-[8px] border border-white/80 bg-white p-2 shadow-[0_25px_80px_rgba(4,20,48,0.20)] sm:p-3"
      >
        <div className="absolute inset-x-8 top-0 h-[3px] rounded-[8px] bg-gradient-to-r from-[var(--primary-dark)] via-sky-400 to-[var(--primary)]" />

        <div className="rounded-[8px] border border-[#EDF1F6] bg-white p-3 sm:p-5 lg:p-6">

          {/* HEADER */}
          <div className="mb-5 flex flex-col gap-4 border-b border-[#E9EEF5] pb-4 sm:mb-6 sm:pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-[var(--primary-dark)] to-[var(--primary)] text-white shadow-[0_7px_18px_rgba(37,99,235,0.22)]">
                <IconPlane size={23} stroke={1.8} />

                <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-emerald-500">
                  <IconCheck size={9} stroke={3} />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[17px] font-extrabold tracking-tight text-[#14243D] sm:text-[19px]">
                    Book your flight
                  </h2>

                  <span className="flex items-center gap-1 rounded-[8px] border border-[#E3EAF4] bg-[#F3F7FC] px-2 py-1 text-[8px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                    <IconSparkles size={11} />
                    Easy booking
                  </span>
                </div>

                <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-[11px]">
                  Discover destinations. Compare fares. Fly smarter.
                </p>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
              <div className="flex w-full min-w-0 gap-1 overflow-x-auto rounded-[8px] border border-[#E1E7F0] bg-[#F3F6FA] p-1 scrollbar-none sm:w-fit">
                {tripTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => handleTripTypeChange(type.id)}
                    className={`relative shrink-0 whitespace-nowrap rounded-[8px] px-4 py-2.5 text-[10px] font-extrabold transition-all duration-200 sm:px-5 ${tripType === type.id
                      ? 'bg-[var(--primary)] text-white shadow-[0_4px_12px_rgba(37,99,235,0.22)]'
                      : 'text-slate-500 hover:bg-white hover:text-slate-800'
                      }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>

              <div className="hidden shrink-0 items-center gap-2 rounded-[8px] border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-[10px] font-bold text-emerald-700 xl:flex">
                <IconShieldCheck size={16} />
                Secure booking
              </div>
            </div>
          </div>

          {/* NORMAL FLIGHT SEARCH */}
          {tripType !== 'multicity' ? (
            <div
              className={`grid w-full min-w-0 grid-cols-1 gap-2.5 ${tripType === 'roundtrip'
                ? 'lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1.35fr)_minmax(0,0.95fr)_minmax(0,0.95fr)_minmax(0,1.05fr)_minmax(130px,150px)]'
                : 'lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.15fr)_minmax(130px,150px)]'
                }`}
            >
              <LocationField
                {...locationProps(
                  'from',
                  'From',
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
                    'To',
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
                  className="absolute left-1/2 top-0 z-[300] flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[8px] border border-[#D6E2F1] bg-white text-[var(--primary)] shadow-[0_3px_12px_rgba(15,23,42,0.10)] transition-all duration-300 hover:rotate-180 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white active:scale-95 sm:left-0 sm:right-auto sm:top-1/2 sm:-translate-x-[calc(50%+3px)] sm:-translate-y-1/2"
                >
                  <IconArrowsLeftRight size={17} stroke={2.2} />
                </button>
              </div>

              <DateField
                {...dateProps(
                  'departure',
                  'Departure',
                  departure,
                  todayString
                )}
              />

              {tripType === 'roundtrip' && (
                <DateField
                  {...dateProps(
                    'return',
                    'Return',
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
            <div className="space-y-3">
              {multiCities.map((city, index) => (
                <div
                  key={index}
                  className="group rounded-[8px] border border-[#E3EAF2] bg-[#F8FAFD] p-3 transition-all duration-200 hover:border-[#C8D8EB] hover:bg-white hover:shadow-[0_5px_20px_rgba(15,23,42,0.04)] sm:p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--primary)] text-[10px] font-extrabold text-white shadow-sm">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-slate-700">
                          Flight {index + 1}
                        </p>
                        <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                          Your next journey
                        </p>
                      </div>
                    </div>

                    {multiCities.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeMultiCity(index)}
                        aria-label={`Remove flight ${index + 1}`}
                        className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#F0DADA] bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                      >
                        <IconX size={15} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1.35fr)_minmax(0,1fr)]">
                    <LocationField
                      {...locationProps(
                        `multi-${index}-from`,
                        'From',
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
                          'To',
                          city.to,
                          IconPlaneArrival,
                          'Destination city',
                          (item) => selectMultiLocation(index, 'to', item)
                        )}
                      />

                      <button
                        type="button"
                        aria-label="Swap route"
                        onClick={() => {
                          const current = multiCities[index];

                          updateMultiCity(index, 'from', current.to);
                          updateMultiCity(index, 'to', current.from);
                        }}
                        className="absolute right-3 top-1/2 z-[300] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[8px] border border-[#D6E2F1] bg-white text-[var(--primary)] shadow-sm transition hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white sm:left-0 sm:right-auto sm:-translate-x-1/2"
                      >
                        <IconArrowsLeftRight size={16} />
                      </button>
                    </div>

                    <DateField
                      {...dateProps(
                        `multi-${index}`,
                        'Departure',
                        city.date,
                        todayString
                      )}
                    />
                  </div>
                </div>
              ))}

              <div className="flex flex-col justify-between gap-3 border-t border-[#E9EEF5] pt-4 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={addMultiCity}
                  disabled={multiCities.length >= 5}
                  className="flex w-fit items-center gap-2 rounded-[8px] px-1 py-2 text-[10px] font-extrabold text-[var(--primary)] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#DCE6F3] bg-[#EAF1FA]">
                    <IconPlus size={16} />
                  </span>

                  Add another flight

                  <span className="text-[9px] font-semibold text-slate-400">
                    ({multiCities.length}/5)
                  </span>
                </button>

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <div className="w-full sm:w-[210px]">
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

          {/* SEARCH ERROR */}
          {searchError && (
            <div className="mt-4 flex items-start gap-2 rounded-[8px] border border-red-100 bg-red-50 px-3 py-3">
              <IconAlertCircle
                size={17}
                className="mt-0.5 shrink-0 text-red-500"
              />
              <p className="text-[10px] font-semibold text-red-600">
                {searchError}
              </p>
            </div>
          )}

          {/* RECENT SEARCHES */}
          {restored && (
            <div className="mt-5 border-t border-[#E9EEF5] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F0F4FA] text-[var(--primary)]">
                    <IconHistory size={17} />
                  </span>

                  <div>
                    <p className="text-[10px] font-extrabold text-slate-800">
                      Recent searches
                    </p>
                    <p className="mt-0.5 text-[9px] text-slate-400">
                      Quickly continue your previous search
                    </p>
                  </div>
                </div>

                {recentSearches.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowRecent(!showRecent)}
                    className="flex items-center gap-1.5 rounded-[8px] px-3 py-2 text-[9px] font-extrabold text-[var(--primary)] transition hover:bg-[#F0F4FA]"
                  >
                    {showRecent ? 'Hide history' : 'View history'}
                    <IconChevronDown
                      size={13}
                      className={`transition ${showRecent ? 'rotate-180' : ''}`}
                    />
                  </button>
                )}
              </div>

              {recentSearches.length > 0 && showRecent && (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {recentSearches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => restoreRecentSearch(item)}
                      className="flex min-w-0 items-center justify-between gap-3 rounded-[8px] border border-[#E5EBF3] bg-[#FAFBFD] p-3 text-left transition hover:border-[#B8CBE2] hover:bg-white"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#EAF1FA] text-[var(--primary)]">
                          <IconPlane size={17} />
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-extrabold text-slate-800">
                            {item.tripType === 'multicity'
                              ? 'Multi City Journey'
                              : `${getAirportCode(item.from)} → ${getAirportCode(item.to)}`}
                          </p>

                          <p className="mt-1 truncate text-[9px] font-medium text-slate-400">
                            {item.departure
                              ? formatDate(item.departure)
                              : 'Multiple dates'}
                            {' · '}
                            {item.travellers?.adults || 1} Adult(s)
                          </p>
                        </div>
                      </div>

                      <IconRefresh
                        size={15}
                        className="shrink-0 text-slate-400"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* RECENT AIRPORTS */}
              {recentAirports.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 flex items-center gap-2">
                    <IconClock
                      size={14}
                      className="text-slate-400"
                    />
                    <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                      Recently selected airports
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {recentAirports.map((airport) => (
                      <div
                        key={airport.code}
                        className="flex items-center gap-1 rounded-[8px] border border-[#E2EAF4] bg-[#F8FAFD] p-1"
                      >
                        <button
                          type="button"
                          onClick={() => selectRecentAirport(airport, 'from')}
                          className="flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-left transition hover:bg-white"
                          title={`Set ${airport.city} as departure`}
                        >
                          <IconMapPin
                            size={12}
                            className="text-[var(--primary)]"
                          />
                          <span className="text-[9px] font-bold text-slate-700">
                            {airport.city}
                          </span>
                          <span className="text-[9px] font-extrabold text-[var(--primary)]">
                            {airport.code}
                          </span>
                        </button>

                        <span className="h-4 w-px bg-slate-200" />

                        <button
                          type="button"
                          onClick={() => selectRecentAirport(airport, 'to')}
                          className="rounded-[6px] px-2 py-1.5 text-[8px] font-extrabold text-slate-400 transition hover:bg-white hover:text-[var(--primary)]"
                          title={`Set ${airport.city} as destination`}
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
        </div>
      </form>
    </div>
  );
}

function SearchButton({ searching = false }) {
  return (
    <button
      type="submit"
      disabled={searching}
      className="group relative flex min-h-[70px] w-full items-center justify-center gap-2 overflow-hidden rounded-[8px] bg-gradient-to-r from-[var(--primary-dark)] to-[var(--primary)] px-4 text-[11px] font-extrabold tracking-wide text-white shadow-[0_8px_22px_rgba(23,70,162,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(23,70,162,0.28)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
    >
      {searching ? (
        <>
          <IconLoader2
            size={19}
            stroke={2.3}
            className="animate-spin"
          />
          <span>Redirecting...</span>
        </>
      ) : (
        <>
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

          <IconSearch size={19} stroke={2.3} className="relative shrink-0" />

          <span className="relative whitespace-nowrap">
            Search flights
          </span>

          <IconArrowRight
            size={14}
            className="relative hidden shrink-0 transition-transform group-hover:translate-x-1 sm:block"
          />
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

        const response = await fetch(
          `/api/airports?q=${encodeURIComponent(search)}`,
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

          saveSession(
            `travel_portal_airport_search_${search.toLowerCase()}`,
            result
          );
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

  const restoreAirportLabel = (value, airports = []) => {
  if (!value) return '';

  // Already formatted: Mumbai (BOM)
  if (/\([A-Z]{3}\)/.test(value)) {
    return value;
  }

  // Stored value is only airport code: BOM
  const code = value.trim().toUpperCase();

  const airport = airports.find(
    (item) => item.code?.toUpperCase() === code
  );

  if (airport) {
    return `${airport.city} (${airport.code.toUpperCase()})`;
  }

  return `${code} (${code})`;
};
  const handleOpen = () => {
    setSearchValue('');
    setActiveLocation(type);
  };

  return (
    <div className="relative z-10 w-full min-w-0">
      <div className={`${fieldBase} ${isOpen ? fieldActive : fieldInactive}`}>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border transition-colors ${isOpen
            ? 'border-blue-200 bg-blue-50 text-[var(--primary)]'
            : 'border-[#DCE6F3] bg-white text-[var(--primary)]'
            }`}
        >
          <SafeIcon size={19} stroke={1.9} />
        </div>

        <div className="min-w-0 flex-1">
          <label className={fieldLabel}>
            {label}
          </label>

          {value ? (
            <button
              type="button"
              onClick={handleOpen}
              className="mt-1 flex w-full min-w-0 items-center gap-2 text-left"
            >
              <span className="truncate text-[13px] font-extrabold text-[#15253D]">
                {city}
              </span>

              <span className="shrink-0 rounded-[8px] border border-[#DCE7F5] bg-white px-1.5 py-0.5 text-[9px] font-extrabold text-[var(--primary)]">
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
              className="mt-1.5 block w-full min-w-0 border-0 bg-transparent p-0 text-[12px] font-bold text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
            />
          )}

          <span className="mt-1 block truncate text-[9px] font-medium text-slate-400">
            {value ? 'Airport selected' : 'City or airport'}
          </span>
        </div>

        <IconChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition ${isOpen ? 'rotate-180 text-[var(--primary)]' : ''
            }`}
        />
      </div>

      {isOpen && (
        <div className={`${popupClass} left-1/2 top-[92px] w-[calc(100vw-24px)] max-w-[390px] -translate-x-1/2 p-2 sm:left-0 sm:w-[390px] sm:max-w-[calc(100vw-48px)] sm:translate-x-0`}>
          <div className="border-b border-slate-100 px-3 pb-3 pt-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  Airport selection
                </p>

                <p className="mt-1 text-[12px] font-extrabold text-slate-900">
                  {search.length >= 2
                    ? 'Search results'
                    : 'Search airports'}
                </p>
              </div>

              <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#EAF1FA] text-[var(--primary)]">
                <IconPlane size={17} />
              </span>
            </div>

            <div className="mt-3 flex h-10 items-center gap-2 rounded-[8px] border border-[#E1E8F1] bg-[#F7F9FC] px-3 focus-within:border-[var(--primary)] focus-within:bg-white">
              <IconSearch
                size={15}
                className="shrink-0 text-slate-400"
              />

              <input
                type="text"
                autoFocus
                value={searchValue || ''}
                onChange={(event) => {
                  setSearchValue(event.target.value);
                }}
                placeholder="Search city, airport or code..."
                className="w-full border-0 bg-transparent p-0 text-[10px] font-semibold text-slate-700 outline-none placeholder:text-slate-400 focus:ring-0"
              />

              {searchValue && (
                <button
                  type="button"
                  onClick={() => setSearchValue('')}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <IconX size={14} />
                </button>
              )}
            </div>
          </div>

          <div
            className="max-h-[260px] overflow-y-auto pt-1"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#370656 transparent',
            }}
          >
            {search.length < 2 ? (
              <div className="px-4 py-8 text-center">
                <IconSearch
                  size={24}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-[11px] font-extrabold text-slate-500">
                  Search your airport
                </p>

                <p className="mt-1 text-[9px] text-slate-400">
                  Enter at least 2 characters
                </p>
              </div>
            ) : loading ? (
              <div className="px-4 py-8 text-center">
                <IconLoader2
                  size={25}
                  className="mx-auto animate-spin text-[var(--primary)]"
                />

                <p className="mt-2 text-[10px] font-bold text-slate-500">
                  Searching airports...
                </p>
              </div>
            ) : apiError ? (
              <div className="px-4 py-8 text-center">
                <IconAlertCircle
                  size={25}
                  className="mx-auto text-red-400"
                />

                <p className="mt-2 text-[11px] font-extrabold text-red-500">
                  Airport search failed
                </p>

                <p className="mt-1 text-[9px] text-slate-400">
                  {apiError}
                </p>

                <button
                  type="button"
                  onClick={() => setSearchValue(search)}
                  className="mt-3 rounded-[8px] bg-[#EAF1FA] px-3 py-2 text-[9px] font-extrabold text-[var(--primary)] hover:bg-blue-100"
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
                  className="flex w-full min-w-0 items-center gap-3 rounded-[8px] px-3 py-3 text-left transition hover:bg-[#F1F6FD]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#E2EAF4] bg-[#F1F5FA] text-[var(--primary)]">
                    <IconMapPin size={18} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-extrabold text-slate-800">
                        {item.city}
                      </span>

                      <span className="shrink-0 rounded-[8px] border border-[#DCE7F5] bg-[#EAF1FA] px-2 py-1 text-[9px] font-extrabold text-[var(--primary)]">
                        {item.code}
                      </span>
                    </span>

                    <span className="mt-1 block truncate text-[9px] font-medium text-slate-500">
                      {item.airport}
                    </span>

                    <span className="mt-0.5 block text-[9px] font-semibold text-slate-400">
                      {item.country}
                    </span>
                  </span>
                </button>
              ))
            ) : (
              <div className="px-4 py-7 text-center">
                <IconMapPin
                  size={24}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-[11px] font-extrabold text-slate-500">
                  No airport found
                </p>

                <p className="mt-1 text-[9px] text-slate-400">
                  Try another city or airport code
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-3 py-2">
            <p className="text-[8px] font-medium text-slate-400">
              Airport information powered by FreeAirportDB
            </p>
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
        className={`${fieldBase} ${disabled
          ? 'cursor-not-allowed border-[#E5EAF0] bg-[#F1F3F6] opacity-55'
          : active
            ? fieldActive
            : fieldInactive
          }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border ${active
            ? 'border-blue-200 bg-blue-50 text-[var(--primary)]'
            : 'border-[#DCE6F3] bg-white text-[var(--primary)]'
            }`}
        >
          <IconCalendar size={19} stroke={1.9} />
        </div>

        <div className="min-w-0 flex-1">
          <span className={fieldLabel}>{label}</span>

          {value ? (
            <>
              <span className="mt-1 block truncate text-[13px] font-extrabold text-[#15253D]">
                {date && !Number.isNaN(date.getTime())
                  ? date.toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                  : formatDate(value)}
              </span>

              <span className="mt-0.5 block text-[9px] font-medium text-slate-400">
                {date && !Number.isNaN(date.getTime())
                  ? date.toLocaleDateString('en-IN', {
                    weekday: 'long',
                  })
                  : 'Travel date'}
              </span>
            </>
          ) : (
            <>
              <span className="mt-1 block truncate text-[12px] font-bold text-slate-400">
                Select date
              </span>

              <span className="mt-0.5 block text-[9px] font-medium text-slate-400">
                Choose travel date
              </span>
            </>
          )}
        </div>

        <IconChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition ${active ? 'rotate-180 text-[var(--primary)]' : ''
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
    <div className={`${popupClass} left-1/2 top-[calc(100%+8px)] w-[calc(100vw-24px)] max-w-[320px] -translate-x-1/2 p-3 sm:left-0 sm:w-[320px] sm:max-w-[calc(100vw-48px)] sm:translate-x-0`}>
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
            Travel calendar
          </p>

          <p className="mt-1 text-[15px] font-extrabold text-slate-900">
            {monthNames[month]} {year}
          </p>
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={previousDisabled}
            onClick={previousMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <IconChevronLeft size={15} />
          </button>

          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[var(--primary)]"
          >
            <IconChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <div
            key={`${day}-${index}`}
            className="py-1.5 text-center text-[9px] font-extrabold uppercase text-slate-400"
          >
            {day}
          </div>
        ))}

        {days.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="h-9" />;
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
              className={`relative flex h-9 items-center justify-center rounded-[8px] text-[10px] font-extrabold transition ${disabled
                ? 'cursor-not-allowed text-slate-300'
                : selected
                  ? 'bg-[var(--primary)] text-white shadow-[0_3px_9px_rgba(37,99,235,0.25)]'
                  : 'text-slate-700 hover:bg-[#EAF1FA] hover:text-[var(--primary)]'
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

      <div className="mt-3 flex items-center gap-2 rounded-[8px] border border-blue-100 bg-[#F1F6FD] px-3 py-2.5">
        <IconCalendar
          size={14}
          className="shrink-0 text-[var(--primary)]"
        />

        <span className="text-[9px] font-bold text-slate-600">
          Select your preferred travel date
        </span>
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
        className={`${fieldBase} ${open ? fieldActive : fieldInactive}`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border ${open
            ? 'border-blue-200 bg-blue-50 text-[var(--primary)]'
            : 'border-[#DCE6F3] bg-white text-[var(--primary)]'
            }`}
        >
          <IconUsers size={19} stroke={1.9} />
        </div>

        <div className="min-w-0 flex-1">
          <span className={fieldLabel}>Travellers</span>

          <span className="mt-1 block truncate text-[13px] font-extrabold text-[#15253D]">
            {totalTravellers} Traveller{totalTravellers > 1 ? 's' : ''}
          </span>

          <span className="mt-0.5 block truncate text-[9px] font-semibold text-slate-500">
            {cabin}
          </span>
        </div>

        <IconChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition ${open ? 'rotate-180 text-[var(--primary)]' : ''
            }`}
        />
      </button>

      {open && (
        <div className={`${popupClass} left-1/2 top-[92px] w-[calc(100vw-24px)] max-w-[310px] -translate-x-1/2 p-3 sm:left-auto sm:right-0 sm:w-[310px] sm:max-w-[calc(100vw-48px)] sm:translate-x-0`}>
          <div className="border-b border-slate-100 px-1 pb-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  Passenger details
                </p>

                <p className="mt-1 text-[13px] font-extrabold text-slate-900">
                  Who&apos;s travelling?
                </p>
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#EAF1FA] text-[var(--primary)]">
                <IconUsers size={18} />
              </span>
            </div>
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

          <div className="mt-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setCabinOpen(!cabinOpen)}
              className="flex w-full items-center justify-between rounded-[8px] border border-[#E1E8F0] bg-[#F5F8FC] px-3 py-3 text-left transition hover:border-blue-200 hover:bg-[#F1F6FD]"
            >
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-slate-400">
                  Cabin class
                </p>

                <p className="mt-1 text-[11px] font-extrabold text-slate-800">
                  {cabin}
                </p>
              </div>

              <IconChevronDown
                size={14}
                className={`text-slate-400 transition ${cabinOpen ? 'rotate-180 text-[var(--primary)]' : ''
                  }`}
              />
            </button>

            {cabinOpen && (
              <div className="mt-2 max-h-[160px] space-y-1 overflow-y-auto rounded-[8px] border border-slate-100 bg-white p-1">
                {cabinTypes.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setCabin(item);
                      setCabinOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-[8px] px-3 py-2.5 text-left text-[10px] font-bold transition ${cabin === item
                      ? 'bg-blue-50 text-[var(--primary)]'
                      : 'text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    {item}

                    {cabin === item && (
                      <IconCheck size={14} />
                    )}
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
    <div className="flex min-w-0 items-center justify-between border-b border-slate-100 px-1 py-3">
      <div>
        <p className="text-[11px] font-extrabold text-slate-800">
          {title}
        </p>

        <p className="mt-0.5 text-[9px] font-medium text-slate-500">
          {subtitle}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          disabled={value <= min}
          onClick={onMinus}
          aria-label={`Decrease ${title}`}
          className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <IconMinus size={13} />
        </button>

        <span className="w-5 text-center text-[11px] font-extrabold tabular-nums text-slate-800">
          {value}
        </span>

        <button
          type="button"
          onClick={onPlus}
          aria-label={`Increase ${title}`}
          className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[var(--primary)]"
        >
          <IconPlus size={13} />
        </button>
      </div>
    </div>
  );
}
