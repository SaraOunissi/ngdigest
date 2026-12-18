import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AdminGuard } from '../../../../common/guards/admin.guard.js';
import { AggregationService } from '../../application/services/aggregation.service.js';

@Controller('aggregator')
export class AggregatorController {
  constructor(private readonly aggregationService: AggregationService) {}

  /**
   * Admin endpoint: manually triggers a full aggregation run.
   * Each run spends paid SerpApi searches, so it is reserved to the admin.
   * Requires X-Admin-Key header matching ADMIN_SECRET env var.
   */
  @Post('trigger')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AdminGuard)
  @SkipThrottle()
  async trigger(): Promise<{ message: string }> {
    await this.aggregationService.runAggregation();
    return { message: 'Aggregation triggered successfully' };
  }
}
