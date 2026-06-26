import { Inject, Injectable } from '@nestjs/common';
import { FlightProvider } from './adapters/flight-provider-interface';

@Injectable()
export class FlightsService {
    constructor(
    @Inject('FLIGHT_PROVIDERS') private providers: FlightProvider[]
  ) {}

  async searchAll(origin: string, destination: string, date?: string): Promise<any> {
    const results = await Promise.all(
      this.providers.map((provider) => provider.searchFlights(origin, destination, date))
    );
    return results.flat();
  }
}
