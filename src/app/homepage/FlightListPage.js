'use client';

import { useMemo, useState } from 'react';
import Search from '../search';
import {
  IconPlaneTilt,
  IconPlaneDeparture,
  IconPlaneArrival,
  IconArrowRight,
  IconWorld,
  IconFilter,
  IconAdjustmentsHorizontal,
  IconClock,
  IconLuggage,
  IconWifi,
  IconShieldCheck,
  IconChevronDown,
  IconStarFilled,
  IconHeart,
  IconX,
  IconCheck,
  IconSparkles,
  IconSun,
  IconMoon,
  IconSunset,
  IconRefresh,
  IconTicket,
  IconInfoCircle,
  IconWallet,
  IconCalendar,
  IconBriefcase2,
} from '@tabler/icons-react';

const flights = [
  { id: 1, airline: 'Emirates', code: 'EK', number: 'EK 513', from: 'DEL', fromCity: 'New Delhi', to: 'DXB', toCity: 'Dubai', departure: '04:10', arrival: '06:20', duration: '3h 40m', minutes: 220, stops: 0, stopLabel: 'Non-stop', price: 1240, original: 1490, baggage: '30 kg', cabin: '7 kg', refundable: true, meal: true, wifi: true, seats: 8, rating: 4.9, tag: 'Premium choice', period: 'early' },
  { id: 2, airline: 'IndiGo', code: '6E', number: '6E 1463', from: 'DEL', fromCity: 'New Delhi', to: 'DXB', toCity: 'Dubai', departure: '08:45', arrival: '11:00', duration: '3h 45m', minutes: 225, stops: 0, stopLabel: 'Non-stop', price: 845, original: 1020, baggage: '20 kg', cabin: '7 kg', refundable: false, meal: false, wifi: false, seats: 5, rating: 4.5, tag: 'Lowest fare', period: 'morning' },
  { id: 3, airline: 'Air India', code: 'AI', number: 'AI 995', from: 'DEL', fromCity: 'New Delhi', to: 'DXB', toCity: 'Dubai', departure: '13:20', arrival: '15:35', duration: '3h 45m', minutes: 225, stops: 0, stopLabel: 'Non-stop', price: 980, original: 1150, baggage: '25 kg', cabin: '7 kg', refundable: true, meal: true, wifi: false, seats: 12, rating: 4.6, tag: 'Great value', period: 'afternoon' },
  { id: 4, airline: 'Qatar Airways', code: 'QR', number: 'QR 579', from: 'DEL', fromCity: 'New Delhi', to: 'DXB', toCity: 'Dubai', departure: '18:30', arrival: '23:10', duration: '6h 10m', minutes: 370, stops: 1, stopLabel: '1 stop · Doha', price: 1080, original: 1290, baggage: '30 kg', cabin: '7 kg', refundable: true, meal: true, wifi: true, seats: 9, rating: 4.8, tag: 'Premium comfort', period: 'evening' },
  { id: 5, airline: 'Etihad Airways', code: 'EY', number: 'EY 219', from: 'DEL', fromCity: 'New Delhi', to: 'DXB', toCity: 'Dubai', departure: '21:15', arrival: '23:35', duration: '3h 50m', minutes: 230, stops: 0, stopLabel: 'Non-stop', price: 1160, original: 1390, baggage: '30 kg', cabin: '7 kg', refundable: true, meal: true, wifi: true, seats: 6, rating: 4.7, tag: 'Popular choice', period: 'evening' },
  { id: 6, airline: 'Air India Express', code: 'IX', number: 'IX 191', from: 'DEL', fromCity: 'New Delhi', to: 'DXB', toCity: 'Dubai', departure: '10:25', arrival: '12:40', duration: '3h 45m', minutes: 225, stops: 0, stopLabel: 'Non-stop', price: 910, original: 1080, baggage: '20 kg', cabin: '7 kg', refundable: false, meal: true, wifi: false, seats: 4, rating: 4.4, tag: 'Smart savings', period: 'morning' },
];

