import { Inject, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { FlightProvider } from './adapters/flight-provider-interface';
import { FlightNormalized } from './dto/flight-normalized.dto';
import { Cache } from '@nestjs/cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class FlightsService {
  private readonly logger = new Logger(FlightsService.name);
    constructor(
    @Inject('FLIGHT_PROVIDERS') private providers: FlightProvider[],
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async searchAll(origin: string, destination: string, date?: string): Promise<any> {
    const cacheKey = `${origin}-${destination}-${date}`;
    const cachedResult = await this.cacheManager.get(cacheKey);
    
    if (cachedResult) {
      this.logger.log(`Returning cached result for ${cacheKey}`);
      return cachedResult;
    }

    const results = await Promise.allSettled(
      this.providers.map((provider) => provider.searchFlights(origin, destination, date))
    );


    const successfulResults: FlightNormalized[] = [];

    results.forEach((result, index) =>  {
      if (result.status === 'fulfilled') {
        successfulResults.push(...result.value);
      }else {
        this.logger.error(
          `The provider ${this.providers[index].constructor.name} failed. ` +
          `Reason: ${result.reason.message}`
        );
      }
    });


    if (successfulResults.length === 0) {
       this.logger.warn('All of the flight providers failed to return results.');
       throw new InternalServerErrorException('Flight providers returned results.');
    }

    if (successfulResults.length === 0) {
      throw new Error('No flight providers returned results.');
    }

    await this.cacheManager.set(cacheKey, successfulResults, 5000); 

   
    return successfulResults;
  }
}
