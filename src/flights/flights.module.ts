import { Module } from '@nestjs/common';
import { FlightsService } from './flights.service';
import { FlightsController } from './flights.controller';
import { ProviderA } from './adapters/provider-a/provider-a';
import { ProviderB } from './adapters/provider-b/provider-b';
import { ProviderC } from './adapters/provider-c/provider-c';
import { AirlinesService } from '../common/airlines.service';

@Module({
  controllers: [FlightsController],
  providers: [FlightsService, 
    ProviderA, 
    ProviderB, 
    ProviderC,
    AirlinesService,
    {
      provide: 'FLIGHT_PROVIDERS',
      useFactory: (globaltrax: ProviderA, oceanic: ProviderB, latam: ProviderC) => [
        globaltrax,
        oceanic,
        latam
      ],
      inject: [ProviderA, ProviderB, ProviderC],
    },
  ],
  
})
export class FlightsModule {}
