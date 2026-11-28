
import { NextResponse, connection } from 'next/server';

export async function GET(request) {
    await connection();

    try {
        const searchParams = request.nextUrl.searchParams;
        const query = searchParams.get('q')?.trim();

        if (!query || query.length < 2) {
            return NextResponse.json({
                success: true,
                data: [],
                message: 'Enter at least 2 characters.',
            });
        }

        const apiUrl = new URL('https://api.freeairportdb.com/v1/airports');
        apiUrl.searchParams.set('q', query);
        apiUrl.searchParams.set('limit', '50');

        const response = await fetch(apiUrl.toString(), {
            headers: {
                Accept: 'application/json',
            },
            next: {
                revalidate: 3600,
            },
        });

        if (!response.ok) {
            return NextResponse.json(
                {
                    success: false,
                    data: [],
                    message: 'Airport service is currently unavailable.',
                },
                { status: 502 }
            );
        }

        const result = await response.json();

        const airports = (result.data || [])
            .filter((airport) =>
                airport.iata &&
                /^[A-Z]{3}$/i.test(airport.iata) &&
                airport.type !== 'closed'
            )
            .map((airport) => ({
                city: airport.municipality || airport.name,
                airport: airport.name,
                code: airport.iata.toUpperCase(),
                country: airport.country_name || '',
                countryCode: airport.country_code || '',
                type: airport.type || '',
                latitude: airport.latitude,
                longitude: airport.longitude,
            }))
            .sort((a, b) => {
                const priority = {
                    large_airport: 1,
                    medium_airport: 2,
                    small_airport: 3,
                };

                return (priority[a.type] || 4) - (priority[b.type] || 4);
            });

        return NextResponse.json({
            success: true,
            data: airports,
            total: airports.length,
        });
    } catch (error) {
        console.error('Airport API Error:', error);

        return NextResponse.json(
            {
                success: false,
                data: [],
                message: 'Unable to fetch airports.',
            },
            { status: 500 }
        );
    }
}
