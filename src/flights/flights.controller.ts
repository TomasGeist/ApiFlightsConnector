import { Controller, Get, Inject, Injectable, Query } from '@nestjs/common';
import { FlightsService } from './flights.service';

@Controller('flights')
export class FlightsController {
  constructor(private readonly flightsService: FlightsService) {}

    @Get() 

    async search(@Query() query: { origin: string; destination: string; date?: string }): Promise<any> 
      {
        return await this.flightsService.searchAll(query.origin, query.destination, query.date);
      }

  }
