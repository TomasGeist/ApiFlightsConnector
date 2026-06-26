import { Injectable } from '@nestjs/common';
import { FlightProvider } from '../flight-provider-interface';
import { FlightNormalized } from '../../dto/flight-normalized.dto';
import { SkyHighFlights } from '../../mocks/sky-high.mock';

@Injectable()
export class ProviderC implements FlightProvider {
    searchFlights(origin: string, destination: string, date?: string): Promise<FlightNormalized[]> {
        const flights: FlightNormalized[] = SkyHighFlights.filter(flight => flight.origin === origin 
            && flight.destination === destination 
            && (!date || flight.dep.split('T')[0] === date)).map(flight => ({
                code: flight.id,
                origin: flight.origin,
                destination: flight.destination,
                date: flight.dep.split('T')[0],
                hour: flight.dep.split('T')[1].split('Z')[0],
                airline: flight.airline,
                price: flight.price
            }));

        return Promise.resolve(flights);
    }
}