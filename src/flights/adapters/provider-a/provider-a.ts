import { Injectable } from '@nestjs/common';
import { FlightProvider } from '../flight-provider-interface';
import { FlightNormalized } from '../../dto/flight-normalized.dto';
import { GlobalTraxFlights } from '../../mocks/global-trax.mock';

@Injectable()
export class ProviderA implements FlightProvider {
    searchFlights(origin: string, destination: string, date?: string): Promise<FlightNormalized[]> {
        const flights: FlightNormalized[] = 
        GlobalTraxFlights.filter(flight => flight.route.origin === origin 
            && flight.route.destination === destination 
            && (!date || flight.departure === date)).map(flight => ({
                code: flight.flight_details.ref,
                origin: flight.route.origin,
                destination: flight.route.destination,
                date: flight.departure.split('T')[0],
                hour: flight.departure.split('T')[1].split('Z')[0],
                airline: flight.operator.name,
                price: flight.flight_details.cost
            }));
        return Promise.resolve(flights);
    }
}