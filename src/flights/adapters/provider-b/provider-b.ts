import { Injectable } from '@nestjs/common';
import { FlightProvider } from '../flight-provider-interface';
import { FlightNormalized } from '../../dto/flight-normalized.dto';
import { OceanicFlights } from '../../mocks/oceanic.mock';
import { AirlinesService } from '../../../common/airlines.service';

@Injectable()
export class ProviderB implements FlightProvider {
constructor(private readonly airlinesService: AirlinesService) {}

    searchFlights(origin: string, destination: string, date?: string): Promise<FlightNormalized[]> {
        const flights: FlightNormalized[] = OceanicFlights.filter(flight => flight.from === origin 
            && flight.to === destination 
            && (!date || flight.departure_time === date)).map(flight => ({
                code: flight.code,
                origin: flight.from,
                destination: flight.to,
                date: flight.departure_time.split('T')[0],
                hour: flight.departure_time.split('T')[1].split('Z')[0],
                airline: this.airlinesService.getAirlineName(flight.airline_code),
                price: flight.fare_amount
            }));

        return Promise.resolve(flights);
    }
}