const airlines = [...new Set(flights.map((f) => f.airline))];

const periods = [
  { value: 'early', label: 'Early morning', time: '00–06', Icon: IconMoon },
  { value: 'morning', label: 'Morning', time: '06–12', Icon: IconSun },
  { value: 'afternoon', label: 'Afternoon', time: '12–18', Icon: IconSunset },
  { value: 'evening', label: 'Evening', time: '18–24', Icon: IconMoon },
];

const initialFilters = {
  stops: 'all',
  departure: [],
  airlines: [],
  refundable: false,
  baggage: false,
  meal: false,
};

const money = (value) => Number(value).toLocaleString('en-US');

function SectionTitle({ icon: Icon, title, clear }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
        <Icon size={16} className="text-[#7518b8]" />
        {title}
      </h3>
      {clear && (
        <button type="button" onClick={clear} className="text-[10px] font-bold text-[#7518b8] hover:underline">
          Clear
        </button>
      )}
    </div>
  );
}

function CheckOption({ checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-2 text-xs text-slate-600 transition hover:text-[#7518b8]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 accent-[#7518b8]"
      />
      {children}
    </label>
  );
}

function Filters({ filters, setFilters, maxPrice, setMaxPrice, reset }) {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const toggle = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value],
    }));
  };

  return (
    <div className="space-y-5">
      <div>
        <SectionTitle icon={IconPlaneTilt} title="Stops" clear={() => update('stops', 'all')} />
        {[
          ['all', 'Any stops'],
          ['0', 'Non-stop only'],
          ['1', '1 stop'],
          ['2', '2+ stops'],
        ].map(([value, label]) => (
          <label key={value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-2 text-xs text-slate-600 hover:bg-purple-50">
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

      <div className="border-t border-slate-100 pt-4">
        <SectionTitle icon={IconClock} title="Departure time" clear={() => update('departure', [])} />
        <div className="grid grid-cols-2 gap-2">
          {periods.map(({ value, label, time, Icon }) => {
            const active = filters.departure.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => toggle('departure', value)}
                className={`rounded-[8px] border p-2.5 text-left transition ${
                  active ? 'border-[#7518b8] bg-purple-50 text-[#7518b8] ring-1 ring-purple-100' : 'border-slate-200 text-slate-500 hover:border-purple-200'
                }`}
              >
                <Icon size={17} />
                <p className="mt-2 text-[10px] font-extrabold">{label}</p>
                <p className="mt-0.5 text-[9px] opacity-60">{time}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <SectionTitle icon={IconWallet} title="Maximum price" clear={() => setMaxPrice(1500)} />
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[10px] text-slate-400">AED 500</span>
          <span className="rounded-lg bg-purple-50 px-2.5 py-1.5 text-xs font-extrabold text-[#7518b8]">
            AED {money(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min="500"
          max="1500"
          step="25"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full cursor-pointer accent-[#7518b8]"
          aria-label="Maximum ticket price"
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
          <span>Budget</span><span>Premium</span>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <SectionTitle icon={IconWorld} title="Airlines" clear={() => update('airlines', [])} />
        {airlines.map((airline) => (
          <CheckOption key={airline} checked={filters.airlines.includes(airline)} onChange={() => toggle('airlines', airline)}>
            {airline}
          </CheckOption>
        ))}
      </div>

      <div className="border-t border-slate-100 pt-4">
        <SectionTitle icon={IconShieldCheck} title="Fare options" />
        <CheckOption checked={filters.refundable} onChange={(v) => update('refundable', v)}>Refundable tickets</CheckOption>
        <CheckOption checked={filters.baggage} onChange={(v) => update('baggage', v)}>Checked baggage included</CheckOption>
        <CheckOption checked={filters.meal} onChange={(v) => update('meal', v)}>Meals included</CheckOption>
      </div>

      <button type="button" onClick={reset} className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-purple-200 text-xs font-extrabold text-[#7518b8] transition hover:bg-purple-50">
        <IconRefresh size={15} /> Reset all filters
      </button>
    </div>
  );
}

function Feature({ icon: Icon, label, value, positive = false }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${positive ? 'bg-emerald-50 text-emerald-600' : 'bg-white text-[#7518b8]'}`}>
        <Icon size={15} stroke={1.8} />
      </span>
      <div className="min-w-0">
        <p className="text-[9px] text-slate-400">{label}</p>
        <p className={`mt-0.5 truncate text-[10px] font-bold ${positive ? 'text-emerald-700' : 'text-slate-700'}`}>{value}</p>
      </div>
    </div>
  );
}

function FlightCard({ flight, favorite, selected, expanded, onFavorite, onSelect, onExpand }) {
  const saving = flight.original - flight.price;
  const discount = Math.round((saving / flight.original) * 100);

  return (
    <article className={`overflow-hidden rounded-[8px] border bg-white transition duration-300 ${
      selected
        ? 'border-[#7518b8] ring-1 ring-[#7518b8]/20 shadow-[0_8px_30px_rgba(92,5,158,0.09)]'
        : 'border-slate-200/80 shadow-[0_3px_16px_rgba(30,15,50,0.025)] hover:border-purple-200 hover:shadow-[0_10px_28px_rgba(92,5,158,0.07)]'
    }`}>
      <div className="flex items-center gap-2 border-b border-purple-100 bg-gradient-to-r from-[#f8f0ff] via-white to-white px-4 py-2">
        <IconSparkles size={14} className="text-[#7518b8]" />
        <span className="text-[10px] font-extrabold text-[#7518b8]">{flight.tag}</span>
        <span className="ml-auto text-[10px] text-slate-400">{flight.seats} seats left</span>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1fr)_185px] xl:grid-cols-[minmax(0,1fr)_205px]">
        <div className="min-w-0 p-3.5 sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-purple-100 bg-gradient-to-br from-purple-50 to-[#f0e2ff] text-xs font-black text-[#7518b8]">
              {flight.code}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-xs font-extrabold text-slate-900 sm:text-sm">{flight.airline}</h3>
              <p className="mt-1 text-[10px] text-slate-400">{flight.number} · Economy</p>
              <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-amber-500">
                <IconStarFilled size={10} /> {flight.rating}
                <span className="font-normal text-slate-400">airline rating</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onFavorite(flight.id)}
              aria-label={favorite ? 'Remove saved flight' : 'Save flight'}
              aria-pressed={favorite}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                favorite ? 'border-rose-100 bg-rose-50 text-rose-500' : 'border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-500'
              }`}
            >
              <IconHeart size={16} fill={favorite ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="my-4 h-px bg-slate-100" />

          <div className="grid grid-cols-[minmax(0,1fr)_minmax(76px,.8fr)_minmax(0,1fr)] items-center gap-2 sm:gap-4">
            <div className="min-w-0">
              <p className="text-[9px] font-bold tracking-wider text-slate-400">DEPARTURE</p>
              <p className="mt-1.5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">{flight.departure}</p>
              <p className="mt-1.5 flex items-center gap-1 text-xs font-extrabold text-[#5c059e]">
                <IconPlaneDeparture size={13} /> {flight.from}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-slate-400">{flight.fromCity}</p>
            </div>

            <div className="min-w-0 text-center">
              <p className="text-[10px] font-bold text-slate-500">{flight.duration}</p>
              <div className="my-2.5 flex items-center">
                <span className="h-1.5 w-1.5 rounded-full border border-purple-300" />
                <span className="relative mx-1 h-px flex-1 bg-purple-200">
                  <IconPlaneTilt size={15} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 bg-white text-[#7518b8]" />
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#7518b8]" />
              </div>
              <span className={`inline-block rounded-full px-2 py-1 text-[9px] font-extrabold ${flight.stops === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {flight.stopLabel}
              </span>
            </div>

            <div className="min-w-0 text-right">
              <p className="text-[9px] font-bold tracking-wider text-slate-400">ARRIVAL</p>
              <p className="mt-1.5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">{flight.arrival}</p>
              <p className="mt-1.5 flex items-center justify-end gap-1 text-xs font-extrabold text-[#5c059e]">
                {flight.to} <IconPlaneArrival size={13} />
              </p>
              <p className="mt-0.5 truncate text-[10px] text-slate-400">{flight.toCity}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 rounded-[8px] bg-[#faf8fd] p-3 sm:grid-cols-4 sm:gap-2">
            <Feature icon={IconLuggage} label="Check-in" value={flight.baggage} />
            <Feature icon={IconBriefcase2} label="Cabin bag" value={flight.cabin} />
            <Feature icon={IconTicket} label="Meal" value={flight.meal ? 'Included' : 'Not included'} positive={flight.meal} />
            <Feature icon={IconRefresh} label="Cancellation" value={flight.refundable ? 'Refundable' : 'Saver fare'} positive={flight.refundable} />
          </div>

          <button
            type="button"
            onClick={() => onExpand(flight.id)}
            aria-expanded={expanded}
            className="mt-3 inline-flex items-center gap-1 text-[10px] font-extrabold text-[#7518b8] hover:text-[#440b6f]"
          >
            {expanded ? 'Hide flight details' : 'View flight details'}
            <IconChevronDown size={13} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <div className="flex flex-col border-t border-dashed border-purple-200 bg-gradient-to-br from-[#fcf9ff] to-[#f5ecff] p-3.5 sm:p-4 md:border-l md:border-t-0">
          <div className="flex items-start justify-between gap-3 md:block">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[.14em] text-slate-400">Total fare</p>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="text-[10px] font-bold text-[#7518b8]">AED</span>
                <span className="text-2xl font-black tracking-tight text-slate-900">{money(flight.price)}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-[10px] text-slate-400 line-through">{money(flight.original)}</span>
                <span className="rounded-md bg-emerald-50 px-1.5 py-1 text-[9px] font-extrabold text-emerald-700">{discount}% off</span>
              </div>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple-100 bg-white text-[#7518b8] md:mt-3">
              <IconWallet size={16} />
            </span>
          </div>

          <p className="mt-2 text-[9px] leading-4 text-slate-500">Per adult · Illustrative fare</p>
          <div className="my-3 hidden border-t border-dashed border-purple-200 md:block" />

          <div className="mb-3 flex items-center gap-2 rounded-lg border border-emerald-100 bg-white/80 p-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <IconCheck size={13} />
            </span>
            <div>
              <p className="text-[10px] font-extrabold text-slate-800">Save AED {money(saving)}</p>
              <p className="mt-0.5 text-[9px] text-slate-500">Compared with listed fare</p>
            </div>
          </div>

          <div className="mt-auto space-y-2">
            <button
              type="button"
              onClick={() => onSelect(flight)}
              className={`flex h-10 w-full items-center justify-center gap-2 rounded-[8px] px-3 text-xs font-extrabold text-white transition hover:-translate-y-0.5 ${
                selected ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-gradient-to-r from-[#5c059e] to-[#8128c7] shadow-[0_4px_12px_rgba(92,5,158,.16)] hover:shadow-lg'
              }`}
            >
              {selected ? <><IconCheck size={15} /> Selected</> : <>Select flight <IconArrowRight size={14} /></>}
            </button>
            <p className="flex items-center justify-center gap-1 text-[9px] text-slate-400">
              <IconShieldCheck size={11} className="text-emerald-600" /> Secure booking experience
            </p>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-purple-100 bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-purple-50 text-[#7518b8]">
              <IconInfoCircle size={17} />
            </span>
            <div>
              <h4 className="text-xs font-extrabold text-slate-900">Journey details</h4>
              <p className="mt-0.5 text-[10px] text-slate-400">Your flight at a glance</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-[8px] border border-slate-100 p-3">
              <IconPlaneDeparture size={16} className="text-[#7518b8]" />
              <p className="mt-2 text-[11px] font-extrabold text-slate-800">Departure</p>
              <p className="mt-1 text-xs font-bold text-slate-700">{flight.departure} · {flight.from}</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">{flight.fromCity} · Indira Gandhi International Airport</p>
            </div>
            <div className="rounded-[8px] border border-slate-100 p-3">
              <IconPlaneArrival size={16} className="text-[#7518b8]" />
              <p className="mt-2 text-[11px] font-extrabold text-slate-800">Arrival</p>
              <p className="mt-1 text-xs font-bold text-slate-700">{flight.arrival} · {flight.to}</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">{flight.toCity} · Dubai International Airport</p>
            </div>
            <div className="rounded-[8px] border border-slate-100 p-3">
              <IconClock size={16} className="text-[#7518b8]" />
              <p className="mt-2 text-[11px] font-extrabold text-slate-800">Journey duration</p>
              <p className="mt-1 text-xs font-bold text-slate-700">{flight.duration}</p>
              <p className="mt-1 text-[10px] text-slate-500">{flight.stopLabel}</p>
            </div>
            <div className="rounded-[8px] border border-slate-100 p-3">
              <IconShieldCheck size={16} className="text-[#7518b8]" />
              <p className="mt-2 text-[11px] font-extrabold text-slate-800">Fare conditions</p>
              <p className="mt-1 text-[10px] leading-5 text-slate-500">
                {flight.refundable ? 'Listed as refundable. Verify the applicable airline refund conditions.' : 'Saver fare. Check change and cancellation charges before booking.'}
              </p>
            </div>
            <div className="rounded-[8px] border border-slate-100 p-3">
              <IconWifi size={16} className="text-[#7518b8]" />
              <p className="mt-2 text-[11px] font-extrabold text-slate-800">Onboard Wi-Fi</p>
              <p className="mt-1 text-[10px] text-slate-500">{flight.wifi ? 'Listed as available' : 'Not included in this listing'}</p>
            </div>
            <div className="rounded-[8px] border border-slate-100 p-3">
              <IconStarFilled size={15} className="text-amber-400" />
              <p className="mt-2 text-[11px] font-extrabold text-slate-800">Airline rating</p>
              <p className="mt-1 text-xs font-bold text-slate-700">{flight.rating}/5</p>
              <p className="mt-1 text-[10px] text-slate-500">Illustrative rating</p>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export default function FlightListPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [maxPrice, setMaxPrice] = useState(1500);
  const [sortBy, setSortBy] = useState('recommended');
  const [favorites, setFavorites] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [expanded, setExpanded] = useState([]);
  const [mobileFilters, setMobileFilters] = useState(false);

  const resetFilters = () => {
    setFilters({
      stops: 'all',
      departure: [],
      airlines: [],
      refundable: false,
      baggage: false,
      meal: false,
    });
    setMaxPrice(1500);
  };

  const filteredFlights = useMemo(() => {
    const results = flights.filter((flight) => {
      if (filters.stops === '0' && flight.stops !== 0) return false;
      if (filters.stops === '1' && flight.stops !== 1) return false;
      if (filters.stops === '2' && flight.stops < 2) return false;
      if (filters.airlines.length && !filters.airlines.includes(flight.airline)) return false;
      if (filters.departure.length && !filters.departure.includes(flight.period)) return false;
      if (filters.refundable && !flight.refundable) return false;
      if (filters.baggage && !flight.baggage) return false;
      if (filters.meal && !flight.meal) return false;
      if (flight.price > maxPrice) return false;
      return true;
    });

    return results.sort((a, b) => {
      if (sortBy === 'cheapest') return a.price - b.price;
      if (sortBy === 'fastest') return a.minutes - b.minutes;
      if (sortBy === 'departure') return a.departure.localeCompare(b.departure);
      return b.rating - a.rating || a.price - b.price;
    });
  }, [filters, maxPrice, sortBy]);

  const activeFilterCount =
    Number(filters.stops !== 'all') +
    filters.departure.length +
    filters.airlines.length +
    Number(filters.refundable) +
    Number(filters.baggage) +
    Number(filters.meal) +
    Number(maxPrice !== 1500);

  const toggleFavorite = (id) => {
    setFavorites((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  };

  const toggleDetails = (id) => {
    setExpanded((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  };

  return (
    <main className="min-h-screen bg-[#faf8fd] text-slate-800">
      <section className="relative isolate overflow-hidden bg-[#170626] pb-16 pt-8 sm:pb-20 sm:pt-11 lg:pb-24">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 -top-36 h-[350px] w-[350px] rounded-full bg-[#7518b8]/30 blur-[100px]" />
          <div className="absolute -bottom-32 left-[15%] h-[280px] w-[450px] rounded-full bg-[#a855f7]/15 blur-[100px]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(168,85,247,.12),transparent_34%)]" />
        </div>

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col justify-between gap-5 sm:mb-8 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-purple-200 sm:text-xs">
                <IconSparkles size={14} /> Your journey starts here
              </div>
              <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-[46px]">
                Find your perfect
                <span className="block bg-gradient-to-r from-[#d8b4fe] via-white to-[#c4b5fd] bg-clip-text text-transparent">flight.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/60 sm:text-base">
                Compare fares, explore airlines and discover the right flight for your next adventure.
              </p>
            </div>

            <div className="hidden items-center gap-3 rounded-[8px] border border-white/10 bg-white/[.06] p-3.5 sm:flex">
              <div className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-white/10 text-purple-200">
                <IconShieldCheck size={23} />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white">Travel smarter</p>
                <p className="mt-1 text-[11px] text-white/50">Compare before you book</p>
              </div>
            </div>
          </div>

          <Search />

          {/* <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] font-semibold text-white/55 sm:text-xs">
            <span className="flex items-center gap-1.5"><IconShieldCheck size={15} className="text-emerald-400" /> Secure search experience</span>
            <span className="flex items-center gap-1.5"><IconTicket size={15} className="text-purple-300" /> Compare flight options</span>
            <span className="flex items-center gap-1.5"><IconWorld size={15} className="text-purple-300" /> Destinations worldwide</span>
          </div> */}
        </div>
      </section>

      <section className="relative mx-auto -mt-8 max-w-[1440px] px-4 pb-16 sm:-mt-10 sm:px-6 lg:-mt-11 lg:px-8">
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { Icon: IconPlaneDeparture, title: 'YOUR ROUTE', value: 'New Delhi (DEL)', detail: 'Destination · Dubai (DXB)' },
            { Icon: IconCalendar, title: 'TRAVEL DATE', value: '28 Oct 2026', detail: 'Wednesday · One-way preview' },
            { Icon: IconTicket, title: 'AVAILABLE FARES', value: `${filteredFlights.length} flights`, detail: 'Illustrative flight listings' },
          ].map(({ Icon, title, value, detail }) => (
            <div key={title} className="flex min-w-0 items-center gap-3 rounded-[8px] border border-slate-200/80 bg-white p-3.5 shadow-[0_4px_20px_rgba(35,15,50,.025)] sm:p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#f4eaff] text-[#7518b8]">
                <Icon size={20} stroke={1.8} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold tracking-wider text-slate-400">{title}</p>
                <p className="mt-1 truncate text-sm font-extrabold text-slate-900">{value}</p>
                <p className="mt-1 truncate text-[10px] text-slate-500">{detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-col gap-4 rounded-[8px] border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black tracking-tight text-slate-900 sm:text-xl">Available flights</h2>
              <span className="rounded-full bg-[#f2e8ff] px-2.5 py-1 text-[10px] font-extrabold text-[#5c059e]">{filteredFlights.length} results</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">Compare departure times, journey duration and fares.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setMobileFilters(true)} className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-slate-200 px-3 text-xs font-extrabold text-slate-700 hover:border-purple-200 hover:bg-purple-50 lg:hidden">
              <IconFilter size={16} /> Filters
              {activeFilterCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#5c059e] px-1 text-[10px] text-white">{activeFilterCount}</span>}
            </button>

            <label className="flex h-10 items-center gap-2 rounded-[8px] border border-slate-200 bg-white px-3">
              <span className="whitespace-nowrap text-[11px] font-semibold text-slate-500">Sort by</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="max-w-[150px] bg-transparent text-xs font-extrabold text-slate-800 outline-none">
                <option value="recommended">Recommended</option>
                <option value="cheapest">Lowest price</option>
                <option value="fastest">Shortest duration</option>
                <option value="departure">Departure time</option>
              </select>
              
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="sticky top-5 hidden rounded-[8px] border border-slate-200/80 bg-white p-4 shadow-sm lg:block xl:p-5">
            <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-purple-50 text-[#7518b8]">
                <IconAdjustmentsHorizontal size={19} />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Filters</h2>
                <p className="mt-0.5 text-[10px] text-slate-400">Refine your search</p>
              </div>
            </div>
            <Filters filters={filters} setFilters={setFilters} maxPrice={maxPrice} setMaxPrice={setMaxPrice} reset={resetFilters} />
          </aside>

          <div className="min-w-0 space-y-4">
            {filteredFlights.length ? filteredFlights.map((flight) => (
              <FlightCard
                key={flight.id}
                flight={flight}
                favorite={favorites.includes(flight.id)}
                selected={selectedFlight?.id === flight.id}
                expanded={expanded.includes(flight.id)}
                onFavorite={toggleFavorite}
                onSelect={setSelectedFlight}
                onExpand={toggleDetails}
              />
            )) : (
              <div className="rounded-[8px] border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[8px] bg-[#f3e8ff] text-[#7518b8]"><IconPlaneTilt size={27} /></div>
                <h3 className="mt-4 text-lg font-black text-slate-900">No matching flights found</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Try increasing your maximum fare or changing your airline, departure time or stop filters.</p>
                <button type="button" onClick={resetFilters} className="mt-5 inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#5c059e] px-5 text-xs font-extrabold text-white hover:bg-[#440b6f]">
                  <IconRefresh size={15} /> Clear all filters
                </button>
              </div>
            )}

            <div className="rounded-[8px] border border-[#e9ddf6] bg-gradient-to-r from-white to-[#faf5ff] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#f0e3ff] text-[#7518b8]"><IconInfoCircle size={20} /></div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Before you book</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">Verify the final fare, baggage allowance, transit requirements, passenger details and cancellation policy with your flight provider. These listings use sample data.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {mobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close filters" onClick={() => setMobileFilters(false)} className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]" />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <IconAdjustmentsHorizontal size={19} className="text-[#7518b8]" />
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Filters</h3>
                  <p className="mt-0.5 text-[10px] text-slate-400">Find the right flight</p>
                </div>
              </div>
              <button type="button" onClick={() => setMobileFilters(false)} aria-label="Close filters" className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-100 text-slate-600 hover:bg-slate-200"><IconX size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <Filters filters={filters} setFilters={setFilters} maxPrice={maxPrice} setMaxPrice={setMaxPrice} reset={resetFilters} />
            </div>
            <div className="border-t border-slate-100 p-4">
              <button type="button" onClick={() => setMobileFilters(false)} className="h-11 w-full rounded-[8px] bg-[#7518b8] text-sm font-extrabold text-white hover:bg-[#57088e]">
                Show {filteredFlights.length} flights
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedFlight && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-xl items-center gap-3 rounded-[8px] border border-purple-100 bg-white p-3.5 shadow-[0_12px_45px_rgba(39,10,58,.18)] sm:bottom-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-emerald-50 text-emerald-600"><IconCheck size={19} /></div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-slate-900">Flight selected</p>
            <p className="mt-1 truncate text-[10px] text-slate-500">{selectedFlight.airline} · {selectedFlight.number} · AED {money(selectedFlight.price)}</p>
          </div>
          <button type="button" onClick={() => setSelectedFlight(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Dismiss selection"><IconX size={17} /></button>
        </div>
      )}
    </main>
  );
}
