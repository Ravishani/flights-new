
import { NextResponse } from 'next/server';


const TRAVOMATRIX_SEARCH_URL =
    'https://api.travomatrix.com/api/v1/flight/search';

const CABIN_CLASSES = [
    'ECONOMY',
    'PREMIUM_ECONOMY',
    'BUSINESS',
    'FIRST',
];

function formatDate(value) {
    if (!value) return '';

    return String(value).trim().replace(/-/g, '');
}

function isValidDate(value) {
    if (!/^\d{8}$/.test(value)) return false;

    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6));
    const day = Number(value.slice(6, 8));

    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

export async function POST(request) {
    try {
        const apiKey = process.env.TRAVOMATRIX_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'TravoMatrix API key is not configured.',
                },
                { status: 500 }
            );
        }

        const body = await request.json();

        const origin = String(
            body.origin || body.from || ''
        ).trim().toUpperCase();

        const dest = String(
            body.dest || body.to || ''
        ).trim().toUpperCase();

        const departureDate = formatDate(
            body.dod ||
            body.departureDate ||
            body.departure
        );

        const returnDate = formatDate(
            body.doa ||
            body.returnDate ||
            body.return
        );

        const paxAdult = Number(
            body.pax_adult ??
            body.adults ??
            body.travellers?.adults ??
            1
        );

        const paxChild = Number(
            body.pax_child ??
            body.children ??
            body.travellers?.children ??
            0
        );

        const paxInfant = Number(
            body.pax_infant ??
            body.infants ??
            body.travellers?.infants ??
            0
        );

        const cabinInput = String(
            body.cabin ||
            body.cabinClass ||
            'ECONOMY'
        ).trim().toUpperCase().replace(/[\s-]+/g, '_');

        const cabin = cabinInput;

        const limit = Number(body.limit ?? 100);
        const cursor = body.cursor
            ? String(body.cursor).trim()
            : '';

        if (!origin || !dest || !departureDate) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Origin, destination and departure date are required.',
                },
                { status: 422 }
            );
        }

        if (
            !/^[A-Z]{3}$/.test(origin) ||
            !/^[A-Z]{3}$/.test(dest)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Please provide valid IATA airport codes.',
                },
                { status: 422 }
            );
        }

        if (!isValidDate(departureDate)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Invalid departure date. Expected YYYY-MM-DD.',
                },
                { status: 422 }
            );
        }

        if (origin === dest) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Origin and destination cannot be the same.',
                },
                { status: 422 }
            );
        }

        if (returnDate && !isValidDate(returnDate)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Invalid return date. Expected YYYY-MM-DD.',
                },
                { status: 422 }
            );
        }

        if (returnDate && returnDate <= departureDate) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Return date must be after departure date.',
                },
                { status: 422 }
            );
        }

        if (
            !Number.isInteger(paxAdult) ||
            paxAdult < 1 ||
            paxAdult > 9
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Adults must be between 1 and 9.',
                },
                { status: 422 }
            );
        }

        if (
            !Number.isInteger(paxChild) ||
            paxChild < 0 ||
            paxChild > 9
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Children must be between 0 and 9.',
                },
                { status: 422 }
            );
        }

        if (
            !Number.isInteger(paxInfant) ||
            paxInfant < 0 ||
            paxInfant > 9
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Infants must be between 0 and 9.',
                },
                { status: 422 }
            );
        }

        if (paxInfant > paxAdult) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Infants cannot exceed the number of adults.',
                },
                { status: 422 }
            );
        }

        if (!CABIN_CLASSES.includes(cabin)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Invalid cabin class.',
                },
                { status: 422 }
            );
        }

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Limit must be between 1 and 100.',
                },
                { status: 422 }
            );
        }

        const apiPayload = {
            origin,
            dest,
            dod: departureDate,
            pax_adult: paxAdult,
            pax_child: paxChild,
            pax_infant: paxInfant,
            cabin,
            limit,
        };

        if (returnDate) {
            apiPayload.doa = returnDate;
        }

        if (cursor) {
            apiPayload.cursor = cursor;
        }

        const response = await fetch(
            TRAVOMATRIX_SEARCH_URL,
            {
                method: 'POST',
                headers: {
                    'X-API-Key': apiKey,
                    'X-Request-ID': crypto.randomUUID(),
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(apiPayload),
                cache: 'no-store',
                signal: AbortSignal.timeout(60000),
            }
        );

        const responseText = await response.text();

        let data;

        try {
            data = responseText
                ? JSON.parse(responseText)
                : {};
        } catch {
            data = {
                raw: responseText,
            };
        }

        if (!response.ok) {
            console.error(
                'TravoMatrix API Error:',
                response.status,
                data
            );

            return NextResponse.json(
                {
                    success: false,
                    message:
                        data?.message ||
                        data?.error ||
                        `TravoMatrix API returned status ${response.status}.`,
                    data,
                },
                { status: response.status }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: returnDate
                    ? 'Round-trip flight search completed.'
                    : 'One-way flight search completed.',
                searchType: returnDate
                    ? 'roundtrip'
                    : 'oneway',
                data,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error(
            'TravoMatrix Flight Search Error:',
            error
        );

        const isTimeout =
            error.name === 'TimeoutError' ||
            error.name === 'AbortError';

        return NextResponse.json(
            {
                success: false,
                message: isTimeout
                    ? 'Flight search timed out. Please try again.'
                    : error.message || 'Flight search failed.',
            },
            {
                status: isTimeout ? 504 : 500,
            }
        );
    }
}
